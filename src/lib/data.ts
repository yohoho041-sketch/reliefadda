export type Category = "Door" | "Jali" | "Mandala" | "Peacock" | "Floral" | "Temple" | "Wall Panel" | "Divider";
export type Motif = "peacock" | "mandala" | "jali" | "floral" | "temple" | "door" | "divider" | "panel";
export interface Product {
  id: string; slug: string; name: string; category: Category; motif: Motif;
  price: number; mrp: number; rating: number; sales: number;
  description: string; formats: string[]; depthMm: number; size: string; bestFor: string; hue: number;
}
export interface Pack { id: string; slug: string; name: string; price: number; mrp: number; count: number; blurb: string; includes: string[]; popular?: boolean; }

export const products: Product[] = [
  { id:"p1", slug:"peacock-door-relief", name:"Peacock Door Relief", category:"Peacock", motif:"peacock", price:499, mrp:999, rating:4.9, sales:212, description:"Majestic peacock with fanned feathers for a statement main door. Deep, clean relief with crisp carved edges and a dead-flat background.", formats:["STL","16-bit Heightmap PNG","ArtCAM RLF*"], depthMm:18, size:"900 × 2100 mm scalable", bestFor:"Main doors, pooja doors", hue:28 },
  { id:"p2", slug:"royal-mandala-jali", name:"Royal Mandala Jali", category:"Jali", motif:"mandala", price:349, mrp:699, rating:4.8, sales:340, description:"Symmetric mandala lattice for partitions and ventilation jalis. Through-cut friendly geometry with consistent bridge widths.", formats:["STL","DXF","16-bit Heightmap PNG"], depthMm:12, size:"600 × 600 mm tileable", bestFor:"Partitions, windows, cabinets", hue:36 },
  { id:"p3", slug:"classic-floral-door-panel", name:"Classic Floral Door Panel", category:"Door", motif:"door", price:399, mrp:799, rating:4.8, sales:428, description:"Timeless floral scroll panel in the classic catalogue style. Pairs left/right for double doors.", formats:["STL","16-bit Heightmap PNG","ArtCAM RLF*"], depthMm:15, size:"450 × 1800 mm scalable", bestFor:"Bedroom & double doors", hue:22 },
  { id:"p4", slug:"temple-arch-relief", name:"Temple Arch Relief", category:"Temple", motif:"temple", price:549, mrp:1099, rating:5.0, sales:156, description:"Sacred arch with diya niches and lotus crown for mandir back panels and pooja room doors.", formats:["STL","16-bit Heightmap PNG"], depthMm:20, size:"1200 × 1800 mm scalable", bestFor:"Mandir, pooja rooms", hue:42 },
  { id:"p5", slug:"lotus-mandala-wall-panel", name:"Lotus Mandala Wall Panel", category:"Wall Panel", motif:"mandala", price:299, mrp:599, rating:4.7, sales:501, description:"Layered lotus mandala that catches side-light beautifully. A bestseller for living-room feature walls.", formats:["STL","16-bit Heightmap PNG","DXF"], depthMm:10, size:"900 × 900 mm scalable", bestFor:"Feature walls, headboards", hue:18 },
  { id:"p6", slug:"mughal-jali-divider", name:"Mughal Jali Divider", category:"Divider", motif:"jali", price:449, mrp:899, rating:4.8, sales:267, description:"Mughal-inspired geometric divider screen. Tile it for full-height room dividers in MDF, ply or stone.", formats:["STL","DXF","16-bit Heightmap PNG"], depthMm:12, size:"600 × 2400 mm tileable", bestFor:"Room dividers, stair screens", hue:32 },
  { id:"p7", slug:"floral-vine-border-relief", name:"Floral Vine Border Relief", category:"Floral", motif:"floral", price:249, mrp:499, rating:4.6, sales:389, description:"Continuous vine-and-bloom border for door frames, pelmets and furniture edges. Seamless repeat.", formats:["STL","16-bit Heightmap PNG"], depthMm:8, size:"150 × 1200 mm repeat", bestFor:"Frames, furniture, borders", hue:26 },
  { id:"p8", slug:"tree-of-life-wall-panel", name:"Tree of Life Wall Panel", category:"Wall Panel", motif:"floral", price:399, mrp:799, rating:4.9, sales:298, description:"Tree of life with birds and roots in deep relief. Matte-clay smooth surfaces, zero grain, ready for CAM.", formats:["STL","16-bit Heightmap PNG"], depthMm:16, size:"1000 × 1500 mm scalable", bestFor:"Living rooms, entrances", hue:30 },
  { id:"p9", slug:"ganesha-temple-door", name:"Ganesha Temple Door", category:"Temple", motif:"temple", price:599, mrp:1199, rating:5.0, sales:184, description:"Ganesha seated under a carved arch with modak and mouse details, designed for pooja doors. *Confirm artwork rights before listing publicly.", formats:["STL","16-bit Heightmap PNG","ArtCAM RLF*"], depthMm:20, size:"900 × 2100 mm scalable", bestFor:"Pooja doors, mandir doors", hue:38 },
  { id:"p10", slug:"geometric-divider-screen", name:"Geometric Divider Screen", category:"Divider", motif:"divider", price:349, mrp:699, rating:4.7, sales:231, description:"Modern geometric screen that suits contemporary interiors. Clean vectors, fast machining time.", formats:["STL","DXF","16-bit Heightmap PNG"], depthMm:10, size:"600 × 2400 mm tileable", bestFor:"Dividers, false ceilings", hue:24 },
];

export const packs: Pack[] = [
  { id:"pack-starter", slug:"starter-pack-25", name:"Starter Pack — 25 Designs", price:499, mrp:2499, count:25, blurb:"Best first buy for a small CNC shop: doors, jalis and panels that sell every week.", includes:["25 relief designs","STL + heightmap PNG","Commercial licence (1 shop)","Free updates for 6 months"] },
  { id:"pack-pro", slug:"pro-pack-100", name:"Pro Pack — 100 Designs", price:999, mrp:7999, count:100, blurb:"Our most popular bundle. A full catalogue across doors, temple, jali, mandala and dividers.", includes:["100 relief designs","STL + heightmap PNG + DXF jalis","Commercial licence (1 shop)","Free updates for 12 months","Priority WhatsApp support"], popular:true },
  { id:"pack-mega", slug:"mega-pack-500", name:"Mega Pack — 500 Designs", price:1999, mrp:24999, count:500, blurb:"The complete library for serious workshops. Stop buying designs one by one.", includes:["500 relief designs","All formats incl. ArtCAM-ready*","Commercial licence (1 shop)","Lifetime updates for this pack","Priority WhatsApp support"] },
];

export const categories: ("All" | Category)[] = ["All","Door","Jali","Mandala","Peacock","Floral","Temple","Wall Panel","Divider"];
export const inr = (n:number) => "₹" + n.toLocaleString("en-IN");
export const getProduct = (slug:string) => products.find(p=>p.slug===slug);
