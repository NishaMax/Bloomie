import { createClient } from "@supabase/supabase-js";

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price_lkr: number;
  image_url: string;
  occasions: string[];
  featured: boolean;
  is_published: boolean;
  is_sold_out: boolean;
  sort_order: number;
};

export const initialProducts: Product[] = [
  {
    id: "crimson-rose",
    name: "Crimson Rose Bouquet",
    slug: "crimson-rose-bouquet",
    description: "Handmade red roses wrapped in ivory paper with gold details.",
    price_lkr: 600,
    image_url: "/products/crimson-rose-960.webp",
    occasions: ["Birthday", "Anniversary", "Proposal"],
    featured: false,
    is_published: true,
    is_sold_out: false,
    sort_order: 1,
  },
  {
    id: "blue-daydream",
    name: "Blue Daydream Bouquet",
    slug: "blue-daydream-bouquet",
    description: "Handmade blue and pale-blue blooms with green accents and gold-edged wrapping.",
    price_lkr: 1200,
    image_url: "/products/blue-daydream-960.webp",
    occasions: ["Birthday", "Graduation", "Celebration"],
    featured: true,
    is_published: true,
    is_sold_out: false,
    sort_order: 2,
  },
  {
    id: "blush-celebration",
    name: "Blush Celebration Bouquet",
    slug: "blush-celebration-bouquet",
    description: "A full, bright pink, blush, and ivory handmade bouquet.",
    price_lkr: 1200,
    image_url: "/products/blush-celebration-960.webp",
    occasions: ["Birthday", "Wedding", "Celebration"],
    featured: true,
    is_published: true,
    is_sold_out: false,
    sort_order: 3,
  },
  {
    id: "ruby-ivory",
    name: "Ruby & Ivory Bouquet",
    slug: "ruby-and-ivory-bouquet",
    description: "A red-and-white handmade arrangement with bold lily-style blooms and green accents.",
    price_lkr: 1500,
    image_url: "/products/ruby-ivory-960.webp",
    occasions: ["Wedding", "Proposal", "Anniversary"],
    featured: false,
    is_published: true,
    is_sold_out: false,
    sort_order: 4,
  },
];

export async function getProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return initialProducts;

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase
      .from("products")
      .select("id,name,slug,description,price_lkr,image_url,occasions,featured,is_published,is_sold_out,sort_order")
      .eq("is_published", true)
      .order("sort_order");

    if (error) return initialProducts;
    return data as Product[];
  } catch {
    return initialProducts;
  }
}