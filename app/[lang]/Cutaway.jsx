"use client";
import Image from "next/image";
import {useEffect,useLayoutEffect,useRef,useState} from "react";

// Keep the final high-resolution still underneath each short installation sequence.
// The sequences are large, so they load only once the model is armed.
// A missed download, a jump across steps or reduced motion always leaves a complete model.
export default function Cutaway({ceiling,lining=false,insulated=false,attic=false,modular=false,finish="",armed=true,step,stages}){
 const ref=useRef(null);
 const last=useRef(step);
 const [near,load]=useState(false);
 const type=modular?"modular":attic?"attic":insulated?"insulated":lining?"lining":ceiling?"ceiling":"wall";
 useEffect(()=>{
   const motion=matchMedia("(prefers-reduced-motion: reduce)");
   const node=ref.current;
   if(!window.IntersectionObserver)return;
   const io=new IntersectionObserver(([entry])=>load(entry.isIntersecting),{rootMargin:"600px"});
   function watch(){
     if(motion.matches){io.disconnect();load(false)}
     else io.observe(node);
   }
   watch();motion.addEventListener("change",watch);
   return ()=>{io.disconnect();motion.removeEventListener("change",watch)};
 },[]);
 useLayoutEffect(()=>{
   const from=last.current;
   last.current=step;
   if(!near||Math.abs(step-from)!==1)return;
   const node=ref.current;
   const layer=Math.max(step,from);
   const reverse=step<from;
   const stills=node.querySelectorAll(".still");
   const sheet=node.querySelector('[data-sheet="'+layer+'"]');
   if(finish||!modular&&!attic&&!insulated&&!lining&&layer>(ceiling?3:4)){
     // The skim and paint sweep across the preceding face, with the studs fixed.
     if(!node.animate)return;
     const frames=ceiling?["inset(0 0 100% 0)","inset(0 0 0% 0)"]:["inset(0 100% 0 0)","inset(0 0% 0 0)"];
     const opts={duration:590,easing:"cubic-bezier(.2,.7,.25,1)"};
     const lower=stills[layer-1].animate([{opacity:1},{opacity:1}],opts);
     const upper=stills[layer].animate((reverse?frames.reverse():frames).map(clipPath=>({opacity:1,clipPath})),opts);
     return ()=>{lower.cancel();upper.cancel()};
   }
   if(!sheet?.naturalWidth||!stills[from].naturalWidth)return;
   const canvas=node.querySelector("canvas");
   const ctx=canvas.getContext("2d");
   if(!ctx)return;
   const w=sheet.naturalWidth/4,h=sheet.naturalHeight/3;
   canvas.width=w;canvas.height=h;
   const start=performance.now();
   let request,previous=-1;
   function draw(now){
     const t=Math.min(1,Math.max(0,now-start)/(modular||attic?730:510));
     if(t>=1){node.removeAttribute("data-playing");return}
     const progress=reverse?1-t:t;
     const frame=Math.min(11,Math.floor(progress*12));
     if(previous!==frame||progress<.24){
       ctx.clearRect(0,0,w,h);
       if(progress<.24)ctx.drawImage(stills[layer-1],0,0,w,h);
       ctx.globalAlpha=Math.min(1,progress/.24);
       ctx.drawImage(sheet,(frame%4)*w,Math.floor(frame/4)*h,w,h,0,0,w,h);
       ctx.globalAlpha=1;
       previous=frame;
     }
     request=requestAnimationFrame(draw);
   }
   draw(start);
   node.dataset.playing="true";
   return ()=>{cancelAnimationFrame(request);node.removeAttribute("data-playing")};
 },[step,near,ceiling,lining,insulated,attic,modular,finish]);
 // Skim coating and painting reuse the finished wall. The white skim coat is the painted wall with a CSS filter.
 const white=i=>finish==="skim"?i===1:finish==="paint"&&i===0;
 const still=i=>finish?"wall"+(finish==="skim"&&i===0?5:6):type+i;
 return <div ref={ref} className="model">
   {stages.map(([label],i)=><Image className={"still"+(white(i)?" skim":"")} key={i} alt={step===i?label:""} fill unoptimized src={'/systems/'+still(i)+'.webp'} style={{opacity:i===step?1:0}}/>)}
   {near&&armed&&Array.from({length:finish?0:modular||attic||insulated||lining?stages.length-1:ceiling?3:4},(_,i)=>i+1).map(i=><Image key={i} data-sheet={i} alt="" width={1} height={1} loading="eager" unoptimized src={'/systems/'+type+'-'+i+'.webp'}/>)}
   <canvas aria-hidden="true"/>
 </div>
}
