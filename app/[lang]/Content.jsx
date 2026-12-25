"use client";

import Footer from "./Footer";
import ProjectMap from "./ProjectMap";
import References from "./References";
import Image from "next/image";
import { useLocale } from "./Locale";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import "./landing.css";

const getWork = t => [
  ["/showroom/lounge.webp",t("Car showroom","Salon samochodowy"),"showroom",t("Commercial interiors","Wnętrza komercyjne")],
  ["/exterior14.jpeg",t("Single-storey home","Dom parterowy"),"exteriors",t("Residential façades","Elewacje budynków mieszkalnych")],
  ["/watertank6.png","S7 · Kraków","s7",t("Water infrastructure","Infrastruktura wodna")],
];
const getPhases = t => [
  ["plan",t("Blueprint", "Projekt"),t("What should the quote include? Mark which rooms need a complete fit-out and which can wait.","Co ma obejmować wycena? Wskaż pomieszczenia do pełnego wykończenia i te, które mogą poczekać.")],
  ["base",t("Foundations", "Fundamenty"),t("Two identical houses can need different foundations. Soil conditions and groundwater help explain the difference in cost.","Dwa identyczne domy mogą wymagać różnych fundamentów. Rodzaj gruntu i poziom wód gruntowych wpływają na koszt prac.")],
  ["frame",t("Structure", "Konstrukcja"),t("Want an open living room? Decide where you need uninterrupted space before the structural layout is fixed.","Marzysz o otwartym salonie? Zanim powstanie projekt konstrukcji, wskaż, gdzie potrzebujesz przestrzeni bez słupów.")],
  ["glass",t("Windows & doors", "Okna i drzwi"),t("Which windows should open? A fixed pane and a sliding terrace door can look similar on a drawing but cost very different amounts.","Które okna mają się otwierać? Stałe przeszklenie i przesuwne drzwi tarasowe mogą wyglądać podobnie na rysunku, ale różnić się ceną.")],
  ["villa",t("Finishes", "Wykończenie"),t("Choose the walls, floors and ceilings you want finished. Our estimator shows how each surface changes the room total.","Wybierz ściany, podłogi i sufity do wykończenia. Kalkulator pokaże, jak każda powierzchnia wpływa na koszt prac.")],
  ["night",t("Handover", "Odbiór"),t("Walk through each room with the agreed scope in hand. Record any unfinished items and agree on a date for each one.","Przejdź przez każde pomieszczenie z listą uzgodnionych prac. Zapisz, co pozostało do zrobienia, i ustal terminy.")],
];
const number = i => String(i+1).padStart(2,"0");

function Photo({file,alt="",priority=false}) {
  // Site photographs are large camera files, so phones get a smaller copy of them.
  if(file.startsWith("/"))return <Image fill sizes="(max-width:700px) 700px, 100vw" src={file} alt={alt}/>;
  return <Image fill unoptimized priority={priority} src={`/landing/${file}.webp`} alt={alt}/>;
}

function Hero(){
  const { t, lang } = useLocale();
  const work = [
    ["villa",t("Concept rendering of a concrete villa among pines at sunset","Wizualizacja willi z betonu wśród sosen o zachodzie słońca")],
    ["city",t("Concept rendering of an apartment building in evening light","Wizualizacja budynku mieszkalnego w wieczornym świetle")],
    ["water",t("Concept rendering of water tanks in a wooded valley","Wizualizacja zbiorników wodnych w zalesionej dolinie")],
  ];
  const [slide,select] = useState(0);
  return <section id="home" className="intro">
    {work.map(([file,name],i)=><div className={'cover '+(slide===i?'visible-photo':'')} key={file}><Photo file={file} alt={name} priority={i===0}/></div>)}
    <div className="statement">
      <div className="caption">{t("General contractor • Warsaw, Poland", "Generalny wykonawca • Warszawa, Polska")}</div>
      <h1>
        <span className="headline-line">{t("Built with", "Precyzja")}</span>{" "}
        <span className="headline-line">{t("precision", "w budowie")}<span className="stop">.</span></span>
      </h1>
      <Link className="hero-contact pill" href={`/${lang}/contact`}>{t("Get in touch","Kontakt")} <ArrowUpRight size={18}/></Link>
    </div>
    <div className="controls">
      <a href="#process" className="scroll"><span className="circle"><ArrowDown aria-hidden="true"/></span>{t("See the build stages", "Zobacz etapy budowy")}</a>
      <div className="counter" aria-live="polite">{number(slide)}<i><b style={{width:100*(slide+1)/work.length+'%'}}/></i>03</div>
      {[-1,1].map(d=><button key={d} aria-label={d<0?t("Previous image", "Poprzednie zdjęcie"):t("Next image", "Następne zdjęcie")} className="circle" onClick={()=>select((slide+d+work.length)%work.length)}>{d<0?<ArrowLeft/>:<ArrowRight/>}</button>)}
    </div>
  </section>
}

