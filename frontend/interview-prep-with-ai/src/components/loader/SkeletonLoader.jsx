export default function SkeletonLoader() {
  return (
    <div className="concept-loading" role="status">
      <span>Generating explanation…</span>
      <div className="concept-skeleton" aria-hidden="true">
        <span /><span /><span />
      </div>
    </div>
  );
}
