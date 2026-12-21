// Built-in pictures are names under /public/images; pictures uploaded from the admin are full Supabase Storage URLs.
export const img = (name: string) => (name.startsWith("https://") ? name : `/images/${name}.webp`);

// Some catalog pictures are full photos (background included) and look best cropped to fill.
const PHOTOS = new Set(["prod-red-envelope", "prod-magenta-cone", "prod-tulips", "prod-rose-box", "addon-vase", "addon-teddy"]);
export const isPhoto = (name: string) => PHOTOS.has(name) || name.startsWith("https://");

export const sizePrice = (base: number, multiplier: number) => Math.round((base * multiplier) / 10) * 10;
