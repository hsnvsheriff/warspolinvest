"use client";
import { layerQuestions } from "./questions.mjs";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useLocale } from "../Locale";
import Footer from "../Footer";

export default function Build(){
  const {t}=useLocale();
  const film=useRef(null);
  const [time,update]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState(false);
  const stages=[
    [0,t("Foundations","Fundamenty"),t("The footings sit below the finished floor. Ask whether the price includes excavation and removing excess soil.","Pod gotową podłogą kryją się fundamenty. Zapytaj, czy wycena obejmuje wykopy i wywóz nadmiaru ziemi.")],
    [1.9,t("Frame","Konstrukcja"),t("Notice the spacing between columns. A wider span for an open living room may change the beams and reinforcement needed.","Zwróć uwagę na rozstaw słupów. Większa rozpiętość w otwartym salonie może wymagać innych belek i zbrojenia.")],
    [4.6,t("Glazing","Przeszklenia"),t("Ask for separate prices for fixed glass and sliding doors. Decide where you actually need access to the garden.","Poproś o oddzielne ceny stałych przeszkleń i drzwi przesuwnych. Wybierz miejsca, w których potrzebujesz wyjścia do ogrodu.")],
    [6.25,t("Timber","Drewno"),t("The timber fins screen the rooms. Compare the cost of shading the whole façade with screening just the private rooms.","Drewniane lamele osłaniają okna. Porównaj koszt osłonięcia całej elewacji z montażem tylko przy sypialniach.")],
    [7.85,t("Landscape","Ogród"),t("The terrace, steps and pool appear last. Ask for each as a separate item so you can decide what to build later.","Taras, schody i zbiornik wodny pojawiają się na końcu. Poproś o osobne ceny, aby zdecydować, co może poczekać.")],
    [10.5,t("Lighting","Oświetlenie"),t("The lights under the eaves need wiring before the soffit goes on. Check whether the quote also covers fixtures and controls.","Oświetlenie pod okapem wymaga przewodów przed montażem podbitki. Sprawdź, czy cena obejmuje także oprawy i sterowanie.")]
  ];
  const active=stages.findLastIndex(([start])=>time>=start);
  function seek(value){
    const v=film.current;
    v.pause();
    v.currentTime=value;
    update(value);
  }
  function showStage(index){
    seek((stages[index+1]?.[0] ?? 12)-.08);
  }
  async function toggle(){
    const v=film.current;
    if(!v.paused) return v.pause();
    if(v.error){setError(false);v.load()}
    if(v.ended || v.currentTime>=11.98)v.currentTime=0;
    try{await v.play()}catch(e){if(e.name!=="AbortError")setError(true)}
  }
  return <div className="studio cinema">
    <section className="theatre">
      <div className="screen">
        <video ref={film} poster="/build/villa.webp" muted playsInline preload="auto"
          aria-label={t("Assembly of a two-storey villa","Budowa dwukondygnacyjnej willi")}
          onCanPlay={e=>{if(!e.currentTarget.dataset.ready){
            e.currentTarget.dataset.ready="true";
            const stage=new URLSearchParams(location.search).get("stage");
            const index=["foundations","frame","glazing"].indexOf(stage);
            if(index>=0)return showStage(index);
            if(!matchMedia("(prefers-reduced-motion: reduce)").matches && !e.currentTarget.currentTime)e.currentTarget.play().catch(()=>{});
          }}}
          onClick={toggle} onTimeUpdate={e=>update(e.currentTarget.currentTime)}
          onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}>
          <source media="(max-width:760px)" src="/build/villa-phone.mp4" type="video/mp4"/>
          <source src="/build/villa.mp4" type="video/mp4" onError={()=>setError(true)}/>
        </video>
        <div className="transport">
          <button className="round" onClick={toggle} aria-label={playing?t("Pause","Pauza"):t("Play","Odtwórz")}>
            {playing?<Pause/>:time>=11.98?<RotateCcw/>:<Play/>}</button>
          <input type="range" min="0" max="12" step=".01" value={time} aria-label={t("Construction timeline","Przebieg budowy")} onChange={e=>seek(Number(e.target.value))}/>
          <span>00:{String(Math.floor(time)).padStart(2,"0")} / 00:12</span>
        </div>
        {error&&<a href="/build/villa.mp4">{t("Open film","Otwórz film")}</a>}
      </div>
      <aside>
        <div className="eyeline">{t("What affects cost?","Co wpływa na koszt?")} / Villa 01</div>
        <h1 key={active}>{stages[active][1]}<em>.</em></h1>
        <p>{stages[active][2]}</p>
        <div className="chapters">{stages.map(([,title],i)=><button key={title} aria-current={active===i?"step":undefined}
          onClick={()=>showStage(i)}>
          <small>0{i+1}</small>{title}<span>↗</span></button>)}</div>
        <Link className="text-link" href="#layers">{t("Explore the floors","Zobacz kondygnacje")}<ArrowUpRight/></Link>
      </aside>
    </section>
    <Cutaway/>
    <Footer/>
  </div>;
}

function Cutaway(){
  const {lang,t}=useLocale();
  const questions=layerQuestions(t);
  const track=useRef(null);
  const [distance,expand]=useState(0);
  const [focus,highlight]=useState(null);
  const names=[
    t("Site & terrace","Teren i taras"),
    t("Ground floor","Parter"),
    t("Upper floor","Piętro"),
    t("Roof & solar panels","Dach i fotowoltaika")
  ];
  useEffect(()=>{
    const node=track.current;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    function update(){
      const travel=node.offsetHeight-node.firstElementChild.offsetHeight;
      if(reduce.matches||travel<=0)return;
      const progress=-node.getBoundingClientRect().top/travel;
      expand(Math.round(100*Math.max(0,Math.min(1,progress*1.35))));
    }
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return ()=>{
      window.removeEventListener("scroll",update);
      window.removeEventListener("resize",update);
    };
  },[]);
  return <section id="layers" className="cutaway" ref={track}>
    <div>
      <div className="stack" style={{"--amount":distance/100}}>
        {names.map((part,i)=><div key={part} style={{"--offset":(1.5-i)*21+"%"}} data-dim={focus!==null&&focus!==i}>
          <Image unoptimized fill sizes="(max-width:760px) 100vw, 46vw" src={`/build/layer-${i}.webp`} alt={part}/>
        </div>)}
      </div>
      <div className="dissect">
        <div className="eyeline">{t("Interactive model","Model interaktywny")} / 02</div>
        <h2>{t("Before you ask for a quote","Przed wyceną")}<em>.</em></h2>
        <p aria-live="polite">{focus===null?t("Select a layer to see a question you can send with your plans.","Wybierz warstwę, aby zobaczyć pytanie, które możesz wysłać razem z projektem."):questions[focus][1]}</p>
        <input aria-label={t("Separate floors","Rozsuń kondygnacje")} type="range" min="0" max="100" value={distance} onChange={e=>expand(Number(e.target.value))}/>
        <div className="layer-list">{names.map((name,i)=><button key={name} aria-pressed={focus===i} onClick={()=>{
          highlight(focus===i?null:i);
          if(focus!==i)expand(100);
        }}><small>0{i+1}</small>{name}</button>)}</div>
        <Link className="text-link layer-ask" href={focus===null?`/${lang}/costestimator`:`/${lang}/contact?project=home&layer=${questions[focus][0]}`}>
          {focus===null?t("Estimate room finishes","Wyceń wykończenie pokoju"):t("Ask this question","Zadaj to pytanie")} <ArrowUpRight size={17}/>
        </Link>
      </div>
    </div>
  </section>;
}
