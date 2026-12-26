import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { products, getProduct, inr } from "@/lib/data";
import ReliefArt from "@/components/ReliefArt";
import { AddToCart } from "@/components/Cart";

export function generateStaticParams(){ return products.map(p=>({slug:p.slug})); }
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params; const p=getProduct(slug); if(!p) return {};
  return { title:`${p.name} — CNC Relief File`, description:`${p.description} ${inr(p.price)}, instant download, commercial licence.` };
}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const p=getProduct(slug); if(!p) notFound();
  const related=products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,3);
  const jsonLd={"@context":"https://schema.org","@type":"Product",name:p.name,description:p.description,category:p.category,
    aggregateRating:{"@type":"AggregateRating",ratingValue:p.rating,reviewCount:p.sales},
    offers:{"@type":"Offer",priceCurrency:"INR",price:p.price,availability:"https://schema.org/InStock"}};
  return <div className="wrap detail">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
    <div className="detail-art"><ReliefArt motif={p.motif} hue={p.hue} title={p.name}/></div>
    <div><span className="tag">{p.category}</span><h1 style={{fontSize:"2.2rem"}}>{p.name}</h1>
    <p className="muted">★ {p.rating.toFixed(1)} · {p.sales} downloads</p><p>{p.description}</p>
    <p className="price">{inr(p.price)} <s>{inr(p.mrp)}</s> <em>{Math.round((1-p.price/p.mrp)*100)}% off</em></p>
    <table className="specs"><tbody>
      <tr><td>Formats</td><td>{p.formats.join(", ")}</td></tr>
      <tr><td>Relief depth</td><td>{p.depthMm} mm (scalable)</td></tr>
      <tr><td>Design size</td><td>{p.size}</td></tr>
      <tr><td>Best for</td><td>{p.bestFor}</td></tr>
      <tr><td>Licence</td><td>Commercial — carve &amp; sell finished pieces (<Link href="/licence" style={{textDecoration:"underline"}}>details</Link>)</td></tr>
      <tr><td>Delivery</td><td>Instant download after payment</td></tr>
    </tbody></table>
    <AddToCart item={{id:p.id,slug:p.slug,name:p.name,price:p.price,kind:"product"}} label={`Add to Cart — ${inr(p.price)}`}/>
    <p className="muted small">Preview is illustrative clay-style artwork; the download contains the full-resolution relief file. Check your CAM software opens STL/heightmap before ordering.</p>
    {related.length>0&&<><h3>You may also like</h3><ul>{related.map(r=><li key={r.id}><Link href={`/products/${r.slug}`}>{r.name}</Link> — {inr(r.price)}</li>)}</ul></>}
    </div></div>;
}
