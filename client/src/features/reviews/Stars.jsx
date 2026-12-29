// filled share of five stars; the number is read out instead of the glyphs
export default function Stars({ value, count, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span aria-hidden="true" className="relative inline-block whitespace-nowrap leading-none tracking-wide text-line">
        ★★★★★
        <span className="absolute inset-y-0 left-0 overflow-hidden text-terracotta" style={{ width: `${(value / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      <span className="sr-only">{value} out of 5 stars</span>
      {count !== undefined && <span className="text-bark/70">({count})</span>}
    </span>
  );
}
