"use client";
import {useEffect,useRef} from "react";
import {sites,edge,points,drawDots,arc,hub,INTRO,WAVE} from "./atlasGeometry.mjs";

// The canvas extends 10% past the map on each side, so rising dots are never cut off.
const W=600,H=540,PAD=.1;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>1-(1-clamp(x))**4;
let grid;

function outlinePath(){
 const path=new Path2D();
 edge.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
 path.closePath();
 return path;
}
const edgeLength=edge.reduce((sum,[x,y],i)=>{
 const [a,b]=edge[(i+1)%edge.length];
 return sum+Math.hypot(a-x,b-y);
},0);

// Thin sheets stacked into one solid edge, with a lit line along the base.
function drawSlab(ctx,shape,ms){
 const face=ctx.createLinearGradient(60,40,430,500);
 face.addColorStop(0,"#3b3730");face.addColorStop(.55,"#23211d");face.addColorStop(1,"#171613");
 const rim=ctx.createLinearGradient(60,40,480,500);
 rim.addColorStop(0,"rgba(255,243,224,.85)");rim.addColorStop(1,"#de9765");
 ctx.lineJoin="round";
 for(let y=20;y>=0;y--){
   const p=ease((ms-(20-y)*18)/1150);
   if(!p)continue;
   const s=.86+.14*p;
   ctx.save();
   ctx.globalAlpha=clamp(p*1.5);
   ctx.translate(300*(1-s),280*(1-s)+y+80*(1-p));
   ctx.scale(s,s);
   const side=y>=18?"#de9765":`rgb(${[74,68,59].map(c=>Math.round(c*(1-y/30))).join(",")})`;
   ctx.fillStyle=y?side:face;
   ctx.strokeStyle=y?side:rim;
   ctx.lineWidth=1.1;
   ctx.fill(shape);ctx.stroke(shape);
   ctx.restore();
 }
}

export default function Relief({selected,replay}){
 const root=useRef(null);
 const canvas=useRef(null);
 const engine=useRef(null);
 const city=useRef(selected);

 // One animation loop lives as long as the map. Choosing a city only starts a new wave in it.
 useEffect(()=>{
   const node=root.current,surface=canvas.current;
   const ctx=surface.getContext("2d");
   if(!ctx)return;
   const reduce=matchMedia("(prefers-reduced-motion: reduce)");
   const shape=outlinePath();
   grid??=points();
   const state={intro:0,wave:0};
   let raf=0,last=0,visible=false,scale=1,slab=null;
   node.classList.add("waiting");

   function view(target){
     target.setTransform(scale,0,0,scale,W*PAD*scale,H*PAD*scale);
   }
   function render(){
     ctx.setTransform(1,0,0,1,0,0);
     ctx.clearRect(0,0,surface.width,surface.height);
     if(state.intro>=1600){
       if(!slab){
         slab=document.createElement("canvas");
         slab.width=surface.width;slab.height=surface.height;
         const target=slab.getContext("2d");
         view(target);drawSlab(target,shape,INTRO);
       }
       ctx.drawImage(slab,0,0);
     }
     view(ctx);
     if(state.intro<1600)drawSlab(ctx,shape,state.intro);
     const trace=(state.intro-440)/1500;
     if(trace>0&&trace<1){
       ctx.save();
       ctx.globalAlpha=Math.sin(Math.PI*trace);
       ctx.strokeStyle="#ffd9b5";ctx.lineWidth=2;
       ctx.setLineDash([edgeLength]);ctx.lineDashOffset=edgeLength*(1-ease(trace));
       ctx.stroke(shape);
       ctx.restore();
     }
     drawDots(ctx,grid,city.current,state.intro,state.wave);
   }
   function frame(now){
     // A long stall delays the animation instead of making it jump.
     const step=Math.min(100,last?now-last:16);
     last=now;
     state.intro=Math.min(INTRO,state.intro+step);
     if(state.intro>=850)state.wave=Math.min(WAVE,state.wave+step);
     render();
     raf=state.intro<INTRO||state.wave<WAVE?requestAnimationFrame(frame):0;
   }
   function run(){
     if(reduce.matches){
       cancelAnimationFrame(raf);raf=0;
       state.intro=INTRO;state.wave=WAVE;
       node.classList.add("running");
       if(surface.width)render();
     }else if(visible&&!document.hidden&&!raf&&(state.intro<INTRO||state.wave<WAVE)){
       node.classList.add("running");
       last=0;raf=requestAnimationFrame(frame);
     }
   }
   function pause(){
     if(!document.hidden)return run();
     cancelAnimationFrame(raf);raf=0;
   }
   engine.current=()=>{state.wave=0;run()};

   const size=new ResizeObserver(()=>{
     const width=node.clientWidth;
     if(!width)return;
     scale=width/W*Math.min(2,window.devicePixelRatio||1);
     surface.width=Math.round(W*(1+2*PAD)*scale);
     surface.height=Math.round(H*(1+2*PAD)*scale);
     slab=null;
     if(!raf)render();
   });
   size.observe(node);
   const view_=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()},{threshold:.18});
   view_.observe(node);
   run();
   reduce.addEventListener("change",run);
   document.addEventListener("visibilitychange",pause);
   return ()=>{
     cancelAnimationFrame(raf);size.disconnect();view_.disconnect();
     reduce.removeEventListener("change",run);document.removeEventListener("visibilitychange",pause);
     engine.current=null;
   };
 },[]);
 useEffect(()=>{
   city.current=selected;
   if(replay)engine.current?.();
 },[selected,replay]);

 const [x,y]=sites[selected];
 return <div ref={root} className="relief" aria-hidden="true">
  <canvas ref={canvas}/>
  <svg viewBox="0 0 600 540">
   <defs><radialGradient id="beacon"><stop stopColor="#ffb679" stopOpacity=".62"/><stop offset=".45" stopColor="#de9765" stopOpacity=".2"/><stop offset="1" stopColor="#de9765" stopOpacity="0"/></radialGradient></defs>
   <g key={selected+"-"+replay} className={replay?"flight":"flight first"}>
    <ellipse cx={x} cy={y} rx="87" ry="73" fill="url(#beacon)"/>
    {sites.map((_,to)=>to).filter(to=>to!==hub).map((to,i)=>{
      const path=selected===hub?arc(to,hub):arc(hub,to);
      return <g key={to} opacity={selected===hub||selected===to?1:.22} style={{"--delay":i*.13+"s"}}>
       <path className="line-route" d={path} pathLength="1" fill="none" stroke="#eba774" strokeWidth="1.6"/>
       <path className="spark" d={path} pathLength="1" fill="none" stroke="white" strokeWidth="2.5"/>
      </g>})}
    <g transform={'translate('+x+' '+y+')'}>
     {[1,2,3].map(i=><ellipse className="sonar" style={{"--delay":.13*i+"s"}} key={i} rx={i*17} ry={i*13} stroke="#f3b98c" strokeOpacity={.75-i*.19} fill="none"/>)}
    </g>
   </g>
  </svg>
 </div>;
}
