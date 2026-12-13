export type ChannelId = '01' | '02' | '03' | '04' | '05' | '06' | '07';

export interface ProductTastingNotes {
  roast: number;
  acidity: number;
  spice: number;
  sweetness: number;
}

export interface ProductChannelMeta {
  focus?: 'mobility' | 'strength' | 'recovery';
  kelvin?: string;
  lifespan?: string;
  origin?: string;
  batchCode?: string;
  dietary?: string[];
  notes?: string;
  edition?: string;
  tastingNotes?: ProductTastingNotes;
  [key: string]: unknown;
}

export interface Product {
  id?: number;
  sku: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  channelId: ChannelId;
  channelSlug: string;
  channelName: string;
  pricePaise: number;
  stock: number;
  images: string[];
  tag: string;
  featured: boolean;
  variants: string[];
  specs: Record<string, string>;
  channelMeta?: ProductChannelMeta;
  createdAt?: string;
  updatedAt?: string;
}

export type ProductSort = 'featured' | 'price_asc' | 'price_desc' | 'newest';

export interface ProductsQueryParams {
  search?: string;
  channel?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  tag?: string;
  focus?: string;
  inStock?: 'true' | 'false' | boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export interface ProductsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductsFacets {
  minPricePaise: number;
  maxPricePaise: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: ProductsPagination;
  facets: ProductsFacets;
}

export interface ChannelStat {
  channelId: ChannelId;
  channelSlug: string;
  channelName: string;
  count: number;
  minPricePaise: number;
  maxPricePaise: number;
  totalStock: number;
}

export interface ProductDetailResponse {
  product: Product;
  related: Product[];
}
