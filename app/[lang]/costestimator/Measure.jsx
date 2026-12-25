"use client";
import {useState} from "react";
import {X} from "lucide-react";
import {measure,shapes,isCeiling,isFinish,hasOpenings} from "./pricing.mjs";

const replace=(a,i,x)=>a.map((v,k)=>i===k?x:v);

export function Sheet({ref,title,close,children}){
 return <dialog ref={ref} className="sheet" aria-label={title} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
  <div className="sheet-body">
   <div className="sheet-head"><h2>{title}</h2><button aria-label={close} onClick={e=>e.currentTarget.closest("dialog").close()}><X/></button></div>
   {children}
  </div>
 </dialog>;
}

function FloorPlan({room,t}){
  const [w,l,,x=0,y=0]=room.map(v=>Number(v.replace(",",".")));
  if(!(w>0&&l>0)||x<0||y<0||!Number.isFinite(w+l+x+y)||x>=w||y>=l)return null;
  const scale=Math.min(330/w,170/l);
  const a=w*scale,b=l*scale,c=x*scale,d=y*scale;
  const path=`M0 0 H${a} V${b-d} H${a-c} V${b} H0Z`;
  return <svg viewBox="0 0 480 250" role="img" aria-label={t("Scaled floor plan","Rzut w skali")}>
    <g transform={`translate(${250-a/2} ${140-b/2})`}>
      <path d={path} fill="#ffffff2b" stroke="#fff" strokeWidth="6" strokeLinejoin="round"/>
      <g fill="#fff" textAnchor="middle" fontSize="19">
        <text x={a/2} y="-16">{room[0]} m</text>
        <text transform={`translate(-16 ${b/2}) rotate(-90)`}>{room[1]} m</text>
        {x>0&&<><text x={a-c/2} y={b-d+26}>{room[3]} m</text>
        <text transform={`translate(${a-c+24} ${b-d/2+14}) rotate(-90)`}>{room[4]} m</text></>}
      </g>
    </g>
  </svg>;
}

function Field({label,value,update,unit="m"}){
 return <label className="sheet-field">{label}
  <span><input value={value} inputMode="decimal" maxLength={12} placeholder="0" onChange={e=>update(e.target.value)}/>{unit}</span>
 </label>;
}

// A room suits every job except the attic. Walls and finishes can also be measured one surface at a time.
const modesFor=kind=>kind==="attic"?["dimensions"]:isCeiling(kind)?["room"]:["room","dimensions"];

export default function Measure({row,use,format,t}){
 const modes=modesFor(row.kind);
 const [draft,edit]=useState(()=>modes.includes(row.mode)?row:{...row,mode:modes[0],deduction:""});
 const patch=changes=>edit({...draft,...changes});
 const {kind,mode}=draft;
 const result=measure(draft);
 const values=draft[mode];
 const blank=!values.some(Boolean);
 const labels=kind==="attic"?[t("Ridge length","Długość kalenicy"),t("Slope length","Długość skosu")]:
   mode==="dimensions"?[t("Length","Długość"),t("Height","Wysokość")]:
   [t("Width","Szerokość"),t("Length","Długość"),t("Height","Wysokość"),t("Cut-out width","Szerokość wycięcia"),t("Cut-out length","Długość wycięcia")];
 const errors={
   size:t("Fill in every measurement.","Uzupełnij wszystkie wymiary."),
   opening:t("Doors and windows must be smaller than the wall.","Otwory muszą być mniejsze niż ściana."),
   corner:t("The cut-out must fit inside the room.","Wycięcie musi zmieścić się w pomieszczeniu.")
 };
 const covers=mode!=="room"?(kind==="attic"?t("Measure from the bottom edge up to the ridge.","Zmierz od dolnej krawędzi do kalenicy."):""):
   isFinish(kind)?t("All four walls and the ceiling.","Wszystkie ściany i sufit."):
   isCeiling(kind)?"":t("All walls around the room.","Wszystkie ściany wokół pomieszczenia.");
 return <>
  {modes.length>1&&<div className="segments">{modes.map(m=><button key={m} aria-pressed={m===mode} onClick={()=>patch({mode:m})}>
    {m==="room"?t("Whole room","Całe pomieszczenie"):isFinish(kind)?t("One surface","Jedna powierzchnia"):t("One wall","Jedna ściana")}</button>)}</div>}
  {mode==="room"&&<div className="sheet-plan"><FloorPlan room={draft.room} t={t}/>
   <div className="shapes">{Object.keys(shapes).map(k=><button key={k} aria-pressed={draft.shape===k} aria-label={k==="rect"?t("Rectangle","Prostokąt"):t("L-shaped","Kształt L")}
     onClick={()=>patch({shape:k,room:[...draft.room.slice(0,3),...shapes[k].slice(3)]})}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d={k==="rect"?"M4 5h16v14H4Z":"M4 5h16v7h-8v7H4Z"}/></svg></button>)}</div>
  </div>}
  <div className="sheet-fields">
   {values.map((value,i)=>mode==="room"&&isCeiling(kind)&&i===2?null:
     <Field key={mode+i} label={labels[i]} value={value} update={v=>patch({[mode]:replace(values,i,v)})}/>)}
   {kind==="attic"&&<Field label={t("Second slope (optional)","Drugi skos (opcjonalnie)")} value={draft.secondSlope} update={secondSlope=>patch({secondSlope})}/>}
   {hasOpenings(kind)&&<Field unit="m²" label={t("Doors and windows to subtract (optional)","Drzwi i okna do odjęcia (opcjonalnie)")} value={draft.deduction} update={deduction=>patch({deduction})}/>}
  </div>
  <p className="sheet-note" role={result.error&&!blank?"alert":undefined}>{result.error&&!blank?errors[result.error]:covers}</p>
  <button className="sheet-use" disabled={!!result.error} onClick={e=>{use(draft);e.currentTarget.closest("dialog").close()}}>
   {result.error?t("Enter the measurements","Podaj wymiary"):t("Use ","Użyj ")+format(result.area)+" m²"}</button>
 </>;
}
