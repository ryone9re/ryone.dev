export function Arrow({
  direction = "diagonal",
}: {
  direction?: "diagonal" | "down" | "up";
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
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
      <path d="M5 19 19 5M7 5h12v12" />
    </svg>
  );
}

export function GhostMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <circle
        cx="20"
        cy="20"
        r="7.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeDasharray="18 6"
      />
      <path
        d="M20 7v4.5M20 28.5V33M7 20h4.5M28.5 20H33"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="20" cy="20" r="2.2" fill="#ff2a4b" />
    </svg>
  );
}

export function Hand() {
  return (
    <svg
      width="19"
      height="21"
      viewBox="0 0 24 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 13V6a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-4a1.5 1.5 0 0 1 3 0v9c0 4-2.5 6-6 6-3 0-4.5-1-6-3l-4-6a1.6 1.6 0 0 1 2.5-2L8 16" />
    </svg>
  );
}
