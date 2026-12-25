"use client";
import {useEffect,useRef,useState} from "react";
import {ArrowUpRight,ArrowLeft,ArrowRight,Plus,Printer,RotateCcw,Trash2,Play,Pause} from "lucide-react";
import {useLocale} from "../Locale";
import {stagesFor} from "../stages";
import Cutaway from "../Cutaway";
import Footer from "../Footer";
import {estimate,item,rates,shapes,validItem,isCeiling,isFinish,hasOpenings} from "./pricing.mjs";
import "./rooms.css";

const storage="warspol-estimate-v2";
const replace=(a,i,x)=>a.map((v,k)=>i===k?x:v);
const two=n=>String(n).padStart(2,"0");
function FloorPlan({room,t}){
  const [w,l,,x=0,y=0]=room.map(v=>Number(v.replace(",",".")));
  if(!(w>0&&l>0)||x<0||y<0||!Number.isFinite(w+l+x+y)||x>=w||y>=l)return <p>{t("Check the dimensions to see the plan.","Sprawdź wymiary, aby zobaczyć rzut.")}</p>;
  const scale=Math.min(370/w,245/l);
  const a=w*scale,b=l*scale,c=x*scale,d=y*scale;
  const path=`M0 0 H${a} V${b-d} H${a-c} V${b} H0Z`;
  return <svg viewBox="0 0 540 380" role="img" aria-label={t("Scaled floor plan","Rzut w skali")}>
    <defs><pattern id="tiles" width={scale/2} height={scale/2} patternUnits="userSpaceOnUse"><path d={`M0 ${scale/2}V0H${scale/2}`} stroke="#ccd5df" opacity=".27" fill="none"/></pattern></defs>
    <g transform={`translate(${270-a/2} ${190-b/2})`}>
      <path className="plan-edge" pathLength="1" d={path} fill="#242b33" stroke="#f2f5fa" strokeWidth="8" strokeLinejoin="miter"/>
      <path d={path} fill="url(#tiles)"/>
      <path d={`M0 -12v-34 M${a} -12v-34 M0 -32H${a} M-12 0h-34 M-12 ${b}h-34 M-32 0V${b}`} stroke="#ff405c"/>
      <g fill="#faf7ec" textAnchor="middle" fontSize="20">
        <text x={a/2} y="-41">{room[0]} m</text>
        <text transform={`translate(-41 ${b/2}) rotate(-90)`}>{room[1]} m</text>
        {x>0&&<><text x={a-c/2} y={b+30}>{room[3]} m</text>
        <text transform={`translate(${a+30} ${b-d/2}) rotate(-90)`}>{room[4]} m</text></>}
      </g>
    </g>
  </svg>;
}

