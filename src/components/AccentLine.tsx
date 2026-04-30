export const AccentLine = ({ className = "" }: { className?: string }) => (
  <div
    className={`mx-auto h-[2px] w-28 rounded-full ${className}`}
    style={{
      background: "linear-gradient(90deg, transparent, #f59e0b 20%, #f59e0b 80%, transparent)",
      boxShadow: "0 0 12px rgba(245, 158, 11, 0.7), 0 0 24px rgba(245, 158, 11, 0.35)",
    }}
    aria-hidden
  />
);
