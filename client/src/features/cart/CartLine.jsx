import { Link } from 'react-router';
import { sized } from '../../lib/image.js';
import { formatPrice } from '../../lib/money.js';
import { MAX_QTY } from '../../stores/guestCartStore.js';

const PROBLEMS = {
  out_of_stock: () => 'Sold out. Remove it to check out.',
  low_stock: (stock) => `Only ${stock} left. Lower the quantity.`,
};

export default function CartLine({ line, busy, onQty, onRemove, onNavigate }) {
  const { productId, sku, qty, stock } = line;
  const stepper = 'h-8 w-8 hover:bg-line disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <li className="flex gap-4 border-b border-line py-4">
      <img src={sized(line.image, 160)} alt="" className="aspect-[9/11] w-20 shrink-0 bg-line object-cover" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/product/${line.slug}`} onClick={onNavigate} className="font-display leading-snug hover:text-moss">
            {line.title}
          </Link>
          <span className="shrink-0 tabular-nums">{formatPrice(line.lineTotal)}</span>
        </div>
        <p className="mt-1 text-sm text-bark/70">{line.variantLabel}</p>
        {line.problem && <p className="mt-1 text-sm text-rust">{PROBLEMS[line.problem](stock)}</p>}

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center overflow-hidden rounded-md border border-line">
            <button
              type="button"
              className={stepper}
              aria-label={`Decrease quantity of ${line.title}`}
              disabled={busy || qty <= 1}
              // jump straight to what is in stock if the cart holds more than that
              onClick={() => onQty({ productId, sku, qty: Math.max(1, Math.min(qty - 1, stock)) })}
            >
              −
            </button>
            <span className="w-8 text-center tabular-nums">{qty}</span>
            <button
              type="button"
              className={stepper}
              aria-label={`Increase quantity of ${line.title}`}
              disabled={busy || qty >= Math.min(MAX_QTY, stock)}
              onClick={() => onQty({ productId, sku, qty: qty + 1 })}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className="text-sm underline underline-offset-4 disabled:opacity-40"
            disabled={busy}
            onClick={() => onRemove({ productId, sku })}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
