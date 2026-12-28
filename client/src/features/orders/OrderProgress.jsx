import { formatDate, STATUS_LABELS } from './labels.js';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];

export default function OrderProgress({ order }) {
  const reached = STEPS.indexOf(order.status);
  if (reached === -1) return null; // cancelled orders have no road ahead
  return (
    <ol aria-label="Order progress" className="mt-8 grid grid-cols-4 gap-2">
      {STEPS.map((step, i) => {
        const entry = order.statusHistory.find((e) => e.status === step);
        return (
          <li key={step} aria-current={i === reached ? 'step' : undefined} className={`border-t-4 pt-2 text-xs sm:text-sm ${i <= reached ? 'border-moss' : 'border-line text-bark/70'}`}>
            <span className={i === reached ? 'font-semibold' : ''}>{STATUS_LABELS[step]}</span>
            {entry && i <= reached && <span className="block text-bark/70">{formatDate(entry.at)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
