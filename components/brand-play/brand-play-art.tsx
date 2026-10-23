/** Original block-and-circuit illustration; not a replica of a licensed product. */
export function BrandPlayArt() {
  const blocks = [[178,110],[238,80],[298,50],[238,140],[298,110],[358,80],[298,170],[358,140],[418,110]];
  return <svg className="brand-play-art" viewBox="0 0 640 440" fill="none" aria-hidden="true">
    <path d="M40 340L320 180L600 340M40 380L320 220L600 380M100 410L380 250M220 430L500 270" stroke="currentColor" opacity=".13"/>
    <path d="M100 300C20 250 100 170 185 196S280 260 370 230S560 240 570 300S430 380 330 341S185 350 100 300Z" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" opacity=".4"/>
    <ellipse cx="320" cy="303" rx="180" ry="55" fill="currentColor" opacity=".05"/>
    {blocks.map(([x,y],i)=><g key={i} className={`brand-block brand-block-${i}`} transform={`translate(${x} ${y})`}>
      <path d="M0 58L60 24L120 58L60 92Z" fill="var(--block-top,#e77e5d)"/><path d="M0 58L60 92V133L0 99Z" fill="var(--block-left,#a44f3e)"/><path d="M60 92L120 58V99L60 133Z" fill="var(--block-right,#d06048)"/>
      <ellipse cx="42" cy="53" rx="15" ry="8" fill="var(--block-left,#a44f3e)"/><path d="M27 53V43H57V53" fill="var(--block-right,#d06048)"/><ellipse cx="42" cy="43" rx="15" ry="8" fill="var(--block-top,#e77e5d)" stroke="var(--block-left,#a44f3e)"/>
      <ellipse cx="78" cy="73" rx="15" ry="8" fill="var(--block-left,#a44f3e)"/><path d="M63 73V63H93V73" fill="var(--block-right,#d06048)"/><ellipse cx="78" cy="63" rx="15" ry="8" fill="var(--block-top,#e77e5d)" stroke="var(--block-left,#a44f3e)"/>
    </g>)}
    <path d="M83 96H150M83 96V163M555 280V347H488" stroke="currentColor" strokeWidth="2" opacity=".5"/>
    <circle cx="96" cy="305" r="5" fill="currentColor"/><circle cx="552" cy="305" r="5" fill="currentColor"/>
  </svg>;
}