// Keep native scrolling. Each sequence maps its sticky travel to a fractional frame.
function useTravel(count){
  const area=useRef(null);
  const [position,setPosition]=useState(0);
  useEffect(()=>{
    const root=area.current;
    const update=()=>{
      const distance=root.offsetHeight-root.firstElementChild.offsetHeight;
      if(distance>1) setPosition(Math.min(1,Math.max(0,-root.getBoundingClientRect().top/distance))*(count-1));
    };
    update();
    window.addEventListener("scroll",update,{passive:true});
    const observer=new ResizeObserver(update);
    observer.observe(root);
    return ()=>{observer.disconnect();window.removeEventListener("scroll",update)};
  },[count]);
  function go(i){
    const root=area.current;
    const distance=root.offsetHeight-root.firstElementChild.offsetHeight;
    if(distance<=1) setPosition(i);
    else window.scrollTo({top:window.scrollY+root.getBoundingClientRect().top+distance*i/(count-1),behavior:"smooth"});
  }
  return [area,position,go];
}

function Process(){
  const { t, lang } = useLocale();
  const phases = getPhases(t);
  const [area,p,go]=useTravel(phases.length);
  const active=Math.round(p);
  return <section id="process" className="track" ref={area}>
    <div className="scene">
      {phases.map(([file],i)=><div className="stage" key={file} style={{opacity:i===0?1:Math.min(1,Math.max(0,(p-i+.85)/.7))}}>
        {file==="plan"?<div className="drawing"/>:<Photo file={file}/>}
      </div>)}
      <div className="phase-title"><div className="caption">{t("Villa concept · Decisions by stage", "Koncepcja willi · Decyzje na każdym etapie")}</div>
        <h2>{phases[active][1]}</h2>
        <p>{phases[active][2]}</p>
        <Link href={`/${lang}/${active===4?"costestimator":active===5?"contact?project=home":["build","build?stage=foundations","build?stage=frame","build?stage=glazing"][active]}`}>
          {active===4?t("Estimate a room","Wyceń pomieszczenie"):active===5?t("Discuss your plans","Porozmawiajmy o projekcie"):t("See what affects cost in 3D","Co wpływa na koszt? Zobacz w 3D")} <ArrowUpRight size={17}/>
        </Link>
      </div>
      <div className="phases">{phases.map(([,title],i)=><button key={title} aria-label={title} aria-current={i===active?'step':undefined} className={i<=active?"reached":""} onClick={()=>go(i)}>{number(i)} <span>{title}</span></button>)}</div>
    </div>
  </section>
}

// Computers stack the projects vertically. Phones show them in one row to swipe sideways.
function Projects(){
  const { t, lang } = useLocale();
  const work = getWork(t);
  const panels=useRef(null);
  const [active,setActive]=useState(0);
  const step=()=>panels.current.firstElementChild.offsetWidth;
  return <section className="collection" id="projects">
    <div className="row"><div><div className="caption">{t("Portfolio", "Portfolio")}</div><h2>{t("Selected projects", "Wybrane realizacje")}</h2></div>
    <Link href={"/"+lang+"/projects"}>{t("All projects", "Wszystkie projekty")} <ArrowUpRight/></Link></div>
    <div className="panels" ref={panels} onScroll={()=>setActive(Math.round(panels.current.scrollLeft/step()))}>
      {work.map(([file,title,id,type],i)=><article key={file}>
        <div className="project-photo"><Photo file={file} alt={title}/></div>
        <div className="details"><small>{number(i)} / {type}</small><h3>{title}</h3>
        <Link href={`/${lang}/projects#${id}`}>{t("View gallery","Zobacz galerię")} <ArrowUpRight size={18}/></Link></div>
      </article>)}
    </div>
    <div className="row pager"><small>{t("Site photographs", "Zdjęcia z realizacji")}</small>
      {work.map((item,i)=><button key={item[0]} aria-label={item[1]} aria-pressed={i===active} onClick={()=>panels.current.scrollTo({left:i*step()})}>{number(i)}</button>)}
    </div>
  </section>
}

