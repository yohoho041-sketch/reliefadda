import type { MetadataRoute } from "next";
export default function sitemap():MetadataRoute.Sitemap{
  const site=process.env.NEXT_PUBLIC_SITE_URL||"https://reliefadda.in";
  // Static pages only until real designs are uploaded.
  return [{url:site,priority:1},{url:`${site}/licence`,priority:.5},{url:`${site}/faq`,priority:.5}];
}
