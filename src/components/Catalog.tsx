"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { categories, inr, type Product } from "@/lib/data";
import ReliefArt from "./ReliefArt";
import { AddToCart } from "./Cart";

export default function Catalog({products}:{products:Product[]}){
  const [cat,setCat]=useState("All"); const [q,setQ]=useState(""); const [sort,setSort]=useState("popular");
  const list=useMemo(()=>{
    let l=products.filter(p=>(cat==="All"||p.category===cat)&&(p.name+" "+p.category+" "+p.bestFor).toLowerCase().includes(q.toLowerCase()));
    if(sort==="price-low")l=[...l].sort((a,b)=>a.price-b.price);
    if(sort==="price-high")l=[...l].sort((a,b)=>b.price-a.price);
    if(sort==="rating")l=[...l].sort((a,b)=>b.rating-a.rating);
    if(sort==="popular")l=[...l].sort((a,b)=>b.sales-a.sales);
    return l;
  },[products,cat,q,sort]);
  return <section id="catalog" className="wrap section">
    <h2>CNC Relief Designs</h2><p className="muted">Instant-download relief files for doors, jalis, mandirs and walls. STL + 16-bit heightmap, ready for ArtCAM / Aspire / Carveco workflows.</p>
    <div className="filters">
      <div className="chips">{categories.map(c=><button key={c} className={cat===c?"chip on":"chip"} onClick={()=>setCat(c)}>{c}</button>)}</div>
      <input aria-label="Search designs" placeholder="Search peacock, jali, temple…" value={q} onChange={e=>setQ(e.target.value)}/>
      <select aria-label="Sort designs" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="popular">Most popular</option><option value="rating">Top rated</option>
        <option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
      </select>
    </div>
    {list.length===0?<p className="muted">No designs match. Try another search.</p>:
    <div className="grid">{list.map(p=><article key={p.id} className="card">
      <Link href={`/products/${p.slug}`}><ReliefArt motif={p.motif} hue={p.hue} title={p.name}/></Link>
      <div className="card-body"><span className="tag">{p.category}</span>
      <h3><Link href={`/products/${p.slug}`}>{p.name}</Link></h3>
      <p className="muted small">★ {p.rating.toFixed(1)} · {p.sales} downloads · {p.depthMm}mm relief</p>
      <p className="price">{inr(p.price)} <s>{inr(p.mrp)}</s> <em>{Math.round((1-p.price/p.mrp)*100)}% off</em></p>
      <AddToCart item={{id:p.id,slug:p.slug,name:p.name,price:p.price,kind:"product"}}/></div>
    </article>)}</div>}
  </section>;
}