function Model({row,title,t}){
 const modular=row.kind==="modular";
 const ceiling=isCeiling(row.kind);
 const lining=row.kind==="lining";
 const attic=row.kind==="attic";
 const base=stagesFor(t,ceiling,lining);
 const finish=isFinish(row.kind)?row.kind:"";
 const stages=finish==="skim"?[
   [t("Surface preparation","Przygotowanie podłoża"),t("Joints and small gaps are filled before skim coating.","Przed nałożeniem gładzi wypełniamy spoiny i drobne ubytki.")],
   [t("Gypsum skim coat","Gładź gipsowa"),t("A thin layer of gypsum gives the wall or ceiling an even, smooth face.","Cienka warstwa gładzi wyrównuje i wygładza ścianę lub sufit.")]
 ]:finish==="paint"?[
   [t("Smooth surface","Gładkie podłoże"),t("Paint needs a dry, smooth and clean surface.","Farba wymaga suchego, gładkiego i czystego podłoża.")],
   [t("Painting","Malowanie"),t("We paint the finished walls and ceilings.","Malujemy wykończone ściany i sufity.")]
 ]:modular?[
   [t("Perimeter trim","Profile przyścienne"),t("The wall angles set the finished ceiling level.","Profile przy ścianach wyznaczają poziom sufitu.")],
   [t("Hangers","Wieszaki"),t("Hangers connect the grid to the slab above.","Wieszaki mocujemy do stropu.")],
   [t("Main runners","Profile główne"),t("The main runners are suspended and levelled.","Podwieszamy i poziomujemy profile główne.")],
   [t("Cross tees","Profile poprzeczne"),t("120 cm and 60 cm cross tees form the grid.","Profile poprzeczne 120 i 60 cm tworzą siatkę rusztu.")],
   [t("Mineral tiles","Płyty mineralne"),t("Mineral tiles rest on the T-shaped profiles.","Płyty mineralne opierają się na profilach w kształcie litery T.")],
   [t("Finished ceiling","Sufit kasetonowy"),t("Each 60 × 60 cm tile can be lifted out for access.","Kasetony 60 × 60 cm można wyjmować, aby uzyskać dostęp do instalacji.")]
 ]:attic?[
   [t("Roof structure","Więźba dachowa"),t("The rafters define the two slopes to be lined.","Krokwie wyznaczają dwie płaszczyzny skosów.")],
   [t("UD tracks and hangers","Profile UD i wieszaki"),t("Hangers support the frame below the rafters.","Wieszaki podtrzymują ruszt pod krokwiami.")],
   [t("First insulation layer","Pierwsza warstwa wełny"),t("Mineral wool fills the spaces between rafters.","Wełna mineralna wypełnia przestrzeń między krokwiami.")],
   [t("Support cords","Sznurkowanie"),t("Cords hold the first layer in place.","Sznurek podtrzymuje pierwszą warstwę wełny.")],
   [t("Second insulation layer","Druga warstwa wełny"),t("A second layer runs across the rafters.","Drugą warstwę układamy w poprzek krokwi.")],
   [t("Support cords","Sznurkowanie"),t("A second set of cords supports the lower layer.","Kolejne sznurowanie podtrzymuje drugą warstwę.")],
   [t("CD channels","Profile CD"),t("The channels clip into the hangers.","Profile CD wpinamy w wieszaki.")],
   [t("Vapour barrier","Paroizolacja"),t("The membrane runs from the eaves to the ridge.","Folię układamy od dołu w kierunku kalenicy.")],
   [t("First board layer","Pierwsza warstwa płyt"),t("Plasterboard covers both slopes.","Płyty G-K mocujemy do rusztu na obu skosach.")],
   [t("Second board layer","Druga warstwa płyt"),t("If specified, the second layer covers the first layer’s joints.","Jeśli projekt przewiduje drugą warstwę, przesuwamy spoiny płyt.")]
 ]:ceiling?[
   ...base.slice(0,3),
   [t("Mineral wool","Wełna mineralna"),t("Insulation sits above the ceiling grid.","Izolację układamy nad rusztem.")],
   [t("Vapour barrier","Paroizolacja"),t("Only where the design requires it.","Tylko jeśli wymaga tego projekt.")],
   [t("First layer","Pierwsza warstwa"),t("One layer of 12.5 mm plasterboard.","Jedna warstwa płyt G-K o grubości 12,5 mm.")],
   [t("Second layer","Druga warstwa"),t("For two-layer ceilings, the second layer covers the first layer’s joints.","W układzie dwuwarstwowym przesuwamy spoiny względem pierwszej warstwy.")],
   [t("All layers","Układ warstw"),t("The project specifies one or two layers of plasterboard.","Projekt określa, czy stosujemy jedną, czy dwie warstwy płyt G-K.")]
 ]:base.slice(0,lining?7:5);
 const [step,move]=useState(0);
 const [playing,play]=useState(false);
 const [plan,show]=useState(row.mode==="room");
 const scene=useRef(null);
 const last=stages.length-1;
 useEffect(()=>{
   const media=matchMedia("(prefers-reduced-motion: reduce)");
   const stop=()=>play(false);
   if(!media.matches&&!plan)play(true);
   media.addEventListener("change",stop);
   return ()=>media.removeEventListener("change",stop);
 },[plan]);
 useEffect(()=>{
   if(!playing||plan)return;
   let timer;
   function advance(){
     if(step===last)play(false);
     else move(step+1);
   }
   const io=window.IntersectionObserver&&new IntersectionObserver(([entry])=>{
     clearTimeout(timer);
     if(entry.isIntersecting)timer=setTimeout(advance,1450);
   });
   if(io)io.observe(scene.current);
   else timer=setTimeout(advance,1450);
   return ()=>{clearTimeout(timer);io?.disconnect()};
 },[playing,step,last,plan]);
 function go(i){play(false);move(i)}
 return <aside className="estimate-view" ref={scene}>
  <div className="estimate-caption"><span>{title}</span>
  {row.mode==="room"&&<button onClick={()=>show(!plan)}>{plan?t("Show 3D","Pokaż 3D"):t("Floor plan","Rzut")}</button>}</div>
  {plan?<div className="estimate-plan"><FloorPlan room={row.room} t={t}/></div>:
    <Cutaway finish={finish} modular={modular} attic={attic} insulated={ceiling&&!modular} {...{ceiling,lining,step,stages}}/>}
  {plan?<p>{t("Floor plan · 0.5 m grid","Rzut · siatka 0,5 m")}</p>:<div className="estimate-player">
    <div><small>{two(step+1)} / {two(stages.length)}</small><span key={step}>{stages[step][0]}</span>
      <button disabled={!step} aria-label={t("Previous","Wstecz")} onClick={()=>go(step-1)}><ArrowLeft/></button>
      <button aria-label={playing?t("Pause","Pauza"):t("Play","Odtwórz")} onClick={()=>{if(step===last)move(0);play(!playing)}}>{playing?<Pause/>:<Play/>}</button>
      <button disabled={step===last} aria-label={t("Next","Dalej")} onClick={()=>go(step+1)}><ArrowRight/></button>
    </div>
    <div className="estimate-ticks">{stages.map(([label],i)=><button key={i} aria-label={label} aria-current={i===step} data-on={step>=i} onClick={()=>go(i)}/>)}</div>
    <p>{attic||ceiling||finish?stages[step][1]:t("Example assembly. The project determines the specification.","Przykładowy układ. Specyfikację określa projekt.")}</p>
  </div>}
 </aside>;
}

