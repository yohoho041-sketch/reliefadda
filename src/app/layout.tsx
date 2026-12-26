import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { CartProvider } from "@/components/Cart";
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://reliefadda.in";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "ReliefAdda — CNC Relief Design Files for Doors, Jali & Mandir", template: "%s | ReliefAdda" },
  description: "Buy instant-download CNC relief design files in India: peacock doors, mandala jali, temple & pooja panels, wall panels and dividers. STL + 16-bit heightmap, commercial licence, prices in ₹.",
  keywords: ["CNC relief design","ArtCAM design","door relief STL","jali design","mandala CNC","heightmap","relief files India"],
  openGraph: { title: "ReliefAdda — CNC Relief Design Files", description: "Door, jali, temple and wall-panel relief files for CNC machines. Instant download, ₹ pricing.", type: "website", locale: "en_IN" },
};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en-IN"><body><CartProvider><Header/><main>{children}</main>
  <footer><div className="wrap"><div><b>ReliefAdda</b><br/>CNC relief design files, made in India.</div>
  <div><a href="/#catalog">Designs</a> · <a href="/#packs">Packs</a> · <a href="/licence">Licence</a> · <a href="/faq">FAQ</a> · <a href="/cart">Cart</a></div>
  <div>© {new Date().getFullYear()} ReliefAdda · Prices in INR</div></div></footer></CartProvider></body></html>;
}
