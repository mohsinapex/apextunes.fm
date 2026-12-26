export const Component = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--ds-surface-base)]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,250,240,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,250,240,0.08)_1px,transparent_1px)] bg-[size:6rem_4rem]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_100%_200px,rgba(213,197,255,0.16),transparent)]" />
    </div>
  );
};
