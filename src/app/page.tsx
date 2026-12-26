import Link from "next/link";
import Catalog from "@/components/Catalog";
import ReliefArt from "@/components/ReliefArt";
import { AddToCart } from "@/components/Cart";
import { listProducts, listPacks } from "@/lib/db";
import { inr } from "@/lib/data";

export default async function Home(){
  const [products,packs]=await Promise.all([listProducts(),listPacks()]);
  return <>
  <section className="hero"><div className="wrap hero-in">
    <div><p className="eyebrow">CNC Relief Design Store · India</p>
    <h1>Door, jali &amp; mandir relief files your CNC will love.</h1>
    <p className="muted">Instant-download STL + 16-bit heightmap designs with deep, clean relief and crisp carved edges. Buy one design, or save big with a pack — commercial licence included.</p>
    <div className="hero-cta"><Link className="btn" href="#catalog">Browse Designs</Link><Link className="btn ghost" href="#packs">View Packs from ₹499</Link></div>
    <div className="stats"><div><b>500+</b><span>designs in library</span></div><div><b>4.8★</b><span>average rating</span></div><div><b>₹249</b><span>designs from</span></div></div></div>
    <div className="hero-art"><ReliefArt motif="peacock" hue={28} title="Peacock door relief preview"/></div>
  </div></section>
  <div className="wrap trust">
    <div><b>⚡ Instant download</b><p className="muted small">Files delivered right after payment confirmation.</p></div>
    <div><b>🛠 CAM-ready</b><p className="muted small">STL + 16-bit heightmap for ArtCAM, Aspire &amp; Carveco.</p></div>
    <div><b>📜 Commercial licence</b><p className="muted small">Carve and sell finished pieces from your shop.</p></div>
    <div><b>💬 WhatsApp support</b><p className="muted small">Stuck on toolpaths? Message us, we reply fast.</p></div>
  </div>
  <Catalog products={products}/>
  <section id="packs" className="wrap section"><h2>Design Packs — Best Value</h2>
    <p className="muted">One payment, a whole catalogue. Packs are how most workshops buy.</p>
    <div className="packs">{packs.map(p=><article key={p.id} className={p.popular?"pack pop":"pack"}>
      {p.popular&&<span className="badge">Most Popular</span>}<h3>{p.name}</h3><p className="muted">{p.blurb}</p>
      <p className="price">{inr(p.price)} <s>{inr(p.mrp)}</s> <em>{Math.round((1-p.price/p.mrp)*100)}% off</em></p>
      <ul>{p.includes.map(i=><li key={i}>{i}</li>)}</ul>
      <AddToCart item={{id:p.id,slug:p.slug,name:p.name,price:p.price,kind:"pack"}} label={`Add Pack — ${inr(p.price)}`}/>
    </article>)}</div>
    <p className="muted small">* ArtCAM-native files included where available. Preview artwork is illustrative until real design covers are uploaded.</p>
  </section>
  </>;
}
