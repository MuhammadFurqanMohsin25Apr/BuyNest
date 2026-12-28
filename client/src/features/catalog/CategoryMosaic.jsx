import { Link } from 'react-router';
import { useCategories } from './useCategories.js';

const photo = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${Math.round((w * 7) / 9)}&fit=crop&q=70&auto=format`;
const photoSet = (id) => [360, 600, 900].map((w) => `${photo(id, w)} ${w}w`).join(', ');

// cover photo and place in the grid for each shelf; a new category simply gets a plain tile
const TILES = {
  'home-and-kitchen': { image: '1763577589550-5007def288c0', span: 'col-span-2 md:col-span-4 md:row-span-2', order: 1 },
  'desk-and-stationery': { image: '1617177435596-1c9e30d6d608', span: 'md:col-span-2', order: 2 },
  'bags-and-carry': { image: '1574365569389-a10d488ca3fb', span: 'md:col-span-2', order: 3 },
  'personal-care': { image: '1777446523856-e7acffa844a7', span: 'md:col-span-3', order: 4 },
  'tech-accessories': { image: '1629317480826-910f729d1709', span: 'md:col-span-3', order: 5 },
};
const PLAIN = { span: 'md:col-span-2', order: 99 };

export default function CategoryMosaic() {
  const { data: categories = [] } = useCategories();
  const tiles = categories
    .map((c) => ({ ...c, ...(TILES[c.slug] ?? PLAIN) }))
    .sort((a, b) => a.order - b.order);

  return (
    <ul className="grid auto-rows-[160px] grid-cols-2 gap-4 md:auto-rows-[250px] md:grid-cols-6">
      {tiles.map((c) => (
        <li key={c._id} className={c.span}>
          <Link to={`/shop?category=${c.slug}`} className="group relative block h-full overflow-hidden bg-line">
            {c.image && (
              <img src={photo(c.image)} srcSet={photoSet(c.image)} sizes="(min-width: 768px) 50vw, 100vw" alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
            )}
            <span className="absolute bottom-0 left-0 bg-oat py-2 pr-5 font-display text-lg group-hover:text-moss md:text-2xl">
              {c.name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
