import { createClient, type Client } from "@libsql/client";
import { products, packs, type Product, type Pack } from "./data";

/**
 * Turso / libSQL data layer.
 * - If TURSO_DATABASE_URL + TURSO_AUTH_TOKEN are set, reads come from Turso
 *   (tables created by schema.sql).
 * - Otherwise the site runs on ./data.ts (currently empty — real designs not uploaded yet),
 *   so it works today with zero setup.
 */
let client: Client | null = null;
export function getDb(): Client | null {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url) return null;
  if (!client) client = createClient({ url, authToken });
  return client;
}
export const isDbConfigured = () => Boolean(process.env.TURSO_DATABASE_URL);

export async function listProducts(): Promise<Product[]> {
  const db = getDb();
  if (!db) return products;
  try {
    const rs = await db.execute("SELECT * FROM products WHERE active=1 ORDER BY sales DESC");
    if (!rs.rows.length) return products;
    return rs.rows.map((r:any)=>({
      id:String(r.id), slug:String(r.slug), name:String(r.name), category:r.category, motif:r.motif,
      price:Number(r.price), mrp:Number(r.mrp), rating:Number(r.rating), sales:Number(r.sales),
      description:String(r.description), formats:JSON.parse(String(r.formats||"[]")),
      depthMm:Number(r.depth_mm), size:String(r.size), bestFor:String(r.best_for), hue:Number(r.hue??28),
    })) as Product[];
  } catch { return products; }
}

export async function listPacks(): Promise<Pack[]> {
  const db = getDb();
  if (!db) return packs;
  try {
    const rs = await db.execute("SELECT * FROM packs WHERE active=1 ORDER BY price ASC");
    if (!rs.rows.length) return packs;
    return rs.rows.map((r:any)=>({
      id:String(r.id), slug:String(r.slug), name:String(r.name), price:Number(r.price), mrp:Number(r.mrp),
      count:Number(r.design_count), blurb:String(r.blurb), includes:JSON.parse(String(r.includes||"[]")),
      popular:Boolean(r.popular),
    })) as Pack[];
  } catch { return packs; }
}

export interface OrderInput { name:string; phone:string; email?:string; items:{id:string;name:string;price:number;qty:number}[]; total:number; }
export async function createOrder(o: OrderInput): Promise<{id:string; stored:boolean}> {
  const id = "RA" + Date.now().toString(36).toUpperCase();
  const db = getDb();
  if (!db) return { id, stored:false };
  await db.batch([
    { sql:"INSERT INTO orders(id,customer_name,phone,email,total,status) VALUES(?,?,?,?,?,'pending_payment')",
      args:[id,o.name,o.phone,o.email??null,o.total] },
    ...o.items.map(i=>({ sql:"INSERT INTO order_items(order_id,product_id,name,price,qty) VALUES(?,?,?,?,?)",
      args:[id,i.id,i.name,i.price,i.qty] })),
  ], "write");
  return { id, stored:true };
}
