export const ASSET_CATEGORIES = ['Mobil', 'Motor', 'Bangunan', 'Komputer', 'Peralatan Kantor'] as const;
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];
