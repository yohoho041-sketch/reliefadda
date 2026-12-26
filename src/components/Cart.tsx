"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { products, packs } from "@/lib/data";
export interface CartItem { id:string; slug:string; name:string; price:number; qty:number; kind:"product"|"pack"; }
const Ctx = createContext<{items:CartItem[]; add:(i:Omit<CartItem,"qty">)=>void; remove:(id:string)=>void; setQty:(id:string,q:number)=>void; clear:()=>void; total:number; count:number}>({items:[],add:()=>{},remove:()=>{},setQty:()=>{},clear:()=>{},total:0,count:0});
export const useCart = () => useContext(Ctx);
export function CartProvider({children}:{children:ReactNode}) {
  const [items,setItems]=useState<CartItem[]>([]);
  useEffect(()=>{ try{ const valid=new Set([...products,...packs].map(x=>x.id)); const saved:CartItem[]=JSON.parse(localStorage.getItem("reliefadda-cart")||"[]"); setItems(saved.filter(i=>valid.has(i.id))); }catch{} },[]);
  useEffect(()=>{ localStorage.setItem("reliefadda-cart",JSON.stringify(items)); },[items]);
  const add=(i:Omit<CartItem,"qty">)=>setItems(p=>{const f=p.find(x=>x.id===i.id); return f?p.map(x=>x.id===i.id?{...x,qty:x.qty+1}:x):[...p,{...i,qty:1}];});
  const remove=(id:string)=>setItems(p=>p.filter(x=>x.id!==id));
  const setQty=(id:string,q:number)=>setItems(p=>q<1?p.filter(x=>x.id!==id):p.map(x=>x.id===id?{...x,qty:q}:x));
  const clear=()=>setItems([]);
  return <Ctx.Provider value={{items,add,remove,setQty,clear,total:items.reduce((s,i)=>s+i.price*i.qty,0),count:items.reduce((s,i)=>s+i.qty,0)}}>{children}</Ctx.Provider>;
}
export function AddToCart({item,label="Add to Cart",className="btn"}:{item:Omit<CartItem,"qty">;label?:string;className?:string}) {
  const {add}=useCart(); const [done,setDone]=useState(false);
  return <button className={className} onClick={()=>{add(item);setDone(true);setTimeout(()=>setDone(false),1400);}}>{done?"Added ✓":label}</button>;
}
