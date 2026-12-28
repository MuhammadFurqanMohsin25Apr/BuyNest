import { formatPrice } from '../../lib/money.js';

export default function Price({ price, compareAtPrice }) {
  return (
    <span className="tabular-nums">
      <span className={compareAtPrice ? 'text-terracotta' : ''}>{formatPrice(price)}</span>
      {compareAtPrice && (
        <s className="ml-2 text-bark/60">
          <span className="sr-only">was </span>
          {formatPrice(compareAtPrice)}
        </s>
      )}
    </span>
  );
}
