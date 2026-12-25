"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {ArrowUpRight,Minus,Plus,Printer,RotateCcw,Ruler,X} from "lucide-react";
import {useLocale} from "../Locale";
import Footer from "../Footer";
import Stage from "./Stage";
import Measure,{Sheet} from "./Measure";
import {jobs,jobNames,areaHints} from "./jobs";
import {estimate,item,measure,rates,validItem,isCeiling,isFinish,hasOpenings} from "./pricing.mjs";
import "./rooms.css";

const storage="warspol-estimate-v2";
const sliderMax=150;
// A real size from the start, so the first screen already shows a price.
const start=(kind="wall")=>({...item(kind),area:"20"});

function JobPicture({kind}){
 return <span className="job-picture" style={{"--tone":jobs[kind].tone}}><Image src={`/systems/${jobs[kind].image}.webp`} alt="" width={220} height={200} sizes="110px"/></span>;
}

export default function Calculator(){
 const {lang,t}=useLocale();
 const [rows,setRows]=useState(()=>[start()]);
 const [index,focus]=useState(0);
 const [loaded,ready]=useState(false);
 const [copyError,report]=useState(false);
 const [measuring,setMeasuring]=useState(0);
 const picker=useRef(null),measureSheet=useRef(null),addSheet=useRef(null),resetSheet=useRef(null);
 useEffect(()=>{
   try{
     const saved=JSON.parse(sessionStorage.getItem(storage));
     if(Array.isArray(saved)&&saved.length&&saved.every(validItem)&&saved.some(r=>!measure(r).error))setRows(saved);
   }catch{}
   ready(true);
 },[]);
 useEffect(()=>{
   if(loaded)try{sessionStorage.setItem(storage,JSON.stringify(rows))}catch{}
 },[loaded,rows]);
 const row=rows[index];
 // Keep the chosen job visible in the sideways picker.
 useEffect(()=>{
   const rail=picker.current,chosen=rail.querySelector("[aria-pressed=true]");
   rail.scrollTo({left:chosen.offsetLeft-(rail.clientWidth-chosen.offsetWidth)/2,behavior:"smooth"});
 },[row.kind]);

 const names=jobNames(t);
 const number=n=>n.toLocaleString(lang==="pl"?"pl-PL":"en-GB",{maximumFractionDigits:2});
 const band=range=>range.map(n=>number(Math.round(n))).join("–")+" zł";
 const plain=n=>lang==="pl"?String(n).replace(".",","):String(n);
 const results=estimate(rows);
 const part=results.parts[index];
 const complete=results.valid;
 const price=complete?band(results.range):"—";
 const has=kind=>rows.some(r=>r.kind===kind);
 const missing=has("skim")&&has("paint")?"":has("skim")?t("Painting is not included. ","Cena nie obejmuje malowania. "):
   has("paint")?t("Skim coating is not included. ","Cena nie obejmuje gładzi. "):
   t("Skim coating and painting are not included. ","Cena nie obejmuje gładzi i malowania. ");
 const note=missing+t("We confirm the final price after reviewing the project and site location.","Ostateczną cenę ustalimy po analizie projektu i uwzględnieniu lokalizacji inwestycji.");

 const typed=row.mode==="area"&&!row.deduction;
 const shown=typed?row.area:part.error?"":plain(part.area);
 const size=part.area||0;
 function patch(changes){report(false);setRows(rows.map((r,i)=>i===index?{...r,...changes}:r))}
 const setArea=area=>patch({mode:"area",area:String(area),deduction:""});
 const nudge=by=>setArea(Math.max(1,Math.round(size)+by));
 function change(kind){
   // A measured room still makes sense for another job. Any other measurement carries over as a plain area.
   if(typed||row.mode==="room"&&kind!=="attic")patch({kind});
   else patch({kind,mode:"area",area:part.error?"":plain(part.area),deduction:"",secondSlope:""});
 }
 function choose(i){focus(i);report(false);window.scrollTo({top:0})}
 function add(kind){setRows([...rows,start(kind)]);choose(rows.length);addSheet.current.close()}
 function remove(i){
   report(false);
   setRows(rows.filter((_,k)=>k!==i));
   focus(Math.max(0,i<=index?index-1:index));
 }
 function reset(){setRows([start()]);focus(0);report(false);resetSheet.current.close()}

 const measured=r=>r.mode==="area"?"":r.mode==="room"?r.room.slice(0,isCeiling(r.kind)?2:3).join(" × ")+" m"+(r.shape==="loft"?" · L "+r.room.slice(3).join(" × ")+" m":""):
   r.kind==="attic"&&r.secondSlope?.trim()?`${r.dimensions[0]} × (${r.dimensions[1]} + ${r.secondSlope}) m`:r.dimensions.join(" × ")+" m";
 const openings=r=>hasOpenings(r.kind)&&r.deduction.trim()?" − "+r.deduction+" m²":"";
 const scope=r=>r.mode!=="room"?"":isFinish(r.kind)?t("Room walls and ceiling ","Ściany i sufit pomieszczenia "):isCeiling(r.kind)?t("Room ceiling ","Sufit pomieszczenia "):t("Room walls ","Ściany pomieszczenia ");
 const details=rows.map((r,i)=>{
   const p=results.parts[i];
   return [i+1+". "+names[r.kind][1],scope(r)+measured(r)+openings(r),p.error?t("Incomplete","Do uzupełnienia"):number(p.area)+" m² × "+band(rates[r.kind])+"/m² · "+band(p.range)].filter(Boolean).join(" | ");
 });
 const body=[...details,t("Estimated range","Szacunkowy koszt")+" · "+price,note].join("\n");
 const contact=`/${lang}/contact?estimate=1`;
 function request(e){
   if(!complete){e.preventDefault();return}
   try{sessionStorage.setItem("warspol-quote",body)}
   catch{e.preventDefault();report(true)}
 }
 const close=t("Close","Zamknij");
 const perMetre=kind=>band(rates[kind])+"/m²";

 return <><div className="budget" style={{"--tone":jobs[row.kind].tone}}>
  <Stage key={row.kind} kind={row.kind} title={names[row.kind][1]} rate={perMetre(row.kind)} t={t}/>
  <div className="estimate-panel">
   <h2 className="estimate-question">{t("What needs doing?","Co robimy?")}</h2>
   <div className="job-picker" ref={picker}>{Object.keys(jobs).map(kind=><button key={kind} aria-pressed={kind===row.kind} onClick={()=>change(kind)}>
     <JobPicture kind={kind}/>{names[kind][0]}</button>)}</div>

   <h2 className="estimate-question">{t("How big is it?","Jaka powierzchnia?")}</h2>
   <div className="area">
    <button aria-label={t("One square metre less","Metr mniej")} disabled={size<=1} onClick={()=>nudge(-1)}><Minus/></button>
    <label><input aria-label={t("Area in square metres","Powierzchnia w metrach kwadratowych")} inputMode="decimal" maxLength={9} placeholder="0" value={shown}
      style={{width:Math.max(1,shown.length)+"ch"}} onChange={e=>setArea(e.target.value)}/><span>m²</span></label>
    <button aria-label={t("One square metre more","Metr więcej")} onClick={()=>nudge(1)}><Plus/></button>
   </div>
   <input className="area-slider" type="range" min="1" max={sliderMax} value={Math.min(sliderMax,Math.max(1,Math.round(size)))} aria-label={t("Area","Powierzchnia")}
     style={{"--fill":(Math.min(sliderMax,Math.max(1,size))-1)/(sliderMax-1)}} onChange={e=>setArea(e.target.value)}/>
   <p className="area-hint" role={part.error?"alert":undefined}>{part.error?t("Enter an area to see the price.","Podaj powierzchnię, aby zobaczyć cenę."):typed?areaHints(t)[row.kind]:measured(row)+openings(row)}</p>
   <button className="measure-open" onClick={()=>{setMeasuring(measuring+1);measureSheet.current.showModal()}}><Ruler/>
     {typed?t("Not sure? Measure it","Nie znasz metrażu? Oblicz"):t("Change measurements","Zmień wymiary")}</button>

   {rows.length>1&&<ul className="job-list">{rows.map((r,i)=><li key={i} data-active={i===index||undefined}>
     <button aria-pressed={i===index} onClick={()=>choose(i)}><JobPicture kind={r.kind}/>
      <span><b>{names[r.kind][0]}</b>{results.parts[i].error?t("Enter an area","Podaj powierzchnię"):number(results.parts[i].area)+" m²"}</span>
      <strong>{results.parts[i].error?"—":band(results.parts[i].range)}</strong></button>
     <button aria-label={t("Remove","Usuń")+" "+names[r.kind][0]} onClick={()=>remove(i)}><X/></button>
   </li>)}</ul>}
   <button className="job-add" disabled={!!part.error||rows.length>=50} onClick={()=>addSheet.current.showModal()}><Plus/>{t("Add another job","Dodaj kolejną pracę")}</button>

   <p className="estimate-note">{note}</p>
   <div className="estimate-tools">
    <button disabled={!complete} onClick={()=>window.print()}><Printer/>{t("Print","Drukuj")}</button>
    <button onClick={()=>rows.length>1?resetSheet.current.showModal():reset()}><RotateCcw/>{t("Start over","Zacznij od nowa")}</button>
   </div>
   {copyError&&<div className="estimate-copy"><p>{t("Copy these details into the contact form.","Skopiuj dane do formularza.")}</p><textarea readOnly value={body}/><a href={contact}>{t("Contact","Kontakt")}</a></div>}
   <div className="estimate-total">
    <div aria-live="polite"><small>{rows.length>1?t("Total for all jobs","Razem"):t("Estimated cost","Szacunkowy koszt")}</small><strong>{price}</strong></div>
    <a href={complete?contact:undefined} onClick={request} aria-disabled={!complete}>{t("Get a quote","Poproś o wycenę")}<ArrowUpRight/></a>
   </div>
  </div>
  <Sheet ref={measureSheet} title={t("Work out the area","Oblicz powierzchnię")} close={close}>
   {measuring>0&&<Measure key={measuring} row={row} use={patch} format={number} t={t}/>}
  </Sheet>
  <Sheet ref={addSheet} title={t("What else?","Co jeszcze?")} close={close}>
   <div className="job-menu">{Object.keys(jobs).map(kind=><button key={kind} onClick={()=>add(kind)}><JobPicture kind={kind}/><span><b>{names[kind][1]}</b>{perMetre(kind)}</span><Plus/></button>)}</div>
  </Sheet>
  <Sheet ref={resetSheet} title={t("Remove all jobs?","Usunąć wszystkie prace?")} close={close}>
   <button className="sheet-use" onClick={reset}>{t("Start over","Zacznij od nowa")}</button>
  </Sheet>
  <div className="estimate-paper"><h1>Warspol Invest</h1>{body}</div>
 </div><Footer/></>;
}
