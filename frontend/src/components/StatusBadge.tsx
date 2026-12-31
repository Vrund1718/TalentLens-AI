interface StatusBadgeProps {
  label: string;
  ok?: boolean;
}

export function StatusBadge({ label, ok = true }: StatusBadgeProps) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.25rem 0.75rem",
        borderRadius: "9999px",
        fontSize: "0.875rem",
        fontWeight: 600,
        backgroundColor: ok ? "#dcfce7" : "#fee2e2",
        color: ok ? "#166534" : "#991b1b",
      }}
    >
      {label}
    </span>
  );
}
