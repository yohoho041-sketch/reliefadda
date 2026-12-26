import type { MetadataRoute } from "next";
import { products } from "@/lib/data";
export default function sitemap():MetadataRoute.Sitemap{
  const site=process.env.NEXT_PUBLIC_SITE_URL||"https://reliefadda.in";
  return [{url:site,priority:1},{url:`${site}/licence`,priority:.5},{url:`${site}/faq`,priority:.5},
    ...products.map(p=>({url:`${site}/products/${p.slug}`,priority:.8}))];
}
