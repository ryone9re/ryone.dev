export function Arrow({
  direction = "diagonal",
}: {
  direction?: "diagonal" | "down" | "up";
}) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      style={{
        transform:
          direction === "down"
            ? "rotate(135deg)"
            : direction === "up"
              ? "rotate(-45deg)"
              : undefined,
      }}
    >
      <path d="M5 19 19 5M5 5h14v14" />
    </svg>
  );
}
export function OrbitMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="9" stroke="currentColor" />
      <ellipse
        cx="20"
        cy="20"
        rx="18"
        ry="6"
        stroke="currentColor"
        transform="rotate(-40 20 20)"
      />
      <path d="M20 2v7M20 31v7M2 20h7M31 20h7" stroke="currentColor" />
      <circle cx="20" cy="20" r="2" fill="currentColor" />
    </svg>
  );
}
export function Hand() {
  return (
    <svg
      width="21"
      height="23"
      viewBox="0 0 24 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 13V6a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-4a1.5 1.5 0 0 1 3 0v9c0 4-2.5 6-6 6-3 0-4.5-1-6-3l-4-6a1.6 1.6 0 0 1 2.5-2L8 16" />
    </svg>
  );
}
