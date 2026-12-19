"use client";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest)
      : null;

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f6f8fa",
          color: "#0f172a",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
          padding: "16px",
        }}
      >
        <title>Error | EvalAI</title>
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "18px", fontWeight: 600, margin: 0 }}>
            Application error
          </h1>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.5,
              color: "#475569",
              marginTop: "8px",
              marginBottom: 0,
            }}
          >
            EvalAI encountered a critical error while rendering the page.
          </p>
          {digest ? (
            <p
              style={{
                fontSize: "12px",
                color: "#64748b",
                fontFamily: "ui-monospace, monospace",
                marginTop: "12px",
                padding: "6px 10px",
                backgroundColor: "#f6f8fa",
                border: "1px solid #e2e8f0",
                borderRadius: "4px",
              }}
            >
              Reference: {digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: "20px",
              height: "36px",
              padding: "0 16px",
              fontSize: "14px",
              fontWeight: 500,
              color: "#ffffff",
              backgroundColor: "#1d4ed8",
              border: "1px solid #1d4ed8",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