function Field({label,value,update,square=false}){
 return <label className="measure-field">{label}
  <span><input value={value} inputMode="decimal" maxLength={12} placeholder="0" onChange={e=>update(e.target.value)}/>{square?"m²":"m"}</span>
 </label>
}

export default function Calculator(){
 const {lang,t}=useLocale();
 const [rows,setRows]=useState(()=>[item()]);
 const [index,focus]=useState(0);
 const [loaded,ready]=useState(false);
 const [copyError,report]=useState(false);
 const dialog=useRef(null),editor=useRef(null);
 useEffect(()=>{
   try{
     const saved=JSON.parse(sessionStorage.getItem(storage));
     if(Array.isArray(saved)&&saved.length&&saved.every(validItem))setRows(saved);
   }catch{}
   ready(true);
 },[]);
 useEffect(()=>{
   if(loaded)try{sessionStorage.setItem(storage,JSON.stringify(rows))}catch{}
 },[loaded,rows]);
 const row=rows[index];
 const wall=row.kind==="wall"||row.kind==="lining";
 const lining=row.kind==="lining";
 const attic=row.kind==="attic";
 const finish=isFinish(row.kind);
 const names={wall:t("Drywall partitions","Ścianki działowe G‑K"),lining:t("Wall lining","Przedścianka G‑K"),ceiling:t("Suspended ceilings","Sufity podwieszane G‑K"),attic:t("Attic lining","Zabudowa poddasza"),modular:t("Armstrong modular ceiling","Sufit kasetonowy Armstrong"),skim:t("Skim coating","Gładź gipsowa"),paint:t("Painting","Malowanie")};
 const fmt=n=>n.toLocaleString(lang==="pl"?"pl-PL":"en-GB",{maximumFractionDigits:3});
 const band=value=>value.map(fmt).join("–")+" zł";
 const results=estimate(rows);
 const part=results.parts[index];
 const complete=results.valid;
 const chosen=rows.every(r=>r.kind===rows[0].kind)?(lining||attic||finish?null:wall?0:row.kind==="modular"?2:1):null;
 const price=complete?band(results.range):"—";
 const label=t("Estimated range","Szacunkowy koszt");
 const has=kind=>rows.some(r=>r.kind===kind);
 const missing=has("skim")&&has("paint")?"":has("skim")?t("Painting is not included. Add it as a separate item. ","Cena nie obejmuje malowania. Dodaj je jako osobną pozycję. "):
   has("paint")?t("Skim coating is not included. Add it as a separate item. ","Cena nie obejmuje gładzi. Dodaj ją jako osobną pozycję. "):
   t("Skim coating and painting are not included. Add them as separate items. ","Cena nie obejmuje gładzi i malowania. Dodaj je jako osobne pozycje. ");
 const note=missing+t("We confirm the final price after reviewing the project and site location.","Ostateczną cenę ustalimy po analizie projektu i uwzględnieniu lokalizacji inwestycji.");
 const errors={
   size:t("Enter a positive area or complete the dimensions.","Podaj dodatni metraż lub uzupełnij wymiary."),
   opening:t("Openings must be smaller than the measured area.","Otwory muszą być mniejsze niż podana powierzchnia."),
   corner:t("The cut-out must fit inside the room.","Wycięcie musi być mniejsze niż pomieszczenie.")
 };
 function patch(changes){report(false);setRows(replace(rows,index,{...row,...changes}))}
 function choose(i){focus(i);report(false);editor.current?.scrollIntoView({block:"nearest"})}
 function add(kind){setRows([...rows,item(kind)]);choose(rows.length)}
 function remove(){setRows(rows.filter((_,i)=>i!==index));choose(Math.max(0,index-1))}
 const details=rows.map((r,i)=>{
   const p=results.parts[i];
   const spec=r.mode==="area"?r.area+" m²":r.mode==="dimensions"&&r.kind==="attic"&&r.secondSlope?.trim()?r.dimensions[0]+" m × ("+r.dimensions[1]+" + "+r.secondSlope+") m":
     r.mode==="dimensions"?r.dimensions.join(" × ")+" m":
     (isFinish(r.kind)?t("Room walls and ceiling","Ściany i sufit pomieszczenia"):!isCeiling(r.kind)?t("Room perimeter × height","Obwód × wysokość"):t("Room ceiling","Sufit pomieszczenia"))+" "+r.room.slice(0,!isCeiling(r.kind)?3:2).join(" × ")+" m"+(r.shape==="loft"?" · L "+r.room.slice(3).join(" × ")+" m":"");
   const deduct=hasOpenings(r.kind)&&r.deduction?" − "+r.deduction+" m²":"";
   return [two(i+1)+". "+names[r.kind],r.name,r.mode==="area"&&!deduct?"":spec+deduct,p.error?errors[p.error]:fmt(p.area)+" m² × "+band(rates[r.kind])+"/m² · "+band(p.range)].filter(Boolean).join(" | ");
 });
 const body=[...details,label+" · "+price,note].join("\n");
 const contact='/'+lang+'/contact?estimate=1'+(chosen===null?"":"&service="+chosen);
 function request(e){
   if(!complete){e.preventDefault();return}
   try{sessionStorage.setItem("warspol-quote",body)}
   catch{e.preventDefault();report(true)}
 }
 const dims=row.mode==="dimensions"?row.dimensions:row.room;
 const keys=attic?[t("Ridge length","Długość kalenicy"),t("Slope length","Długość skosu")]:row.mode==="dimensions"?[t("Length","Długość"),finish?t("Height or width","Wysokość lub szerokość"):wall?t("Height","Wysokość"):t("Width","Szerokość")]:
 [t("Width","Szerokość"),t("Length","Długość"),t("Height","Wysokość"),t("Cut-out width","Szerokość wycięcia"),t("Cut-out length","Długość wycięcia")];
 const empty=row.mode==="area"?!row.area:!dims.some(Boolean);
 return <><div className="budget">
  <Model key={row.kind+row.mode} row={row} title={names[row.kind]} t={t}/>
  <div className="estimate-panel">
   <div className="estimate-heading"><h1>{t("Cost estimator","Kalkulator kosztów")}</h1>
   <button onClick={()=>dialog.current.showModal()} aria-label={t("Reset estimate","Wyczyść wycenę")}><RotateCcw size={19}/></button></div>
   <div ref={editor} className="budget-editor">
    {rows.length>1&&<div className="estimate-name"><span>{two(index+1)}</span><input aria-label={t("Item name","Nazwa pozycji")} maxLength={60} placeholder={t("Name this area","Nadaj nazwę")} value={row.name} onChange={e=>patch({name:e.target.value})}/><button aria-label={t("Remove item","Usuń pozycję")} onClick={remove}><Trash2 size={19}/></button></div>}
    <div className="estimate-types">{Object.keys(names).map(k=><button key={k} data-kind={k} aria-pressed={k===row.kind} onClick={()=>patch({kind:k,...(k==="attic"?{secondSlope:row.secondSlope??"",mode:row.mode==="room"?"area":row.mode}:{})})}>
      <span>{names[k]}</span><strong>{band(rates[k])}/m²</strong>
    </button>)}</div>
    <div className="measure-modes">{[["area",t("Area","Metraż")],["dimensions",t("Dimensions","Wymiary")],["room",t("Whole room","Całe pomieszczenie")]].filter(([k])=>!attic||k!=="room").map(([k,name])=><button key={k} aria-pressed={row.mode===k} onClick={()=>patch({mode:k})}>{name}</button>)}</div>
    {row.mode==="room"&&<div className="shape-buttons">{Object.keys(shapes).map(k=><button key={k} aria-pressed={row.shape===k} onClick={()=>patch({shape:k,room:[...row.room.slice(0,3),...shapes[k].slice(3)]})}>{k==="rect"?t("Rectangle","Prostokąt"):t("L-shaped","Kształt L")}</button>)}</div>}
    <div className="measure-grid" key={row.mode+row.shape}>
     {row.mode==="area"?<Field label={attic?t("Total sloped area","Łączna powierzchnia skosów"):finish?(row.kind==="skim"?t("Area to skim","Powierzchnia gładzi"):t("Area to paint","Powierzchnia do malowania")):lining?t("Lining area","Powierzchnia przedścianki"):wall?t("Partition area","Powierzchnia ścian"):t("Ceiling area","Powierzchnia sufitu")} value={row.area} update={area=>patch({area})} square/>:
      dims.map((value,i)=>isCeiling(row.kind)&&i===2?null:<Field key={i} label={keys[i]} value={value} update={v=>patch({[row.mode]:replace(dims,i,v)})}/>)}
    </div>
    {attic&&row.mode==="dimensions"&&<Field label={t("Second slope length (optional)","Długość drugiego skosu (opcjonalnie)")} value={row.secondSlope} update={secondSlope=>patch({secondSlope})}/>}
    <p className="measurement-note">{finish?(row.mode==="room"?t("Includes all walls and the ceiling.","Obliczenie obejmuje wszystkie ściany i sufit."):t("Add up every wall and ceiling surface to be finished. Count both sides of a new partition.","Zsumuj wszystkie ściany i sufity do wykończenia. W nowej ściance działowej policz obie strony.")):row.kind==="modular"?t("Enter the full ceiling area in square metres, not the tile count.","Podaj całą powierzchnię sufitu w metrach kwadratowych, bez przeliczania na kasetony."):attic?(row.mode==="area"?t("Add the areas of all lined slopes. Count each surface once, even with two board layers.","Zsumuj powierzchnie skosów do zabudowy. Każdy skos licz raz, nawet przy dwóch warstwach płyt."):t("Measure along each slope from the bottom edge to the ridge. For different ridge lengths, add separate items.","Zmierz każdy skos od dolnej krawędzi do kalenicy. Przy różnych długościach kalenicy dodaj osobne pozycje.")):lining?(row.mode==="room"?t("Includes lining along the entire room perimeter.","Obliczenie obejmuje przedścianki na całym obwodzie pomieszczenia."):t("Measure the part of the existing wall to be lined.","Zmierz powierzchnię istniejącej ściany do zabudowy.")):wall?(row.mode==="room"?t("All perimeter walls × height. Count each partition once.","Obwód pomieszczenia × wysokość. Każdą ścianę licz raz."):t("Count each partition once, even if both sides are boarded.","Każdą ściankę licz raz, nawet przy obustronnym poszyciu.")):t("Enter the ceiling area once, regardless of board layers.","Powierzchnię sufitu licz raz, niezależnie od liczby warstw płyt.")}</p>
    {(wall||finish)&&<details className="deductions"><summary>{t("Deduct doors and windows","Odejmij drzwi i okna")}{row.deduction?"  − "+row.deduction+" m²":""}</summary>
     <Field square label={t("Total opening area","Łączna powierzchnia otworów")} value={row.deduction} update={deduction=>patch({deduction})}/></details>}
    {part.error&&!empty&&<p role="alert">{errors[part.error]}</p>}
   </div>
   {rows.length>1&&<div className="estimate-list">{rows.map((r,i)=><button key={i} aria-pressed={index===i} onClick={()=>choose(i)}>
    <span>{two(i+1)} · {r.name||names[r.kind]}</span>
    <span>{results.parts[i].error?t("Incomplete","Uzupełnij"):fmt(results.parts[i].area)+" m²"}</span>
    <b>{results.parts[i].error?"—":band(results.parts[i].range)}</b>
   </button>)}</div>}
   <div className="estimate-add">
    <button disabled={!!part.error||rows.length>=50} onClick={()=>add(row.kind)}><Plus/>{t("Add another item","Dodaj kolejną pozycję")}</button>
   </div>
   <section className="estimate-out" aria-live="polite">
    <div>{label}<span>{part.area?fmt(part.area)+" m²"+(rows.length>1?" · "+two(index+1):""):""}</span></div>
    <strong key={price}>{price}</strong>
    <p>{note}</p>
   </section>
   <div className="estimate-actions"><a href={complete?contact:undefined} onClick={request} aria-disabled={!complete}>{t("Request a final quote","Poproś o dokładną wycenę")}<ArrowUpRight/></a>
    <button disabled={!complete} onClick={()=>window.print()} aria-label={t("Print","Drukuj")}><Printer/></button></div>
   {copyError&&<div><p>{t("Copy these details into the contact form.","Skopiuj dane do formularza.")}</p><textarea readOnly value={body}/><a href={contact}>{t("Contact","Kontakt")}</a></div>}
  </div>
  <dialog ref={dialog} className="estimate-reset"><h2>{t("Clear all measurements?","Usunąć wszystkie wymiary?")}</h2>
   <button onClick={()=>dialog.current.close()}>{t("Cancel","Anuluj")}</button><button onClick={()=>{setRows([item()]);focus(0);report(false);dialog.current.close()}}>{t("Clear","Wyczyść")}</button>
  </dialog>
  <div className="estimate-paper"><h1>Warspol Invest</h1>{body}</div>
 </div><Footer/></>
}
