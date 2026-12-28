// Photos from Unsplash (free under the Unsplash License), keyed by product slug.
// Two per product where a good second shot exists: cards swap to it on hover.
const photos = {
  'stoneware-pour-over-set': ['1620712692753-5b52d9e995f4', '1599712959289-eb55c7ffe4ea'],
  'walnut-serving-board': ['1587302108992-20648821725d', '1784901391293-5a9c098bba43'],
  'linen-tea-towels-set-of-3': ['1585822027273-fdd2e2cef2a8', '1770731206301-43a9683f3438'],
  'double-wall-glass-mugs-set-of-2': ['1763577589550-5007def288c0', '1765878237071-f3d771db660a'],
  'beeswax-taper-candles-box-of-6': ['1495667496513-9068843d7679', '1636714528228-f469eefb3eef'],
  'hardcover-dot-grid-notebook': ['1591195852468-03a01d1375d6', '1576611209860-e3ad12547e8d'],
  'brass-click-pen': ['1617177435596-1c9e30d6d608', '1507978106029-18bbca476d53'],
  'cork-desk-mat': ['1781120199829-824818a2383d', '1630853141912-56e04572079f'],
  'pencil-tin-set-of-12': ['1699297860078-497195ff1882', '1795006268391-7377f75d3a72'],
  'weekly-desk-planner-pad': ['1632772998001-cc9bf6f7c852', '1647675558742-4eca661f71ce'],
  'braided-usb-c-cable-15-m': ['1595756630452-736bc8ef3693', '1619459072761-496c0812331b'],
  'wool-felt-laptop-sleeve': ['1461631387793-e0518e286a61', '1611461527944-1a718332613b'],
  'aluminium-laptop-stand': ['1629317480826-910f729d1709', '1641247597421-52f47b939ff8'],
  'wireless-charging-pad': ['1591290619618-904f6dd935e3', '1615526675159-e248c3021d3f'],
  'cable-tidy-clips-pack-of-6': ['1760348213270-7cd00b8c3405', '1787366682177-ff9e877fb46d'],
  'shea-and-oat-hand-cream': ['1620917669809-1af0497965de', '1638609927040-8a7e97cd9d6a'],
  'bamboo-toothbrush-set-of-4': ['1777446523856-e7acffa844a7', '1553691475-f38e4026275b'],
  'cold-pressed-soap-bar-trio': ['1607006344152-62699f97b42c', '1607006483224-73ce0729e22a'],
  'cedar-wood-comb': ['1774301844178-c9ce96b76d92'],
  'reed-diffuser-cedar-and-fig': ['1750433101188-8284e112d250', '1778784544843-712029254a98'],
  'waxed-canvas-tote': ['1574365569389-a10d488ca3fb', '1535981444082-2a5dc0548ef3'],
  'everyday-backpack-18l': ['1553062407-98eeb64c6a62', '1591534577302-1696205bb2bc'],
  'zip-pouch-set-of-2': ['1782787231448-7eea31c47449', '1758398332771-0a79c5df74a3'],
  'leather-card-holder': ['1560472355-536de3962603', '1601592996763-f05c9c80a7f1'],
};

export const photoUrls = (slug) =>
  (photos[slug] ?? []).map((id) => `https://images.unsplash.com/photo-${id}?w=900&h=1100&fit=crop&q=75&auto=format`);
