"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/Cart";
import { inr } from "@/lib/data";

export default function CartPage(){
  const {items,total,setQty,remove,clear}=useCart();
  const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [msg,setMsg]=useState("");
  const orderText=()=>["Namaste ReliefAdda! I want to order:","",
    ...items.map(i=>`• ${i.name} × ${i.qty} — ${inr(i.price*i.qty)}`),"",
    `Total: ${inr(total)}`, name?`Name: ${name}`:"", phone?`Phone: ${phone}`:"",
    "Please share UPI payment details and download link."].filter(Boolean).join("\n");
  const wa=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  async function placeOrder(){
    setMsg("Placing order…");
    try{
      const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name,phone,items,total})});
      const d=await r.json();
      setMsg(r.ok?`Order ${d.id} recorded. ${d.stored?"":"(Database not connected yet.) "}Now send it on WhatsApp to pay via UPI and get your download.`:`Error: ${d.error||"try again"}`);
    }catch{ setMsg("Network error — please order on WhatsApp instead."); }
  }
  if(!items.length) return <div className="wrap section"><h1>Your cart is empty</h1><p className="muted">Real designs coming soon — uploading from our library.</p><Link className="btn" href="/#catalog">Browse Designs</Link></div>;
  return <div className="wrap section"><h1>Cart &amp; Checkout</h1>
    {items.map(i=><div key={i.id} className="cart-row"><div className="grow"><b>{i.name}</b><div className="muted small">{i.kind==="pack"?"Design pack":"Single design"} · {inr(i.price)}</div></div>
      <div className="qty"><button aria-label="Decrease" onClick={()=>setQty(i.id,i.qty-1)}>−</button> {i.qty} <button aria-label="Increase" onClick={()=>setQty(i.id,i.qty+1)}>+</button></div>
      <b>{inr(i.price*i.qty)}</b><button className="chip" onClick={()=>remove(i.id)}>Remove</button></div>)}
    <div className="panel" style={{marginTop:24}}><h2>Total: {inr(total)}</h2>
      <label className="field"><span>Your name</span><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Ramesh Kumar"/></label>
      <label className="field"><span>WhatsApp number</span><input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit mobile" inputMode="tel"/></label>
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
        <button className="btn" onClick={placeOrder}>Place Order</button>
        {wa?<a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent(orderText())}`}>Order on WhatsApp</a>:null}
        <button className="btn ghost" onClick={async()=>{await navigator.clipboard.writeText(orderText());setMsg("Order copied — paste it in WhatsApp chat with us.");}}>Copy Order for WhatsApp</button>
        <button className="chip" onClick={clear}>Clear cart</button>
      </div>
      {msg&&<p role="status">{msg}</p>}
      <p className="muted small">Payment: UPI / Razorpay checkout is being connected. Until then, orders complete on WhatsApp — pay by UPI, get instant download links. No card details are collected on this site.</p>
    </div></div>;
}
