const nf = new Intl.NumberFormat("ar-EG");

export const num = (n: number) => nf.format(n);
export const egp = (n: number) => `${nf.format(n)} ج.م`;
export const img = (name: string) => `/images/${name}.webp`;

// Some catalog pictures are full photos (backgrounds included) and look best cropped to fill.
const PHOTOS = new Set(["prod-red-envelope", "prod-magenta-cone", "prod-tulips", "prod-rose-box", "addon-vase", "addon-teddy"]);
export const isPhoto = (name: string) => PHOTOS.has(name);

export const sizePrice = (base: number, multiplier: number) => Math.round((base * multiplier) / 10) * 10;
