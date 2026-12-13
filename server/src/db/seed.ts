import './env.js';
import { asc, sql } from 'drizzle-orm';
import { db, hasDatabaseUrl, pool } from './index.js';
import { products, type NewProduct } from './schema.js';
import { EXTRA_SEED_PRODUCTS } from './seedExtra.js';

export const BASE_SEED_PRODUCTS: NewProduct[] = [
  // CH 01 — ELECTRONICS
  {
    sku: 'ARC-01-01',
    slug: 'mk-iv-field-synthesizer-deck',
    title: 'MK-IV Field Synthesizer Deck',
    subtitle: '16-Bit DAC · CNC 6061-T6 Chassis',
    description:
      'Machined from a solid billet of bead-blasted 6061-T6 aluminum, the MK-IV delivers studio-grade synthesis in a rugged field footprint. Features custom Hall-effect rotary encoders and an ultra-low -118dB noise floor for live performance or studio capture.',
    channelId: '01',
    channelSlug: 'electronics',
    channelName: 'ELECTRONICS',
    pricePaise: 4280000,
    stock: 12,
    images: [
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: true,
    variants: ['Matte Carbon', 'Anodized Silver'],
    specs: {
      dimensions: '284 × 162 × 42 MM',
      material: '6061-T6 Bead-Blasted Aluminum',
      acoustics: '32-Bit / 384kHz · -118dB Floor',
      weight: '1.4 KG',
    },
    channelMeta: { edition: 'LAB LOT 01' },
  },
  {
    sku: 'ARC-01-02',
    slug: 'orthogonal-tactile-deck-65',
    title: '65% Orthogonal Tactile Deck',
    subtitle: 'Gasket Mount · Solid Brass Plate',
    description:
      'Engineered for effortless rhythmic typing with zero metallic ping, pairing a sandblasted brass acoustic plate with Poron isolation gaskets. Hot-swappable sockets and custom dye-sublimated PBT legends built for multi-decade studio duty.',
    channelId: '01',
    channelSlug: 'electronics',
    channelName: 'ELECTRONICS',
    pricePaise: 1840000,
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: true,
    variants: ['Linear 45g', 'Tactile 55g'],
    specs: {
      dimensions: '312 × 114 × 29 MM',
      material: 'CNC Brass + Carbon Plate',
      acoustics: 'Poron Gasket · 45g Linear',
      weight: '1.9 KG',
    },
    channelMeta: { edition: 'LAB LOT 02' },
  },
  {
    sku: 'ARC-01-03',
    slug: 'reference-studio-monitor-cans',
    title: 'Reference Studio Monitor Cans',
    subtitle: 'Planar Magnetic Driver · 32 Ohm',
    description:
      'Open-back planar magnetic transducers tuned for uncolored spatial accuracy across 10Hz–45kHz. Hand-assembled with magnesium gimbals and perforated lambskin earpads for marathon mixing sessions.',
    channelId: '01',
    channelSlug: 'electronics',
    channelName: 'ELECTRONICS',
    pricePaise: 2690000,
    stock: 19,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: false,
    variants: ['Obsidian Black', 'Graphite'],
    specs: {
      dimensions: '198 × 176 × 88 MM',
      material: 'Matte Magnesium + Lambskin',
      acoustics: 'Planar Magnetic · 10Hz–45kHz',
      weight: '340 G',
    },
    channelMeta: { edition: 'LAB LOT 03' },
  },
  {
    sku: 'ARC-01-04',
    slug: 'rangefinder-optics-body-01',
    title: 'Rangefinder Optics Body 01',
    subtitle: '35mm f/1.4 · Titanium Top Deck',
    description:
      'A purely mechanical optical instrument machined from magnesium alloy with a hand-lapped brass helicoid and silent leaf shutter. Paired with an apochromatic 35mm lens that renders clinical micro-contrast wide open.',
    channelId: '01',
    channelSlug: 'electronics',
    channelName: 'ELECTRONICS',
    pricePaise: 6850000,
    stock: 4,
    images: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: true,
    variants: ['Black Paint', 'Titanium Satin'],
    specs: {
      dimensions: '138 × 82 × 44 MM',
      material: 'Titanium Top Deck + Sapphire',
      acoustics: 'Silent Leaf Shutter',
      weight: '590 G',
    },
    channelMeta: { edition: 'LAB LOT 04' },
  },

  // CH 02 — CLOTHES
  {
    sku: 'ARC-02-01',
    slug: 'volt-ripstop-transit-anorak',
    title: 'Volt Ripstop Transit Anorak',
    subtitle: '3L Storm Membrane · Taped Seams',
    description:
      'Cut in an architectural boxy silhouette from Japanese 3-layer micro-ripstop nylon with 20,000mm waterproof ratings. Articulated gusset sleeves and concealed storm zips move effortlessly from monsoon transit to late-night studio.',
    channelId: '02',
    channelSlug: 'clothes',
    channelName: 'CLOTHES',
    pricePaise: 1420000,
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: true,
    variants: ['S', 'M', 'L', 'XL'],
    specs: {
      material: '3L Japanese Micro-Ripstop Nylon',
      fit: 'Boxy Cropped Transit Fit',
      hardware: 'AquaGuard Matte Zippers',
      origin: 'Osaka Mill',
    },
    channelMeta: { edition: 'DROP 02' },
  },
  {
    sku: 'ARC-02-02',
    slug: 'moto-archive-leather-blouson',
    title: 'Moto Archive Leather Blouson',
    subtitle: 'Full-Grain Calfskin · Cropped Cut',
    description:
      'Constructed from 1.3mm drum-dyed full-grain calfskin that molds to the wearer over decades. Detailed with oversized brushed-nickel two-way hardware and quilted cupro twill lining.',
    channelId: '02',
    channelSlug: 'clothes',
    channelName: 'CLOTHES',
    pricePaise: 3400000,
    stock: 6,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: false,
    variants: ['S', 'M', 'L'],
    specs: {
      material: '1.3mm Full-Grain Italian Calf',
      lining: '100% Bemberg Cupro Twill',
      fit: 'Structured Cropped Blouson',
      origin: 'Milan Atelier',
    },
    channelMeta: { edition: 'DROP 02' },
  },
  {
    sku: 'ARC-02-03',
    slug: 'heavy-knit-telemetry-crew',
    title: 'Heavy Knit Telemetry Crew',
    subtitle: '520GSM Loopback Fleece · Dropped Shoulder',
    description:
      'Knitted on vintage loopwheel frames at a dense 520GSM weight, pre-washed for zero shrinkage and velvety handfeel. Features tonal reverse-flatlock seams and a crisp high-density collar rib.',
    channelId: '02',
    channelSlug: 'clothes',
    channelName: 'CLOTHES',
    pricePaise: 780000,
    stock: 22,
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: false,
    variants: ['S', 'M', 'L', 'XL'],
    specs: {
      material: '100% Organic 520GSM Loopback Cotton',
      fit: 'Relaxed Dropped Shoulder',
      treatment: 'Enzyme Pre-Shrunk Wash',
      origin: 'Tiruppur Loom',
    },
    channelMeta: { edition: 'DROP 02' },
  },
  {
    sku: 'ARC-02-04',
    slug: 'raw-selvedge-utility-trouser',
    title: 'Raw Selvedge Utility Trouser',
    subtitle: '14oz Japanese Indigo Denim · Articulated Knee',
    description:
      'Woven on shuttle looms in Okayama from rope-dyed 14oz raw selvedge denim. Cut with double-pleat volume, reinforced utility pockets, and oxidized copper rivets.',
    channelId: '02',
    channelSlug: 'clothes',
    channelName: 'CLOTHES',
    pricePaise: 1190000,
    stock: 14,
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: true,
    variants: ['28', '30', '32', '34'],
    specs: {
      material: '14oz Okayama Red-Line Selvedge',
      fit: 'Wide Straight Utility',
      hardware: 'Oxidized Copper Rivets',
      origin: 'Okayama, Japan',
    },
    channelMeta: { edition: 'DROP 02' },
  },

  // CH 03 — HOME & LIGHTING
  {
    sku: 'ARC-03-01',
    slug: 'solstice-spun-brass-sconce',
    title: 'Solstice Spun-Brass Sconce',
    subtitle: '2200K Warm Dim · Hand-Aged Patina',
    description:
      'Spun from thick unlacquered brass sheets that deepen into a warm bronze patina over time. Diffuses glare-free 2200K architectural light upward and across plastered walls for restorative evening stillness.',
    channelId: '03',
    channelSlug: 'home-lighting',
    channelName: 'HOME & LIGHTING',
    pricePaise: 2250000,
    stock: 9,
    images: [
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: true,
    variants: ['Aged Brass', 'Smoked Bronze'],
    specs: {
      dimensions: '320 × 280 × 140 MM',
      material: 'Unlacquered Spun Brass',
      luminance: '2200K CRI 97+ LED',
      lifespan: '25,000+ HRS',
    },
    channelMeta: { kelvin: '2200K', lifespan: '25,000+ HRS', edition: 'SANCTUARY 01' },
  },
  {
    sku: 'ARC-03-02',
    slug: 'low-slung-linen-daybed',
    title: 'Low-Slung Linen Daybed',
    subtitle: 'Smoked Oak Frame · Belgian Flax Cushion',
    description:
      'A low-profile architectural lounge platform crafted from kiln-dried smoked European oak with exposed bridal joints. Upholstered in heavy stonewashed Belgian flax linen over natural latex.',
    channelId: '03',
    channelSlug: 'home-lighting',
    channelName: 'HOME & LIGHTING',
    pricePaise: 6400000,
    stock: 4,
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: false,
    variants: ['Oat Flax', 'Espresso Wool'],
    specs: {
      dimensions: '2050 × 920 × 360 MM',
      material: 'Smoked European Oak + Belgian Flax',
      joinery: 'Exposed Mortise & Tenon',
      weight: '42 KG',
    },
    channelMeta: { kelvin: '2400K', lifespan: 'HEIRLOOM', edition: 'SANCTUARY 02' },
  },
  {
    sku: 'ARC-03-03',
    slug: 'alabaster-halo-table-lamp',
    title: 'Alabaster Halo Table Lamp',
    subtitle: 'Hand-Turned Stone · Stepless Touch Dimmer',
    description:
      'Carved from translucent Spanish alabaster so every mineral vein glows warmly from within like candlelight. Equipped with a weighted cast-iron base and stepless touch dimmer from 1800K ember to 3000K reading light.',
    channelId: '03',
    channelSlug: 'home-lighting',
    channelName: 'HOME & LIGHTING',
    pricePaise: 1680000,
    stock: 16,
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1543198126-a8ad8e47fb22?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: true,
    variants: ['Natural Alabaster', 'Travertine'],
    specs: {
      dimensions: '240 × 240 × 310 MM',
      material: 'Spanish Alabaster + Cast Iron',
      luminance: '1800K–3000K Stepless Dim',
      lifespan: '30,000 HRS',
    },
    channelMeta: { kelvin: '1800K–3000K', lifespan: '30,000 HRS', edition: 'SANCTUARY 03' },
  },
  {
    sku: 'ARC-03-04',
    slug: 'cantilevered-ash-reading-chair',
    title: 'Cantilevered Ash Reading Chair',
    subtitle: 'Vegetable-Tanned Saddle Sling · Solid Ash',
    description:
      'Inspired by 1960s brutalist Nordic library seating, suspending a thick bridle-leather sling across hand-planed ash rails. Built without visible metal fasteners for quiet visual poise.',
    channelId: '03',
    channelSlug: 'home-lighting',
    channelName: 'HOME & LIGHTING',
    pricePaise: 4900000,
    stock: 7,
    images: [
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: false,
    variants: ['Cognac Saddle', 'Charcoal Hide'],
    specs: {
      dimensions: '710 × 760 × 740 MM',
      material: 'Solid Ash + Bridle Leather',
      finish: 'Cold-Pressed Tung Oil',
      weight: '14.5 KG',
    },
    channelMeta: { kelvin: '2700K', lifespan: 'HEIRLOOM', edition: 'SANCTUARY 04' },
  },

  // CH 04 — STATIONERY
  {
    sku: 'ARC-04-01',
    slug: 'swiss-bound-index-ledger-a5',
    title: 'Swiss-Bound Index Ledger A5',
    subtitle: '120GSM Cotton Rag · Exposed Thread Spine',
    description:
      'Smyth-sewn to open dead flat at 180 degrees on any drafting table. Bound in tactile charcoal bookcloth with 208 numbered pages of archival acid-free 120GSM fountain-pen-friendly cotton paper.',
    channelId: '04',
    channelSlug: 'stationery',
    channelName: 'STATIONERY',
    pricePaise: 185000,
    stock: 24,
    images: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: false,
    variants: ['5mm Dot Grid', 'Blank Unruled'],
    specs: {
      dimensions: '148 × 210 × 18 MM',
      paper: '120GSM Acid-Free Cotton',
      binding: 'Exposed Swiss Smyth-Sewn',
      pages: '208 Numbered',
    },
    channelMeta: { edition: 'FOLIO 01' },
  },
  {
    sku: 'ARC-04-02',
    slug: 'blueprint-monograph-vol-iv',
    title: 'Blueprint Monograph Vol. IV',
    subtitle: '2-Color Risograph · 240 Archival Pages',
    description:
      'Our fourth annual print anthology documenting brutalist studios, mechanical audio hardware, and typographic ephemera. Printed in Kyoto using soy-based cobalt and bone inks on Munken Kristall.',
    channelId: '04',
    channelSlug: 'stationery',
    channelName: 'STATIONERY',
    pricePaise: 320000,
    stock: 11,
    images: [
      'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: true,
    variants: ['First Printing'],
    specs: {
      dimensions: '210 × 280 MM',
      paper: 'Munken Kristall 150GSM',
      print: '2-Color Soy Risograph',
      edition: 'Run of 500',
    },
    channelMeta: { edition: 'FOLIO 02' },
  },
  {
    sku: 'ARC-04-03',
    slug: 'machined-steel-fountain-pen',
    title: 'Machined Steel Fountain Pen',
    subtitle: 'Iridium EF Nib · Bead-Blasted 316L Steel',
    description:
      'Turned from surgical-grade 316L stainless steel with micro-grooved grip indexing and zero-play threaded cap tolerances. Balanced for unposted endurance writing with a smooth German Bock EF nib.',
    channelId: '04',
    channelSlug: 'stationery',
    channelName: 'STATIONERY',
    pricePaise: 540000,
    stock: 13,
    images: [
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: false,
    variants: ['EF Nib', 'Fine Nib'],
    specs: {
      dimensions: '136 × 11 MM',
      material: '316L Stainless Steel',
      nib: 'German Iridium EF / F',
      weight: '38 G',
    },
    channelMeta: { edition: 'FOLIO 03' },
  },
  {
    sku: 'ARC-04-04',
    slug: 'architect-desk-drafting-kit',
    title: 'Architect Desk Drafting Kit',
    subtitle: 'Anodized Aluminum Scale · 5-Piece Folio',
    description:
      'Complete architectural layout ensemble housed in a custom-milled felt sleeve: laser-etched triangular scale rule, 2mm clutch leadholder, brass protractor, and archival vinyl eraser.',
    channelId: '04',
    channelSlug: 'stationery',
    channelName: 'STATIONERY',
    pricePaise: 410000,
    stock: 17,
    images: [
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: false,
    variants: ['Metric Scale', 'Imperial Scale'],
    specs: {
      dimensions: '320 × 95 × 24 MM',
      material: 'Anodized Aluminum + Brass',
      pieces: '5-Piece Calibration Set',
      case: 'Merino Wool Felt',
    },
    channelMeta: { edition: 'FOLIO 04' },
  },

  // CH 05 — ACCESSORIES & LUXURY
  {
    sku: 'ARC-05-01',
    slug: 'box-calf-structured-tote',
    title: 'Box-Calf Structured Tote',
    subtitle: 'Vegetable-Tanned French Calf · Solid Brass',
    description:
      'Hand-stitched in small atelier batches using luminous French box-calf leather with burnished crimson edge paint. Engineered with a self-standing architectural gusset and solid cast-brass feet.',
    channelId: '05',
    channelSlug: 'accessories-luxury',
    channelName: 'ACCESSORIES & LUXURY',
    pricePaise: 2850000,
    stock: 5,
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: true,
    variants: ['Noir / Crimson Edge', 'Bordeaux'],
    specs: {
      dimensions: '360 × 290 × 135 MM',
      material: 'French Box-Calf Leather',
      hardware: 'Unlacquered Cast Brass',
      lining: 'Suede Calfskin',
    },
    channelMeta: { edition: 'MAISON 01' },
  },
  {
    sku: 'ARC-05-02',
    slug: 'noir-dial-field-chronograph',
    title: 'Noir Dial Field Chronograph',
    subtitle: 'Domed Sapphire · 38mm Mechanical Automatic',
    description:
      'Powered by a regulated column-wheel automatic movement visible through an exhibition sapphire caseback. Set beneath a matte lacquered noir dial with Super-LumiNova indices and hand-stitched alligator strap.',
    channelId: '05',
    channelSlug: 'accessories-luxury',
    channelName: 'ACCESSORIES & LUXURY',
    pricePaise: 2450000,
    stock: 6,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: true,
    variants: ['38mm Noir', '38mm Crimson Track'],
    specs: {
      case: '38MM · 316L Steel',
      crystal: 'Box-Domed AR Sapphire',
      movement: 'Automatic · 54H Reserve',
      waterResistance: '100M / 10 ATM',
    },
    channelMeta: { edition: 'MAISON 02' },
  },
  {
    sku: 'ARC-05-03',
    slug: 'sculpted-acetate-sun-frame',
    title: 'Sculpted Acetate Sun Frame',
    subtitle: '8mm Takiron Acetate · CR-39 Mineral Tint',
    description:
      'Hand-beveled from cured 8mm Japanese cellulose acetate with custom five-barrel titanium hinges. Fitted with optically ground CR-39 lenses offering 100% UV protection and subtle crimson-amber contrast.',
    channelId: '05',
    channelSlug: 'accessories-luxury',
    channelName: 'ACCESSORIES & LUXURY',
    pricePaise: 680000,
    stock: 14,
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: false,
    variants: ['Obsidian / Amber', 'Tortoise / Smoke'],
    specs: {
      dimensions: '49 □ 22 — 145 MM',
      material: '8mm Takiron Acetate',
      optics: 'CR-39 Anti-Reflective',
      origin: 'Sabae, Japan',
    },
    channelMeta: { edition: 'MAISON 03' },
  },
  {
    sku: 'ARC-05-04',
    slug: 'vermeil-signet-collar-chain',
    title: 'Vermeil Signet Collar Chain',
    subtitle: '18K Gold Vermeil · Recycled 925 Sterling',
    description:
      'Cast from 100% recycled 925 sterling silver and plated in a heavy 3-micron coat of 18K Parisian gold vermeil. Finished with an architectural box clasp engraved with the ArchiveStore hallmark.',
    channelId: '05',
    channelSlug: 'accessories-luxury',
    channelName: 'ACCESSORIES & LUXURY',
    pricePaise: 490000,
    stock: 10,
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: false,
    variants: ['45cm Collar', '52cm Chain'],
    specs: {
      material: '18K Gold Over 925 Sterling',
      plating: '3-Micron Vermeil',
      clasp: 'Architectural Box Lock',
      weight: '26 G',
    },
    channelMeta: { edition: 'MAISON 04' },
  },

  // CH 06 — FITNESS & RECOVERY
  {
    sku: 'ARC-06-01',
    slug: 'sculptural-cast-kettlebell-16kg',
    title: 'Sculptural Cast Kettlebell 16KG',
    subtitle: 'Matte Ceramic Coat · Precision Balanced Core',
    description:
      'Single-pour ductile iron calibrated within ±10 grams and coated in chip-resistant aubergine ceramic powder. Engineered with an ergonomic wide-arc handle for clean ballistic snatches and Turkish get-ups.',
    channelId: '06',
    channelSlug: 'fitness-recovery',
    channelName: 'FITNESS & RECOVERY',
    pricePaise: 890000,
    stock: 14,
    images: [
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: true,
    variants: ['12 KG', '16 KG', '20 KG'],
    specs: {
      weight: '16 KG (±10G)',
      material: 'Single-Pour Ductile Iron',
      finish: 'Matte Ceramic Powder Coat',
      handle: '33mm Precision Grip',
    },
    channelMeta: { focus: 'strength', edition: 'KINETIC 01' },
  },
  {
    sku: 'ARC-06-02',
    slug: 'natural-rubber-alignment-mat',
    title: 'Natural Rubber Alignment Mat',
    subtitle: '5mm High-Density Tree Rubber · Cork Top',
    description:
      'Sustainably tapped natural rubber cushioned at a joint-protecting 5mm thickness, topped with antimicrobial laser-etched alignment lines. Zero PVC, zero off-gassing, and unyielding wet-grip stability.',
    channelId: '06',
    channelSlug: 'fitness-recovery',
    channelName: 'FITNESS & RECOVERY',
    pricePaise: 640000,
    stock: 20,
    images: [
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: false,
    variants: ['Lavender Mist', 'Deep Aubergine'],
    specs: {
      dimensions: '1850 × 680 × 5 MM',
      material: 'FSC Natural Tree Rubber',
      grip: 'Open-Cell Matte Traction',
      weight: '2.8 KG',
    },
    channelMeta: { focus: 'mobility', edition: 'KINETIC 02' },
  },
  {
    sku: 'ARC-06-03',
    slug: 'kinetic-agility-training-kit',
    title: 'Kinetic Agility Training Kit',
    subtitle: 'Forged Carbon Rings · Ballistic Resistance',
    description:
      'Modular studio conditioning apparatus combining aerospace carbon gymnastic rings, numbered webbing straps, and progressive resistance bands in one weatherproof carry cylinder.',
    channelId: '06',
    channelSlug: 'fitness-recovery',
    channelName: 'FITNESS & RECOVERY',
    pricePaise: 1120000,
    stock: 9,
    images: [
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: false,
    variants: ['Standard Kit', 'Pro Studio Kit'],
    specs: {
      loadRating: '450 KG Rated',
      material: 'Forged Carbon + Ballistic Nylon',
      straps: 'Laser-Numbered 4.5M',
      weight: '1.6 KG',
    },
    channelMeta: { focus: 'strength', edition: 'KINETIC 03' },
  },
  {
    sku: 'ARC-06-04',
    slug: 'mg-3-percussion-studio-massager',
    title: 'MG-3 Percussion Studio Massager',
    subtitle: 'Whisper Brushless Motor · Cryo Steel Heads',
    description:
      'Precision myofascial recovery tool delivering 16mm deep-tissue amplitude at under 38dB acoustic output. Includes machined stainless cryo-thermal attachment heads for rapid post-session inflammation relief.',
    channelId: '06',
    channelSlug: 'fitness-recovery',
    channelName: 'FITNESS & RECOVERY',
    pricePaise: 1490000,
    stock: 11,
    images: [
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: true,
    variants: ['Aubergine Alloy', 'Iridescent Chrome'],
    specs: {
      amplitude: '16 MM · 45 LBS Stall Force',
      noise: '< 38 dB QuietGlide',
      battery: '4.5 HRS USB-C PD',
      weight: '890 G',
    },
    channelMeta: { focus: 'recovery', edition: 'KINETIC 04' },
  },

  // CH 07 — GOURMET FOOD & PANTRY
  {
    sku: 'ARC-07-01',
    slug: 'first-harvest-uji-matcha-tin',
    title: 'First-Harvest Uji Matcha Tin',
    subtitle: 'Stone-Milled Tencha · Shade-Grown 28 Days',
    description:
      'Cultivated in misty Uji hillsides and shaded under reed canopies for 28 days before slow granite-wheel milling. Yields a luminous jade crema bursting with sweet kelp umami and toasted pistachio depth.',
    channelId: '07',
    channelSlug: 'gourmet-pantry',
    channelName: 'GOURMET FOOD & PANTRY',
    pricePaise: 260000,
    stock: 18,
    images: [
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'EDITION 04',
    featured: true,
    variants: ['40g Ceremonial Tin', '100g Studio Pouch'],
    specs: {
      origin: 'Uji, Kyoto · Lot 14',
      harvest: 'First Flush Ichibancha',
      milling: 'Granite Wheel (30g/hr)',
      weight: '40 G',
    },
    channelMeta: {
      origin: 'UJI, KYOTO · LOT 14',
      batchCode: 'HARVEST 01',
      dietary: ['SHADE GROWN', 'VEGAN'],
      notes: 'Sweet kelp umami, creamy pistachio finish, zero bitterness.',
      tastingNotes: { roast: 25, acidity: 35, spice: 20, sweetness: 75 },
    },
  },
  {
    sku: 'ARC-07-02',
    slug: 'heirloom-rye-levain-boule',
    title: 'Heirloom Rye Levain Boule',
    subtitle: '36-Hour Cold Ferment · Wood-Fired Crust',
    description:
      'Fermented slowly over 36 hours using an 18-year wild mother culture and stone-ground heritage dark rye. Baked on hearth bricks for a deeply caramelized blistered crust and complex malted crumb.',
    channelId: '07',
    channelSlug: 'gourmet-pantry',
    channelName: 'GOURMET FOOD & PANTRY',
    pricePaise: 120000,
    stock: 14,
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'IN STOCK',
    featured: false,
    variants: ['800g Whole Boule', '2-Loaf Bake Box'],
    specs: {
      origin: 'Heritage Mill · Batch 08',
      fermentation: '36 Hours Cold Proof',
      flour: 'Stone-Ground Dark Rye + Khapli',
      weight: '800 G',
    },
    channelMeta: {
      origin: 'HERITAGE MILL · BATCH 08',
      batchCode: 'HARVEST 02',
      dietary: ['WILD LEVAIN', 'STONE GROUND'],
      notes: 'Toasted caraway crust, lactic tang, malted dark rye crumb.',
      tastingNotes: { roast: 65, acidity: 55, spice: 30, sweetness: 45 },
    },
  },
  {
    sku: 'ARC-07-03',
    slug: 'early-press-estate-olive-oil',
    title: 'Early-Press Estate Olive Oil',
    subtitle: 'Unfiltered Monovarietal · 500ml UV Tin',
    description:
      'Cold-extracted within four hours of hand-picking green Frantoio olives from dry-farmed Tuscan groves. Bottled unfiltered into UV-shielded lithographed tins to preserve high polyphenol pepperiness.',
    channelId: '07',
    channelSlug: 'gourmet-pantry',
    channelName: 'GOURMET FOOD & PANTRY',
    pricePaise: 310000,
    stock: 16,
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'LIMITED',
    featured: false,
    variants: ['500ml Tin', '1L Reserve Canister'],
    specs: {
      origin: 'Val d’Orcia · Early Harvest',
      cultivar: '100% Green Frantoio',
      extraction: 'Cold Pressed < 24°C',
      volume: '500 ML',
    },
    channelMeta: {
      origin: 'VAL D’ORCIA · EARLY HARVEST',
      batchCode: 'HARVEST 03',
      dietary: ['COLD PRESSED', 'UNFILTERED'],
      notes: 'Crushed tomato leaf, green almond, peppery throat finish.',
      tastingNotes: { roast: 15, acidity: 45, spice: 85, sweetness: 30 },
    },
  },
  {
    sku: 'ARC-07-04',
    slug: 'washed-gesha-micro-lot',
    title: 'Washed Gesha Micro-Lot',
    subtitle: 'Light Filter Roast · 1850m Altitude',
    description:
      'High-elevation washed Gesha cherries fermented in ceramic tanks and roasted light on a Loring convection roaster for crystal clarity. Explodes in the cup with white jasmine, bergamot oil, and wildflower honey.',
    channelId: '07',
    channelSlug: 'gourmet-pantry',
    channelName: 'GOURMET FOOD & PANTRY',
    pricePaise: 195000,
    stock: 21,
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
    ],
    tag: 'NEW DROP',
    featured: true,
    variants: ['250g Whole Bean', '500g Studio Bag'],
    specs: {
      origin: 'Boquete, Panama · 1850m',
      process: 'Ceramic Tank Washed',
      roastProfile: 'Light Omni Filter',
      weight: '250 G',
    },
    channelMeta: {
      origin: 'BOQUETE, PANAMA · 1850M',
      batchCode: 'HARVEST 04',
      dietary: ['SINGLE ORIGIN', 'WASHED'],
      notes: 'Jasmine blossom, bergamot zest, wild honey aftertaste.',
      tastingNotes: { roast: 45, acidity: 88, spice: 40, sweetness: 70 },
    },
  },
];

export const SEED_PRODUCTS: NewProduct[] = [...BASE_SEED_PRODUCTS, ...EXTRA_SEED_PRODUCTS];

async function runSeed() {
  if (!hasDatabaseUrl()) {
    console.error('[archivestore-seed] DATABASE_URL is missing. Set it in server/.env before seeding.');
    process.exit(1);
  }

  for (const item of SEED_PRODUCTS) {
    await db
      .insert(products)
      .values(item)
      .onConflictDoUpdate({
        target: products.sku,
        set: {
          slug: item.slug,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          channelId: item.channelId,
          channelSlug: item.channelSlug,
          channelName: item.channelName,
          pricePaise: item.pricePaise,
          stock: item.stock,
          images: item.images,
          tag: item.tag,
          featured: item.featured,
          variants: item.variants,
          specs: item.specs,
          channelMeta: item.channelMeta,
          updatedAt: new Date(),
        },
      });
  }

  const summary = await db
    .select({
      channelId: products.channelId,
      channelName: products.channelName,
      count: sql<number>`count(*)::int`,
    })
    .from(products)
    .groupBy(products.channelId, products.channelName)
    .orderBy(asc(products.channelId));

  console.log(`\n[archivestore-seed] Idempotent upsert completed (${SEED_PRODUCTS.length} artifacts).`);
  console.table(
    summary.map((row) => ({
      Channel: `CH ${row.channelId}`,
      Name: row.channelName,
      Artifacts: row.count,
    })),
  );

  await pool.end();
  process.exit(0);
}

runSeed().catch(async (err) => {
  console.error('[archivestore-seed] Seed failed:', err);
  await pool.end().catch(() => undefined);
  process.exit(1);
});
