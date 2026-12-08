// A guide section still waiting on Manu: shown as a dashed note in development only, so the
// scaffold is visible while it's written and nothing unfinished renders in production.

export function GuideTodo({ children }: { children: string }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <p className="mt-4 rounded-card border border-dashed border-needs px-4 py-3 font-mono text-sm text-needs">
      TODO: {children}
    </p>
  );
}