const getLayers = t => [
  [t("Foundations", "Fundamenty"),t("Check whether site preparation, excavation and removal of excess soil are included alongside the concrete work.", "Sprawdź, czy poza betonowaniem cena obejmuje przygotowanie terenu, wykopy i wywóz ziemi.")],
  [t("Structure", "Konstrukcja"),t("Compare the same scope on both offers. Look for formwork, reinforcement, concrete delivery and lifting equipment.", "Porównaj zakres ofert. Sprawdź, czy uwzględniono szalunki, zbrojenie, dostawę betonu i pracę dźwigu.")],
  [t("Envelope", "Elewacja i izolacja"),t("Check the insulation specification and whether window installation, sealing and sills are included.", "Porównaj parametry izolacji i sprawdź, czy cena obejmuje montaż okien, uszczelnienie i parapety.")],
  [t("Roof & finishes", "Dach i wykończenie"),t("Ask for roof drainage and waterproofing as separate items. For interiors, compare materials and labour room by room.", "Poproś o osobną wycenę odwodnienia i hydroizolacji dachu. We wnętrzach porównaj koszt materiałów i robocizny dla każdego pomieszczenia.")]
];
function Expertise(){
  const { t } = useLocale();
  const layers = getLayers(t);
  const [area,p,go]=useTravel(layers.length);
  return <section className="track" ref={area} id="expertise"><div className="engineering">
    <div><div className="caption">{t("Expertise", "Zakres prac")}</div><h2>{t("Inside the quote", "Co obejmuje wycena?")}</h2>
      {layers.map(([title,copy],i)=><button key={title} aria-expanded={Math.round(p)===i} onClick={()=>go(i)}>
        <small>{number(i)}</small>{title}{Math.round(p)===i&&<p>{copy}</p>}</button>)}
    </div>
    <svg viewBox="0 0 420 450" aria-label={t("Exploded view of a concrete building", "Schemat warstw budynku żelbetowego")} role="img">
      <defs><g id="slab"><path d="M30 0l152-69 206 83-155 73Z"/><path d="M30 0v12l203 87 155-73V14L233 87Z"/><path d="M233 87v12"/></g></defs>
      {layers.map(([title],i)=><g key={title} transform={`translate(0 ${280-[0,14,80,145][i]+(1.5-i)*p*15})`} fill={Math.round(p)===i?"#c6875c":"#343633"} stroke={Math.round(p)===i?"#ffe3bd":"#aaa99e"}>
        {i===1||i===2?Array.from({length:6},(_,j)=><g key={j}>
          <path transform={`translate(${32+33*j} ${14*j})`} d={i===1?"M0 0v-56l8 3V3Z":"M0 0v-56l33 14v56Z"}/>
          <path transform={`translate(${233+25*j} ${86-11.7*j})`} d={i===1?"M0 0v-56l8-4v56Z":"M0 0v-56l25-12v56Z"}/>
        </g>):null}
        <use href="#slab"/></g>)}
    </svg>
  </div></section>
}

function Transformation(){
  const { t, lang } = useLocale();
  const [split,move]=useState(50);
  return (
    <section className="compare" id="transformation">
      <div className="caption">{t("Car showroom", "Salon samochodowy")}</div><h2>{t("Before & after", "Przed i po")}</h2>
      <div className="split">
        <Photo file="/showroom/mezzanine.webp" alt={t("Completed showroom", "Gotowy salon")}/>
        <div style={{clipPath:`inset(0 ${100-split}% 0 0)`}}><Photo file="/showroom/construction.webp" alt={t("Showroom under construction", "Salon w trakcie prac")}/></div>
        <span style={{left:split+'%'}}><ArrowLeft/><ArrowRight/></span>
        <input aria-label={t("Compare showroom progress", "Porównaj etapy prac w salonie")} type="range" value={split} onChange={e=>move(e.target.value)}/>
      </div>
      <div className="row compare-foot">
        <p>{t("Drag to see the showroom take shape from the same staircase.","Przesuń suwak i zobacz, jak zmieniał się salon widziany z tych samych schodów.")}</p>
        <Link href={`/${lang}/projects#showroom`}>{t("See all 10 photos","Zobacz 10 zdjęć")} <ArrowUpRight size={17}/></Link>
      </div>
    </section>
  );
}

function Closing(){
  const { t, lang } = useLocale();
  const [type,choose]=useState(0);
  return <footer>
    <Photo file="night"/>
    <div><div className="caption">{t("Start a project", "Rozpocznij inwestycję")}</div>
      <h2>{t("What are you", "Co planujesz")}<br/>{t("planning?", "zrealizować?")}</h2>
      <div className="choices">{[t("A private home", "Dom jednorodzinny"),t("An apartment building", "Budynek wielorodzinny"),t("Commercial interiors","Wnętrza komercyjne"),t("Infrastructure", "Infrastruktura"),t("Something else", "Inny projekt")].map((label,i)=><button aria-pressed={type===i} key={label} onClick={()=>choose(i)}>{label}</button>)}</div>
      <Link className="pill" href={`/${lang}/contact?project=${["home","housing","showroom","s7","other"][type]}`}>{t("Request a consultation", "Umów konsultację")} <ArrowUpRight/></Link>
      <Link href={"/"+lang+"/costestimator"}>{t("Estimate room costs", "Oblicz koszt pomieszczenia")} <ArrowRight/></Link>
    </div>
  </footer>
}

export default function Home(){
  return <><div className="landing"><Hero/><Process/><Transformation/><Projects/><Expertise/><ProjectMap/><References/><Closing/></div><Footer home/></>;
}
