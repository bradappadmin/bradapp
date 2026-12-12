import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { memberStartingCoins } from "./coins.js";
import { closePool, getPool } from "./db.js";
import { loadEnv } from "./env.js";
import { ensureUser, seedAccounts } from "./seed.js";

loadEnv();

const hasDb = Boolean(
  process.env.DATABASE_URL?.startsWith("mysql") && process.env.SESSION_SECRET,
);

describe.runIf(hasDb)("admin routes", () => {
  const app = createApp();
  const admin = request.agent(app);
  const member = request.agent(app);
  const adminEmail = `admin-area-${Date.now()}@example.com`;
  const memberEmail = `admin-member-${Date.now()}@example.com`;
  let memberId = 0;
  let listingId = 0;
  let garageId = 0;
  let modelId = 0;

  beforeAll(async () => {
    await seedAccounts();
    await ensureUser(adminEmail, "AdminPass-123!", "Area Admin", "admin");
    expect(
      (await admin.post("/auth/signin").send({ email: adminEmail, password: "AdminPass-123!" })).status,
    ).toBe(200);
    const signup = await member.post("/auth/signup").send({
      email: memberEmail,
      password: "MemberPass-123!",
      displayName: "Area Member",
    });
    expect(signup.status).toBe(201);
    memberId = signup.body.user.id;

    const listings = await admin.get("/admin/listings");
    listingId = listings.body.listings[0].id;
    garageId = listings.body.listings[0].garageId;
    const models = await admin.get("/admin/car-models");
    modelId = models.body.models[0].id;
  });

  afterAll(async () => {
    const pool = getPool();
    await pool.query("DELETE FROM users WHERE email IN (?, ?)", [adminEmail, memberEmail]);
    await closePool();
  });

  it("blocks members from the admin area", async () => {
    const res = await member.get("/admin/users");
    expect(res.status).toBe(403);
  });

  it("returns quick stats for the admin home", async () => {
    const blocked = await member.get("/admin/stats");
    expect(blocked.status).toBe(403);

    const res = await admin.get("/admin/stats");
    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual(
      expect.objectContaining({
        memberAccounts: expect.any(Number),
        frozenAccounts: expect.any(Number),
        listingsForSale: expect.any(Number),
        pendingTradeOffers: expect.any(Number),
        publishedReviews: expect.any(Number),
      }),
    );
    expect(res.body.stats.memberAccounts).toBeGreaterThanOrEqual(1);
    expect(res.body.stats.listingsForSale).toBeGreaterThanOrEqual(0);
  });

  it("lists users and corrects a member display name", async () => {
    const list = await admin.get("/admin/users");
    expect(list.status).toBe(200);
    expect(list.body.users.some((u: { email: string }) => u.email === memberEmail)).toBe(true);

    const patch = await admin.patch(`/admin/users/${memberId}`).send({ displayName: "Corrected Member" });
    expect(patch.status).toBe(200);
    expect(patch.body.user.displayName).toBe("Corrected Member");
  });

  it("adjusts Brad Coin balances through the ledger", async () => {
    const res = await admin.post(`/admin/users/${memberId}/coins`).send({
      delta: 50,
      note: "Goodwill top-up",
    });
    expect(res.status).toBe(200);
    expect(res.body.balance).toBeGreaterThanOrEqual(memberStartingCoins() + 50);
    expect(res.body.ledger.some((e: { reason: string }) => e.reason === "admin_adjust")).toBe(true);
  });

  it("lists admin coin-adjust history with actor, target, delta, note, and time", async () => {
    const blocked = await member.get("/admin/coin-adjustments");
    expect(blocked.status).toBe(403);

    const res = await admin.get("/admin/coin-adjustments").query({ limit: 20 });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.adjustments)).toBe(true);
    const hit = res.body.adjustments.find(
      (row: {
        userEmail: string;
        note: string;
        delta: number;
        createdByDisplayName: string | null;
      }) => row.userEmail === memberEmail && row.note === "Goodwill top-up",
    );
    expect(hit).toBeTruthy();
    expect(hit.delta).toBe(50);
    expect(hit.createdByDisplayName).toBe("Area Admin");
    expect(hit.createdAt).toBeTruthy();
    expect(hit.balanceAfter).toBeGreaterThan(0);
  });

  it("edits garages, car models, and listings", async () => {
    const garage = await admin.patch(`/admin/garages/${garageId}`).send({ tagline: "Admin-tuned bay." });
    expect(garage.status).toBe(200);
    expect(garage.body.garage.tagline).toBe("Admin-tuned bay.");

    const model = await admin.patch(`/admin/car-models/${modelId}`).send({ bhp: 999 });
    expect(model.status).toBe(200);
    expect(Number(model.body.model.bhp)).toBe(999);

    const listing = await admin.patch(`/admin/listings/${listingId}`).send({
      coinPrice: 123,
      colour: "Racing Red",
    });
    expect(listing.status).toBe(200);
    expect(Number(listing.body.listing.coinPrice)).toBe(123);
    expect(listing.body.listing.colour).toBe("Racing Red");

    const badPaint = await admin.patch(`/admin/listings/${listingId}`).send({
      colour: "Not A Studio Paint",
    });
    expect(badPaint.status).toBe(400);
  });

  it("prevents Brad from promoting a member to super_admin", async () => {
    const res = await admin.patch(`/admin/users/${memberId}`).send({ role: "super_admin" });
    expect(res.status).toBe(403);
  });

  it("freezes a member so they cannot sign in, then unfreezes them", async () => {
    const freeze = await admin.patch(`/admin/users/${memberId}`).send({ accountStatus: "frozen" });
    expect(freeze.status).toBe(200);
    expect(freeze.body.user.accountStatus).toBe("frozen");

    const blocked = await request(app).post("/auth/signin").send({
      email: memberEmail,
      password: "MemberPass-123!",
    });
    expect(blocked.status).toBe(403);
    expect(blocked.body.error).toBe("account_frozen");

    const unfreeze = await admin.patch(`/admin/users/${memberId}`).send({ accountStatus: "active" });
    expect(unfreeze.status).toBe(200);
    expect(unfreeze.body.user.accountStatus).toBe("active");

    const ok = await request(app).post("/auth/signin").send({
      email: memberEmail,
      password: "MemberPass-123!",
    });
    expect(ok.status).toBe(200);
  });

  it("lets Napwood freeze Brad, and blocks Brad from freezing Napwood", async () => {
    const parentEmail = `parent-freeze-${Date.now()}@example.com`;
    const bradEmail = `brad-freeze-${Date.now()}@example.com`;
    await ensureUser(parentEmail, "ParentPass-123!", "Freeze Parent", "super_admin");
    await ensureUser(bradEmail, "BradFreeze-123!", "Freeze Brad", "admin");

    const parent = request.agent(app);
    const brad = request.agent(app);
    expect(
      (await parent.post("/auth/signin").send({ email: parentEmail, password: "ParentPass-123!" }))
        .status,
    ).toBe(200);
    expect(
      (await brad.post("/auth/signin").send({ email: bradEmail, password: "BradFreeze-123!" })).status,
    ).toBe(200);

    const users = await parent.get("/admin/users");
    const bradId = users.body.users.find((u: { email: string }) => u.email === bradEmail)?.id as number;
    const parentId = users.body.users.find((u: { email: string }) => u.email === parentEmail)
      ?.id as number;
    expect(bradId).toBeTruthy();
    expect(parentId).toBeTruthy();

    const freezeBrad = await parent.patch(`/admin/users/${bradId}`).send({ accountStatus: "frozen" });
    expect(freezeBrad.status).toBe(200);
    expect(freezeBrad.body.user.accountStatus).toBe("frozen");

    const bradSignin = await request(app).post("/auth/signin").send({
      email: bradEmail,
      password: "BradFreeze-123!",
    });
    expect(bradSignin.status).toBe(403);
    expect(bradSignin.body.error).toBe("account_frozen");

    // Brad (still signed-in agent may be wiped; re-sign fails). Use a fresh admin agent
    // that is not frozen to attempt freezing parent — use Area Admin from beforeAll.
    const refuse = await admin.patch(`/admin/users/${parentId}`).send({ accountStatus: "frozen" });
    expect(refuse.status).toBe(403);

    await parent.patch(`/admin/users/${bradId}`).send({ accountStatus: "active" });
    await getPool().query("DELETE FROM users WHERE email IN (?, ?)", [parentEmail, bradEmail]);
  });

  it("lets an admin remove a member account from the system", async () => {
    const removeEmail = `admin-remove-${Date.now()}@example.com`;
    const signup = await request(app).post("/auth/signup").send({
      email: removeEmail,
      password: "MemberPass-123!",
      displayName: "Remove Me",
    });
    expect(signup.status).toBe(201);
    const removeId = signup.body.user.id as number;

    const blocked = await member.delete(`/admin/users/${removeId}`);
    expect(blocked.status).toBe(403);

    const self = await admin.delete(`/admin/users/${(await admin.get("/auth/me")).body.user.id}`);
    expect(self.status).toBe(403);

    const removed = await admin.delete(`/admin/users/${removeId}`);
    expect(removed.status).toBe(200);
    expect(removed.body.ok).toBe(true);

    const list = await admin.get("/admin/users");
    expect(list.body.users.some((u: { email: string }) => u.email === removeEmail)).toBe(false);

    const gone = await request(app).post("/auth/signin").send({
      email: removeEmail,
      password: "MemberPass-123!",
    });
    expect(gone.status).toBe(401);
  });

  it("lets admins create, list, and revoke family invite codes", async () => {
    expect(
      (
        await member.post("/auth/signin").send({
          email: memberEmail,
          password: "MemberPass-123!",
        })
      ).status,
    ).toBe(200);
    const blocked = await member.get("/admin/invites");
    expect(blocked.status).toBe(403);

    const code = `TEST-INVITE-${Date.now()}`;
    const created = await admin.post("/admin/invites").send({ code, maxUses: 2 });
    expect(created.status).toBe(201);
    expect(created.body.invite.code).toBe(code);
    expect(created.body.invite.maxUses).toBe(2);
    expect(created.body.invite.usesCount).toBe(0);
    expect(created.body.invite.revokedAt).toBeNull();

    const list = await admin.get("/admin/invites");
    expect(list.status).toBe(200);
    expect(list.body.invites.some((i: { code: string }) => i.code === code)).toBe(true);

    const revoke = await admin.post(`/admin/invites/${created.body.invite.id}/revoke`);
    expect(revoke.status).toBe(200);
    expect(revoke.body.invite.revokedAt).toBeTruthy();

    expect(list.body.requireInviteCode).toBe(false);
    const requireOn = await admin.put("/admin/invites/require").send({ requireInviteCode: true });
    expect(requireOn.status).toBe(200);
    expect(requireOn.body.requireInviteCode).toBe(true);
    const listRequired = await admin.get("/admin/invites");
    expect(listRequired.body.requireInviteCode).toBe(true);
    const requireOff = await admin.put("/admin/invites/require").send({ requireInviteCode: false });
    expect(requireOff.body.requireInviteCode).toBe(false);

    const memberBlocked = await member.put("/admin/invites/require").send({
      requireInviteCode: true,
    });
    expect(memberBlocked.status).toBe(403);

    await getPool().query("DELETE FROM family_invite_codes WHERE code = ?", [code]);
  });
});
