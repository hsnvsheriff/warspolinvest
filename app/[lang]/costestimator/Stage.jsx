"use client";
import {useEffect,useState} from "react";
import {Play,Pause} from "lucide-react";
import Cutaway from "../Cutaway";
import {jobStages} from "./jobs";
import {isCeiling,isFinish} from "./pricing.mjs";

// The model rests on the finished job. The build steps appear only when someone asks for them.
export default function Stage({kind,title,rate,t}){
 const stages=jobStages(kind,t);
 const last=stages.length-1;
 const [step,move]=useState(last);
 const [open,show]=useState(false);
 const [playing,play]=useState(false);
 useEffect(()=>{
   if(!playing)return;
   const timer=setTimeout(()=>step===last?play(false):move(step+1),1700);
   return ()=>clearTimeout(timer);
 },[playing,step,last]);
 function toggle(){
   if(!playing&&step===last)move(0);
   show(true);play(!playing);
 }
 const modular=kind==="modular";
 return <section className="job-stage" aria-label={title}>
  <Cutaway finish={isFinish(kind)?kind:""} modular={modular} attic={kind==="attic"} insulated={isCeiling(kind)&&!modular}
    ceiling={isCeiling(kind)} lining={kind==="lining"} armed={open} step={step} stages={stages}/>
  <div className="job-title">
   <div><h1>{t("Cost estimator","Kalkulator kosztów")}</h1><h2>{title}</h2><p>{rate}</p></div>
   <button className="job-play" onClick={toggle}>{playing?<Pause/>:<Play/>}{playing?t("Pause","Pauza"):t("How it’s built","Jak to robimy")}</button>
  </div>
  {open&&<div className="job-steps">
   <div>{stages.map(([label],i)=><button key={i} aria-label={label} aria-current={i===step?"step":undefined} data-on={i<=step||undefined} onClick={()=>{play(false);move(i)}}/>)}</div>
   <p><b>{stages[step][0]}</b> {stages[step][1]}</p>
  </div>}
 </section>;
}
