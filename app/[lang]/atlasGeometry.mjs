// Schematic outline. Markers represent city areas, not individual site addresses.
export const outline = "M48 124L64 122 73 125 82 119 111 111 129 100 149 94 174 85 194 74 219 64 238 48 260 40 277 37 288 48 296 59 282 48 285 69 296 79 313 78 342 66 339 76 325 80 350 82 402 81 468 80 479 75 493 78 503 86 509 106 506 117 516 136 525 171 531 195 529 214 508 228 498 237 500 248 517 257 523 270 521 279 527 292 526 310 537 327 547 341 546 352 554 359 558 370 552 383 533 388 526 401 512 411 500 425 479 445 466 464 463 478 472 493 467 509 449 501 430 491 416 482 406 478 399 486 384 483 373 490 364 482 349 486 343 493 332 490 328 502 314 505 307 493 298 497 289 488 279 486 271 477 262 469 249 469 245 457 235 451 235 442 224 436 212 441 202 431 194 429 184 422 169 426 161 417 150 430 135 427 130 415 121 413 125 402 115 396 100 391 93 381 82 380 78 370 70 374 65 361 68 349 66 332 58 324 61 311 54 304 56 289 50 280 51 272 57 263 55 252 61 241 51 227 43 219 46 206 57 197 61 182 59 170 54 154 62 146 55 135Z";

// Orthographic projection. Relief is a visual effect, not elevation or job counts.
const polygon=outline.match(/\d+ \d+/g).map(pair=>pair.split(" ").map(Number));
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export function project(x,y){
 return [300+.982*(x-300)-.176*(y-270),283+.14*(x-300)+.804*(y-270)];
}
// Kraków, Warsaw, Poznań, Łódź. Routes start from Warsaw.
const locations=[[350,438],[405,255],[198,240],[326,295]];
export const hub=1;
export const sites=locations.map(([x,y])=>project(x,y));
export const edge=polygon.map(([x,y])=>project(x,y));
export const tones=["#4b463e","#6b6358","#8f8474","#b5a893","#d9ccb7","#f6eddf","#f0bd92","#ffcf9f"];
export function points(){
 const output=[];
 for(let y=38;y<=505;y+=6){
   const spans=[];
   polygon.forEach(([a,b],i)=>{
     const [c,d]=polygon[(i+1)%polygon.length];
     if((b>y)!==(d>y))spans.push(a+(c-a)*(y-b)/(d-b));
   });
   spans.sort((a,b)=>a-b);
   for(let j=0;j<spans.length;j+=2){
    for(let x=Math.ceil(spans[j]/6)*6;x<spans[j+1];x+=6){
      const [u,v]=project(x,y);
      const distances=locations.map(([cx,cy])=>Math.hypot(x-cx,y-cy));
      const ridge=4*Math.sin(x*.038+y*.018)+3*Math.cos(.045*y-.016*x);
      const height=ridge+Math.max(0,22-Math.min(...distances)*.34);
      const grain=Math.sin(x*517+y*317);
      output.push({u,v,distances,height,grain,shade:2+1.1*Math.cos(x*.038+y*.018)+.7*grain+.65*Math.sin(y*.045-x*.016)});
    }
   }
 }
 return output;
}
// Durations in milliseconds: the map rising into place, and one wave across it.
export const INTRO=2300,WAVE=1650;
// Dots of one tone share a single path, which keeps every frame cheap to draw.
export function drawDots(ctx,grid,index,intro,elapsed){
 const paths=tones.map(()=>[]);
 const radius=elapsed*.39;
 const fade=1-smooth((elapsed-WAVE+450)/450);
 for(const p of grid){
   const progress=intro>=INTRO?1:smooth((intro-.92*p.v-.52*p.u-p.grain*90)/810);
   if(!progress)continue;
   const distance=p.distances[index];
   const wave=elapsed?Math.max(0,1-Math.abs(distance-radius)/52)*fade:0;
   const crest=wave*wave;
   const u=p.u+(1-progress)*p.grain*52;
   const v=p.v+(1-progress)*(88+p.grain*40)-progress*p.height-crest*23;
   const hot=distance<24||wave>.84;
   paths[hot?(wave>.94||distance<16?7:6):Math.round(clamp((p.shade+crest*4)/5)*5)].push(u,v);
 }
 paths.forEach((path,tone)=>{
   if(!path.length)return;
   const r=tone>=6?1.5:.72+tone*.09;
   ctx.beginPath();
   for(let i=0;i<path.length;i+=2){
     ctx.moveTo(path[i]+r,path[i+1]);
     ctx.arc(path[i],path[i+1],r,0,7);
   }
   ctx.fillStyle=tones[tone];
   ctx.fill();
 });
}
export function arc(a,b){
 const [x,y]=sites[a],[u,v]=sites[b];
 const other=a===hub?b:a;
 const [cx,cy]=other===0?[(x+u)/2-53,(y+v)/2-55]:other===3?[(x+u)/2,Math.min(y,v)-34]:[(x+u)/2+16,Math.min(y,v)-112];
 return 'M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v;
}
