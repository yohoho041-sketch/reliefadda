import type { Motif } from "@/lib/data";
/** Tasteful CSS/SVG clay-relief style artwork — no external images.
 *  Replace with real design covers (matte-clay renders) before launch. */
export default function ReliefArt({ motif, hue = 28, title }: { motif: Motif; hue?: number; title: string }) {
  const c1 = `hsl(${hue} 42% 72%)`, c2 = `hsl(${hue} 38% 52%)`, c3 = `hsl(${hue} 34% 34%)`, bg = `hsl(${hue} 30% 88%)`;
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const dots = Array.from({ length: 8 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={title} className="relief-art" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`g${hue}${motif}`} cx="38%" cy="30%"><stop offset="0%" stopColor="#fff8ee"/><stop offset="55%" stopColor={bg}/><stop offset="100%" stopColor={c1}/></radialGradient>
        <filter id={`s${hue}${motif}`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="5" stdDeviation="4" floodColor={c3} floodOpacity="0.35"/></filter>
      </defs>
      <rect width="400" height="300" fill={`url(#g${hue}${motif})`}/>
      <rect x="18" y="18" width="364" height="264" rx="14" fill="none" stroke={c2} strokeWidth="3" opacity=".55"/>
      <g filter={`url(#s${hue}${motif})`} fill={c1} stroke={c3} strokeWidth="2.5">
        {(motif==="mandala"||motif==="peacock") && <>
          {petals.map(a=><ellipse key={a} cx="200" cy="82" rx="20" ry="52" transform={`rotate(${a} 200 150)`} opacity=".9"/>)}
          <circle cx="200" cy="150" r="58" fill={c2}/><circle cx="200" cy="150" r="38"/>
          {dots.map(i=><circle key={i} cx={200+48*Math.cos(i*Math.PI/4)} cy={150+48*Math.sin(i*Math.PI/4)} r="7" fill={c3}/>)}
          <circle cx="200" cy="150" r="16" fill={c3}/>
          {motif==="peacock" && <><ellipse cx="200" cy="196" rx="24" ry="38" fill={c2}/><circle cx="200" cy="150" r="13" fill={c3}/><path d="M200 138 l-14-26 M200 138 l0-30 M200 138 l14-26" stroke={c3} strokeWidth="4" fill="none"/></>}
        </>}
        {(motif==="jali"||motif==="divider") && <>
          {dots.map(r=>dots.map(col=><g key={`${r}-${col}`} transform={`translate(${52+col*42} ${42+r*30})`}><rect x="-15" y="-15" width="30" height="30" rx="6" transform="rotate(45)" opacity=".92"/><circle r="6" fill={c3}/></g>))}
        </>}
        {motif==="door" && <>
          <rect x="118" y="34" width="164" height="232" rx="80"/><rect x="140" y="56" width="120" height="188" rx="60" fill={c2}/>
          {petals.slice(0,8).map(a=><ellipse key={a} cx="200" cy="104" rx="13" ry="34" transform={`rotate(${a*1.5} 200 150)`}/>)}
          <circle cx="200" cy="150" r="30"/><circle cx="200" cy="150" r="12" fill={c3}/>
        </>}
        {motif==="temple" && <>
          <path d="M200 28 L268 92 L268 266 L132 266 L132 92 Z"/><path d="M200 58 L244 104 L244 244 L156 244 L156 104 Z" fill={c2}/>
          <circle cx="200" cy="140" r="34"/><path d="M168 244 q32-58 64 0" fill={c3}/>
          <path d="M200 28 q-10-22 0-28 q10 6 0 28" fill={c3}/>
          {[-52,52].map(x=><g key={x}><circle cx={200+x} cy="218" r="11" fill={c3}/><path d={`M${200+x} 196 q8 12 0 20 q-8-8 0-20`} fill="#e8a33d" stroke="none"/></g>)}
        </>}
        {motif==="floral" && <>
          <path d="M200 268 C190 190 210 120 200 44" fill="none" stroke={c3} strokeWidth="9"/>
          {[-1,1].map(s=>[70,120,170,220].map(y=><ellipse key={`${s}${y}`} cx={200+s*52} cy={y} rx="48" ry="20" transform={`rotate(${s*-28} ${200+s*52} ${y})`} opacity=".92"/>))}
          {petals.slice(0,8).map(a=><ellipse key={a} cx="200" cy="52" rx="12" ry="28" transform={`rotate(${a*1.5} 200 82)`}/>)}
          <circle cx="200" cy="82" r="15" fill={c3}/>
        </>}
        {motif==="panel" && <><rect x="70" y="50" width="260" height="200" rx="12"/><circle cx="200" cy="150" r="66" fill={c2}/><circle cx="200" cy="150" r="42"/><circle cx="200" cy="150" r="16" fill={c3}/></>}
      </g>
    </svg>
  );
}
