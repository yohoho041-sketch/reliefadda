import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/lib/db";
import { products, packs } from "@/lib/data";
/** Creates a pending order. Prices are re-checked server-side against seed/DB catalogue.
 *  TODO Razorpay: create Razorpay order here, verify webhook signature, then mark paid + issue downloads. */
export async function POST(req:NextRequest){
  const body=await req.json().catch(()=>null);
  if(!body?.items?.length) return NextResponse.json({error:"Cart is empty"},{status:400});
  const catalogue=new Map([...products,...packs].map(x=>[x.id,x]));
  const items=[];
  for(const i of body.items){
    const ref=catalogue.get(i.id);
    if(!ref) return NextResponse.json({error:`Unknown item ${i.id}`},{status:400});
    items.push({id:ref.id,name:ref.name,price:ref.price,qty:Math.max(1,Math.min(99,Number(i.qty)||1))});
  }
  const total=items.reduce((s,i)=>s+i.price*i.qty,0);
  const order=await createOrder({name:String(body.name||"Guest"),phone:String(body.phone||""),email:body.email,items,total});
  return NextResponse.json({id:order.id,stored:order.stored,total,status:"pending_payment"});
}
