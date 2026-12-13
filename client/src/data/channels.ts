export type ChannelThemeKey = 'ch01' | 'ch02' | 'ch03' | 'ch04' | 'ch05' | 'ch06' | 'ch07';

export type ArtifactTag = 'NEW DROP' | 'LIMITED' | 'IN STOCK' | 'EDITION 04';

export interface ChannelPreviewItem {
  sku: string;
  code: string;
  title: string;
  spec: string;
  edition: string;
  tag: ArtifactTag;
  pricePaise: number;
  priceLabel: string;
  imageUrl: string;
  imageAlt: string;
  channelSlug: string;
}

export interface ChannelConfig {
  id: string;
  slug: string;
  themeKey: ChannelThemeKey;
  name: string;
  shortDept: string;
  shortLabel: string;
  tagline: string;
  descriptor: string;
  accentHex: string;
  ambientGlow: string;
  images: [string, string, string, string];
  previews: [ChannelPreviewItem, ChannelPreviewItem, ChannelPreviewItem, ChannelPreviewItem];
}

export interface CatalogArtifact extends ChannelPreviewItem {
  channelId: string;
  channelName: string;
  shortDept: string;
  accentHex: string;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(pricePaise: number): string {
  return inrFormatter.format(Math.round(pricePaise / 100));
}

export const CHANNELS: ChannelConfig[] = [
  {
    id: '01',
    slug: 'electronics',
    themeKey: 'ch01',
    name: 'ELECTRONICS',
    shortDept: 'TECH',
    shortLabel: 'PRECISION HARDWARE LAB',
    tagline: 'Anodized instruments engineered for zero-latency studio discipline.',
    descriptor: 'CNC aluminum audio decks, mechanical switches, modular optics, and calibration rigs.',
    accentHex: '#1A5CFF',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(26, 92, 255, 0.44) 0%, rgba(17, 19, 23, 0) 68%)',
    images: [
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-01-01',
        code: 'ARC-01 // 001',
        title: 'MK-IV Field Synthesizer Deck',
        spec: '16-BIT DAC · CNC CHASSIS',
        edition: 'LAB LOT 01',
        tag: 'EDITION 04',
        pricePaise: 4280000,
        priceLabel: formatINR(4280000),
        imageUrl:
          'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Studio audio hardware synthesizer console',
        channelSlug: 'electronics',
      },
      {
        sku: 'ARC-01-02',
        code: 'ARC-01 // 002',
        title: '65% Orthogonal Tactile Deck',
        spec: 'GASKET MOUNT · BRASS PLATE',
        edition: 'LAB LOT 02',
        tag: 'IN STOCK',
        pricePaise: 1840000,
        priceLabel: formatINR(1840000),
        imageUrl:
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Precision mechanical keyboard hardware',
        channelSlug: 'electronics',
      },
      {
        sku: 'ARC-01-03',
        code: 'ARC-01 // 003',
        title: 'Reference Studio Monitor Cans',
        spec: 'PLANAR DRIVER · 32 OHM',
        edition: 'LAB LOT 03',
        tag: 'NEW DROP',
        pricePaise: 2690000,
        priceLabel: formatINR(2690000),
        imageUrl:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Minimal matte reference headphones',
        channelSlug: 'electronics',
      },
      {
        sku: 'ARC-01-04',
        code: 'ARC-01 // 004',
        title: 'Rangefinder Optics Body 01',
        spec: '35MM F/1.4 · MAGNESIUM',
        edition: 'LAB LOT 04',
        tag: 'LIMITED',
        pricePaise: 6850000,
        priceLabel: formatINR(6850000),
        imageUrl:
          'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Classic black rangefinder camera body',
        channelSlug: 'electronics',
      },
    ],
  },
  {
    id: '02',
    slug: 'clothes',
    themeKey: 'ch02',
    name: 'CLOTHES',
    shortDept: 'CLOTHES',
    shortLabel: 'HIGH-VOLTAGE STREETWEAR DROP',
    tagline: 'Heavyweight technical shells cut for concrete transit and sudden rain.',
    descriptor: 'Boxy 520GSM fleece, storm-sealed ripstop shells, and high-visibility capsule graphics.',
    accentHex: '#E5FF29',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(0, 168, 232, 0.45) 0%, rgba(229, 255, 41, 0.16) 40%, rgba(7, 7, 7, 0) 70%)',
    images: [
      'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-02-01',
        code: 'ARC-02 // 001',
        title: 'Volt Ripstop Transit Anorak',
        spec: '3L MEMBRANE · TAPED SEAMS',
        edition: 'DROP 02',
        tag: 'NEW DROP',
        pricePaise: 1420000,
        priceLabel: formatINR(1420000),
        imageUrl:
          'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Streetwear outerwear editorial portrait',
        channelSlug: 'clothes',
      },
      {
        sku: 'ARC-02-02',
        code: 'ARC-02 // 002',
        title: 'Moto Archive Leather Blouson',
        spec: 'FULL-GRAIN CALF · CROPPED',
        edition: 'DROP 02',
        tag: 'LIMITED',
        pricePaise: 3400000,
        priceLabel: formatINR(3400000),
        imageUrl:
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Black leather jacket closeup',
        channelSlug: 'clothes',
      },
      {
        sku: 'ARC-02-03',
        code: 'ARC-02 // 003',
        title: 'Heavy Knit Telemetry Crew',
        spec: '520GSM LOOPBACK · BOXY',
        edition: 'DROP 02',
        tag: 'IN STOCK',
        pricePaise: 780000,
        priceLabel: formatINR(780000),
        imageUrl:
          'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Heavyweight streetwear sweater',
        channelSlug: 'clothes',
      },
      {
        sku: 'ARC-02-04',
        code: 'ARC-02 // 004',
        title: 'Raw Selvedge Utility Trouser',
        spec: '14OZ JAPANESE DENIM',
        edition: 'DROP 02',
        tag: 'EDITION 04',
        pricePaise: 1190000,
        priceLabel: formatINR(1190000),
        imageUrl:
          'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Structured denim trousers',
        channelSlug: 'clothes',
      },
    ],
  },
  {
    id: '03',
    slug: 'home-lighting',
    themeKey: 'ch03',
    name: 'HOME & LIGHTING',
    shortDept: 'HOME',
    shortLabel: 'WARM ARCHITECTURAL SANCTUARY',
    tagline: 'Sculpted alabaster, smoked oak, and warm 2200K evening luminance.',
    descriptor: 'Hand-spun travertine lamps, monolithic walnut tables, and acoustic wool vessels.',
    accentHex: '#F27B21',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(242, 123, 33, 0.46) 0%, rgba(28, 18, 12, 0) 70%)',
    images: [
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-03-01',
        code: 'ARC-03 // 001',
        title: 'Solstice Spun-Brass Sconce',
        spec: '2200K WARM DIM · PATINA',
        edition: 'SANCTUARY 01',
        tag: 'EDITION 04',
        pricePaise: 2250000,
        priceLabel: formatINR(2250000),
        imageUrl:
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Warm sculptural pendant lamp',
        channelSlug: 'home-lighting',
      },
      {
        sku: 'ARC-03-02',
        code: 'ARC-03 // 002',
        title: 'Low-Slung Linen Daybed',
        spec: 'SMOKED OAK · BELGIAN FLAX',
        edition: 'SANCTUARY 02',
        tag: 'LIMITED',
        pricePaise: 8400000,
        priceLabel: formatINR(8400000),
        imageUrl:
          'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Warm architectural bedroom interior',
        channelSlug: 'home-lighting',
      },
      {
        sku: 'ARC-03-03',
        code: 'ARC-03 // 003',
        title: 'Alabaster Halo Table Lamp',
        spec: 'MOUTH-BLOWN · TOUCH DIM',
        edition: 'SANCTUARY 03',
        tag: 'IN STOCK',
        pricePaise: 1680000,
        priceLabel: formatINR(1680000),
        imageUrl:
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Minimalist warm ambient desk lamp',
        channelSlug: 'home-lighting',
      },
      {
        sku: 'ARC-03-04',
        code: 'ARC-03 // 004',
        title: 'Cantilevered Ash Reading Chair',
        spec: 'SADDLE LEATHER · MORTISE',
        edition: 'SANCTUARY 04',
        tag: 'NEW DROP',
        pricePaise: 4900000,
        priceLabel: formatINR(4900000),
        imageUrl:
          'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Architectural wood lounge chair',
        channelSlug: 'home-lighting',
      },
    ],
  },
  {
    id: '04',
    slug: 'stationery',
    themeKey: 'ch04',
    name: 'STATIONERY',
    shortDept: 'PAPER',
    shortLabel: 'ARCHIVAL ZINE & CATALOG',
    tagline: 'Acid-free cotton folios, technical drafting pens, and Swiss-bound ledgers.',
    descriptor: 'Numbered risograph monographs, machined brass rules, and 120GSM lay-flat grids.',
    accentHex: '#1D4ED8',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(29, 78, 216, 0.38) 0%, rgba(244, 241, 234, 0.14) 48%, rgba(7, 7, 7, 0) 72%)',
    images: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-04-01',
        code: 'ARC-04 // 001',
        title: 'Swiss-Bound Index Ledger A5',
        spec: '120GSM COTTON · DOT GRID',
        edition: 'FOLIO 01',
        tag: 'IN STOCK',
        pricePaise: 185000,
        priceLabel: formatINR(185000),
        imageUrl:
          'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Minimalist archival notebook',
        channelSlug: 'stationery',
      },
      {
        sku: 'ARC-04-02',
        code: 'ARC-04 // 002',
        title: 'Blueprint Monograph Vol. IV',
        spec: 'RISOGRAPH · 240 PAGES',
        edition: 'FOLIO 02',
        tag: 'EDITION 04',
        pricePaise: 320000,
        priceLabel: formatINR(320000),
        imageUrl:
          'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Open editorial notebook spread',
        channelSlug: 'stationery',
      },
      {
        sku: 'ARC-04-03',
        code: 'ARC-04 // 003',
        title: 'Machined Steel Fountain Pen',
        spec: 'IRIDIUM EF NIB · MATTE',
        edition: 'FOLIO 03',
        tag: 'LIMITED',
        pricePaise: 540000,
        priceLabel: formatINR(540000),
        imageUrl:
          'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Fountain pen resting on archival paper',
        channelSlug: 'stationery',
      },
      {
        sku: 'ARC-04-04',
        code: 'ARC-04 // 004',
        title: 'Architect Desk Drafting Kit',
        spec: 'ANODIZED SCALE · 5-PIECE',
        edition: 'FOLIO 04',
        tag: 'NEW DROP',
        pricePaise: 410000,
        priceLabel: formatINR(410000),
        imageUrl:
          'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Minimal desk flatlay with stationery',
        channelSlug: 'stationery',
      },
    ],
  },
  {
    id: '05',
    slug: 'accessories-luxury',
    themeKey: 'ch05',
    name: 'ACCESSORIES & LUXURY',
    shortDept: 'LUXURY',
    shortLabel: 'CRIMSON PARISIAN MAISON',
    tagline: 'Sculptural leather goods, heritage horology, and silk editions.',
    descriptor: 'Box-calf structured totes, mechanical chronographs, and archival crimson silks.',
    accentHex: '#8E0B13',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(142, 11, 19, 0.54) 0%, rgba(7, 7, 7, 0) 70%)',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-05-01',
        code: 'ARC-05 // 001',
        title: 'Box-Calf Structured Tote',
        spec: 'VEGETABLE TANNED · BRASS',
        edition: 'MAISON 01',
        tag: 'LIMITED',
        pricePaise: 2850000,
        priceLabel: formatINR(2850000),
        imageUrl:
          'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Structured luxury leather handbag',
        channelSlug: 'accessories-luxury',
      },
      {
        sku: 'ARC-05-02',
        code: 'ARC-05 // 002',
        title: 'Noir Dial Field Chronograph',
        spec: 'SAPPHIRE · AUTOMATIC 38MM',
        edition: 'MAISON 02',
        tag: 'EDITION 04',
        pricePaise: 2450000,
        priceLabel: formatINR(2450000),
        imageUrl:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Minimal luxury wristwatch',
        channelSlug: 'accessories-luxury',
      },
      {
        sku: 'ARC-05-03',
        code: 'ARC-05 // 003',
        title: 'Sculpted Acetate Sun Frame',
        spec: 'CR-39 TINT · HAND BEVELED',
        edition: 'MAISON 03',
        tag: 'IN STOCK',
        pricePaise: 680000,
        priceLabel: formatINR(680000),
        imageUrl:
          'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Editorial luxury sunglasses',
        channelSlug: 'accessories-luxury',
      },
      {
        sku: 'ARC-05-04',
        code: 'ARC-05 // 004',
        title: 'Vermeil Signet Collar Chain',
        spec: '18K GOLD OVER STERLING',
        edition: 'MAISON 04',
        tag: 'NEW DROP',
        pricePaise: 490000,
        priceLabel: formatINR(490000),
        imageUrl:
          'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Fine minimalist jewelry piece',
        channelSlug: 'accessories-luxury',
      },
    ],
  },
  {
    id: '06',
    slug: 'fitness-recovery',
    themeKey: 'ch06',
    name: 'FITNESS & RECOVERY',
    shortDept: 'FITNESS',
    shortLabel: 'KINETIC SCULPTURAL BENTO',
    tagline: 'Ergonomic recovery apparatus, weighted minimalism, and breathwork tools.',
    descriptor: 'Cast-iron studio bells, high-density cork mats, and percussion recovery modules.',
    accentHex: '#7C3AED',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(124, 58, 237, 0.42) 0%, rgba(74, 14, 78, 0.28) 45%, rgba(7, 7, 7, 0) 72%)',
    images: [
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-06-01',
        code: 'ARC-06 // 001',
        title: 'Sculptural Cast Kettlebell 16KG',
        spec: 'CERAMIC COAT · WIDE GRIP',
        edition: 'KINETIC 01',
        tag: 'IN STOCK',
        pricePaise: 890000,
        priceLabel: formatINR(890000),
        imageUrl:
          'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Strength training kettlebells and barbells',
        channelSlug: 'fitness-recovery',
      },
      {
        sku: 'ARC-06-02',
        code: 'ARC-06 // 002',
        title: 'Natural Rubber Alignment Mat',
        spec: '5MM DENSE · NON-SLIP',
        edition: 'KINETIC 02',
        tag: 'NEW DROP',
        pricePaise: 640000,
        priceLabel: formatINR(640000),
        imageUrl:
          'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Calm recovery stretching pose on mat',
        channelSlug: 'fitness-recovery',
      },
      {
        sku: 'ARC-06-03',
        code: 'ARC-06 // 003',
        title: 'Kinetic Agility Training Kit',
        spec: 'CARBON RINGS · MODULAR',
        edition: 'KINETIC 03',
        tag: 'EDITION 04',
        pricePaise: 1120000,
        priceLabel: formatINR(1120000),
        imageUrl:
          'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Athletic conditioning workout gear',
        channelSlug: 'fitness-recovery',
      },
      {
        sku: 'ARC-06-04',
        code: 'ARC-06 // 004',
        title: 'MG-3 Percussion Studio Massager',
        spec: 'BRUSHLESS · CRYO HEADS',
        edition: 'KINETIC 04',
        tag: 'LIMITED',
        pricePaise: 1490000,
        priceLabel: formatINR(1490000),
        imageUrl:
          'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Recovery mobility session in studio',
        channelSlug: 'fitness-recovery',
      },
    ],
  },
  {
    id: '07',
    slug: 'gourmet-pantry',
    themeKey: 'ch07',
    name: 'GOURMET FOOD & PANTRY',
    shortDept: 'PANTRY',
    shortLabel: 'RETRO BOTANICAL PRINTSHOP',
    tagline: 'Single-origin harvests, stone-milled matcha, and cold-pressed botanicals.',
    descriptor: 'Small-batch Uji ceremonial tins, wildflower ferments, and heirloom olive estates.',
    accentHex: '#D9381E',
    ambientGlow:
      'radial-gradient(circle at 50% 45%, rgba(217, 56, 30, 0.38) 0%, rgba(45, 71, 57, 0.34) 45%, rgba(7, 7, 7, 0) 72%)',
    images: [
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
    ],
    previews: [
      {
        sku: 'ARC-07-01',
        code: 'ARC-07 // 001',
        title: 'First-Harvest Uji Matcha Tin',
        spec: 'STONE-MILLED · SHADE GROWN',
        edition: 'HARVEST 01',
        tag: 'EDITION 04',
        pricePaise: 260000,
        priceLabel: formatINR(260000),
        imageUrl:
          'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Ceremonial green matcha preparation',
        channelSlug: 'gourmet-pantry',
      },
      {
        sku: 'ARC-07-02',
        code: 'ARC-07 // 002',
        title: 'Heirloom Rye Levain Boule',
        spec: '36H FERMENT · WOOD FIRED',
        edition: 'HARVEST 02',
        tag: 'IN STOCK',
        pricePaise: 68000,
        priceLabel: formatINR(68000),
        imageUrl:
          'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Artisanal sourdough bread loaf',
        channelSlug: 'gourmet-pantry',
      },
      {
        sku: 'ARC-07-03',
        code: 'ARC-07 // 003',
        title: 'Early-Press Estate Olive Oil',
        spec: 'UNFILTERED · 500ML TIN',
        edition: 'HARVEST 03',
        tag: 'LIMITED',
        pricePaise: 310000,
        priceLabel: formatINR(310000),
        imageUrl:
          'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Cold pressed golden olive oil',
        channelSlug: 'gourmet-pantry',
      },
      {
        sku: 'ARC-07-04',
        code: 'ARC-07 // 004',
        title: 'Washed Gesha Micro-Lot',
        spec: 'LIGHT ROAST · 250G',
        edition: 'HARVEST 04',
        tag: 'NEW DROP',
        pricePaise: 195000,
        priceLabel: formatINR(195000),
        imageUrl:
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Single origin specialty pour over coffee',
        channelSlug: 'gourmet-pantry',
      },
    ],
  },
];

export const ALL_ARTIFACTS: CatalogArtifact[] = CHANNELS.flatMap((ch) =>
  ch.previews.map((item) => ({
    ...item,
    channelId: ch.id,
    channelName: ch.name,
    shortDept: ch.shortDept,
    accentHex: ch.accentHex,
  })),
);

export function getChannelBySlug(slug?: string): ChannelConfig | undefined {
  if (!slug) return undefined;
  return CHANNELS.find((ch) => ch.slug === slug);
}

export function getNextChannel(currentSlug: string): ChannelConfig {
  const idx = CHANNELS.findIndex((ch) => ch.slug === currentSlug);
  if (idx === -1) return CHANNELS[0]!;
  return CHANNELS[(idx + 1) % CHANNELS.length]!;
}

export function getChannelPriceBounds(channel: ChannelConfig): { minLabel: string; maxLabel: string } {
  const prices = channel.previews.map((p) => p.pricePaise);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return { minLabel: formatINR(min), maxLabel: formatINR(max) };
}
