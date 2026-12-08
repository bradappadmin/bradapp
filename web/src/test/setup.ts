import "@testing-library/jest-dom/vitest";

const originalFetch = globalThis.fetch.bind(globalThis);

/** Default free photo source in tests — no paid Imagin CDN. */
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  if (url.includes("wikipedia.org/w/api.php")) {
    return {
      ok: true,
      json: async () => ({
        query: {
          pages: {
            "1": {
              thumbnail: {
                source:
                  "https://upload.wikimedia.org/wikipedia/commons/thumb/t/te/Test_Car.jpg/800px-Test_Car.jpg",
              },
            },
          },
        },
      }),
    } as Response;
  }
  return originalFetch(input, init);
}) as typeof fetch;
