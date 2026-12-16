import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth-context";
import { GarageBayBackground } from "./components/GarageBayBackground";
import { AccountPage } from "./pages/AccountPage";
import { CarsPage } from "./pages/CarsPage";
import { ComparePage } from "./pages/ComparePage";
import { FavouritesPage } from "./pages/FavouritesPage";
import { GaragePage } from "./pages/GaragePage";
import { HomePage } from "./pages/HomePage";
import { HowToPage } from "./pages/HowToPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { LedgerPage } from "./pages/LedgerPage";
import { ListingPage } from "./pages/ListingPage";
import { MatchHistoryPage } from "./pages/MatchHistoryPage";
import { MemberProfilePage } from "./pages/MemberProfilePage";
import { MembersPage } from "./pages/MembersPage";
import { AdminCoinHistoryPage } from "./pages/admin/AdminCoinHistoryPage";
import { AdminHomePage } from "./pages/admin/AdminHomePage";
import { AdminInventoryPage } from "./pages/admin/AdminInventoryPage";
import { AdminInvitesPage } from "./pages/admin/AdminInvitesPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { RecordReviewPage } from "./pages/RecordReviewPage";
import { ReviewDetailPage } from "./pages/ReviewDetailPage";
import { ReviewsPage } from "./pages/ReviewsPage";
import { SignInPage } from "./pages/SignInPage";
import { SignUpPage } from "./pages/SignUpPage";
import { BayGamePage } from "./pages/BayGamePage";
import { PlayPage } from "./pages/PlayPage";
import { TradeHistoryPage } from "./pages/TradeHistoryPage";
import { TradesPage } from "./pages/TradesPage";
import { ToastProvider } from "./toast-context";

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <GarageBayBackground />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/how-to" element={<HowToPage />} />
          <Route path="/cars" element={<CarsPage />} />
          <Route path="/cars/:id" element={<ListingPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/garage" element={<GaragePage />} />
          <Route path="/favourites" element={<FavouritesPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/members/:id" element={<MemberProfilePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/play/history" element={<MatchHistoryPage />} />
          <Route path="/play/:gameId" element={<BayGamePage />} />
          <Route path="/trades" element={<TradesPage />} />
          <Route path="/trades/history" element={<TradeHistoryPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/reviews/record" element={<RecordReviewPage />} />
          <Route path="/reviews/:id" element={<ReviewDetailPage />} />
          <Route path="/admin" element={<AdminHomePage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/invites" element={<AdminInvitesPage />} />
          <Route path="/admin/coin-history" element={<AdminCoinHistoryPage />} />
          <Route path="/admin/inventory" element={<AdminInventoryPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/ledger" element={<LedgerPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
