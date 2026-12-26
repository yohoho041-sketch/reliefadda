import { NextResponse } from "next/server";
import { listProducts, listPacks, isDbConfigured } from "@/lib/db";
export async function GET(){
  const [products,packs]=await Promise.all([listProducts(),listPacks()]);
  return NextResponse.json({source:isDbConfigured()?"turso":"seed",products,packs});
}
