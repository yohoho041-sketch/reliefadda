"use client";
import Link from "next/link";
import { useCart } from "./Cart";
export default function Header(){
  const {count}=useCart();
  return <header className="site-header"><div className="wrap header-in">
    <Link href="/" className="logo"><span className="logo-mark">◈</span> Relief<span>Adda</span></Link>
    <nav><Link href="/#catalog">Designs</Link><Link href="/#packs">Packs</Link><Link href="/licence">Licence</Link><Link href="/faq">FAQ</Link></nav>
    <Link href="/cart" className="cart-link">Cart{count>0 && <b>{count}</b>}</Link>
  </div></header>;
}
