"use client";

// Replaces the root layout when it fails, so it renders its own document and
// can't rely on globals.css. Kept minimal and inline-styled.
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest =
    error instanceof Error && "digest" in error
      ? String(error.digest)
      : undefined;
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeItems: "center",
          minHeight: "100vh",
          margin: 0,
          padding: 16,
        }}
      >
        <main style={{ textAlign: "center", maxWidth: 420 }}>
          <title>Something went wrong</title>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>
            Something went wrong
          </h1>
          <p style={{ color: "#666", marginBottom: 24 }}>
            The app hit an unexpected error.
            {digest ? ` Reference: ${digest}` : ""}
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              border: 0,
              background: "#0e7490",
              color: "white",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
