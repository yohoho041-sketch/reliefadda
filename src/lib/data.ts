export type Category = "Door" | "Jali" | "Mandala" | "Peacock" | "Floral" | "Temple" | "Wall Panel" | "Divider";
export type Motif = "peacock" | "mandala" | "jali" | "floral" | "temple" | "door" | "divider" | "panel";
export interface Product {
  id: string; slug: string; name: string; category: Category; motif: Motif;
  price: number; mrp: number; rating: number; sales: number;
  description: string; formats: string[]; depthMm: number; size: string; bestFor: string; hue: number;
}
export interface Pack { id: string; slug: string; name: string; price: number; mrp: number; count: number; blurb: string; includes: string[]; popular?: boolean; }

export const products: Product[] = []; // Rahul's real designs only — none uploaded yet. Demo designs removed.

export const packs: Pack[] = []; // Real packs to be added with real designs.

export const categories: ("All" | Category)[] = ["All","Door","Jali","Mandala","Peacock","Floral","Temple","Wall Panel","Divider"];
export const inr = (n:number) => "₹" + n.toLocaleString("en-IN");
export const getProduct = (slug:string) => products.find(p=>p.slug===slug);
