"use client";

// A submit button that asks for confirmation before running a
// destructive form action (deleting a category or item).
export default function ConfirmButton({
  message,
  label,
  className,
  children,
}: {
  message: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      aria-label={label}
      title={label}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
