// ==========================================================================
// TableSkeleton - shimmer placeholder rows shown while a list is loading,
// so the page never flashes the "empty" state before data arrives.
// Rows loosely mirror the table layout: thumbnail circle + a couple of
// placeholder lines at varying widths.
// ==========================================================================

export default function TableSkeleton({ rows = 5 }) {
  const widths = ["--w60", "--w40", "--w25", "--w60", "--w40"];

  return (
    <div className="admin-skeleton" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="admin-skeleton__row">
          <span className="admin-skeleton__thumb" />
          <span className={`admin-skeleton__line ${widths[i % widths.length]}`} />
        </div>
      ))}
    </div>
  );
}
