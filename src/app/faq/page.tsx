import type { Metadata } from "next";
export const metadata:Metadata={title:"FAQ",description:"Formats, delivery, payment and licence questions for ReliefAdda CNC relief files."};
const faqs:[string,string][]=[
["What files do I get?","STL plus a 16-bit heightmap PNG for most designs; jali/divider designs also include DXF. ArtCAM-native files are included where marked."],
["Which software works?","ArtCAM, Carveco, Vectric Aspire/VCarve (heightmap/STL import), Fusion 360 and most CAM software that opens STL or grayscale heightmaps."],
["How do I receive my design?","Instant download link after payment confirmation. During launch, orders complete on WhatsApp with UPI payment and the link is sent there."],
["Can I sell doors I carve from these designs?","Yes — the included commercial licence covers selling finished physical pieces from one workshop. Reselling the digital files is not allowed."],
["What size and depth are the designs?","Each product page lists design size and relief depth. Both scale in your CAM software; keep depth sensible for your material thickness."],
["What if the file does not open?","Message us on WhatsApp with your order ID and software name. Corrupt or wrong files are replaced free."],
["Do you take custom design orders?","Yes — photo-to-relief and custom door designs on request. Send the photo on WhatsApp for a quote."],
];
export default function Faq(){return <div className="wrap section prose"><h1>Frequently Asked Questions</h1>
{faqs.map(([q,a])=><div key={q}><h2 style={{fontSize:"1.25rem"}}>{q}</h2><p className="muted">{a}</p></div>)}</div>;}
