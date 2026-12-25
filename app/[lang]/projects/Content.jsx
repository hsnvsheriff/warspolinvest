"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Share2, X } from "lucide-react";
import Footer from "../Footer";
import { useLocale } from "../Locale";

const series = (name, count, ext="png") =>
  Array.from({length:count}, (_,i) => "/"+name+(i+1)+"."+ext);

const collections = [
  ["showroom", ["mezzanine","lounge","desks","stairs","counter","entrance","ceiling","construction","services","framework"].map(name=>"/showroom/"+name+".webp")],
  ["exteriors", ["/home2.png", ...series("exterior",4), ...series("exterior",14,"jpeg").slice(4), "/exteriorvideo.mp4"]],
  ["klaudyn", series("Klaudynwarszaw",6,"jpeg")],
  ["interiors", series("interior",4)],
  ["s7", series("watertank",7)]
];

function Gallery({ group, title, description, lang, t }) {
  const [id, files] = collections[group];
  const [index, setIndex] = useState(0);
  const [status, report] = useState("");
  const modal = useRef(null);
  const touch = useRef(null);
  const move = d => setIndex(i => (i+d+files.length)%files.length);
  const file = files[index];
  const isVideo = file.endsWith(".mp4");
  const media = isVideo
    ? <video src={file} controls playsInline/>
    : <Image src={file} alt={title+" — "+(index+1)} fill priority sizes="(max-width: 800px) 100vw, 75vw"/>;
  const arrows = <>
    <button className="round" aria-label={t("Previous","Wstecz")} onClick={()=>move(-1)}><ArrowLeft/></button>
    <span aria-live="polite">{String(index+1).padStart(2,"0")} / {String(files.length).padStart(2,"0")}</span>
    <button className="round" aria-label={t("Next","Dalej")} onClick={()=>move(1)}><ArrowRight/></button>
  </>;
  const swipe = {
    onTouchStart: e => { touch.current = e.touches[0].clientX; },
    onTouchEnd: e => {
      const dx = e.changedTouches[0].clientX - touch.current;
      if (!isVideo && Math.abs(dx)>60) move(dx<0 ? 1 : -1);
    }
  };
  async function share(){
    const url = location.href.split("#")[0]+"#"+id;
    try {
      if(navigator.share) await navigator.share({title,url});
      else {
        await navigator.clipboard.writeText(url);
        report(t("Link copied","Skopiowano link"));
      }
    } catch(error) {
      if(error.name !== "AbortError") report(url);
    }
  }
  return <article className="folio" data-project={id}>
    <div>
    <div className="folio-image" {...swipe}>
      {media}
      {!isVideo && <button className="round expand" aria-label={t("Enlarge","Powiększ")} onClick={()=>modal.current.showModal()}><Maximize2 size={20}/></button>}
    </div>
    {id==="showroom" && <div className="photo-strip">{files.map((src,i)=>
      <button key={src} aria-label={t("Photo ","Zdjęcie ")+(i+1)} aria-pressed={i===index} onClick={()=>setIndex(i)}>
        <Image fill sizes="10vw" src={src} alt=""/>
      </button>
    )}</div>}
    </div>
    <div className="folio-notes">
      <div className="eyeline">{t("Site archive","Archiwum budowy")} / 0{group+1}</div>
      <h2>{title}</h2><p>{description}</p>
      <div className="folio-controls">{arrows}</div>
      {isVideo && <button className="text-link" onClick={()=>{modal.current.closest("article").querySelector("video")?.pause();modal.current.showModal()}}>{t("Open player","Otwórz odtwarzacz")}</button>}
      <button className="text-link" onClick={share}><Share2 size={17}/>{t("Share this project","Udostępnij projekt")}</button>
      <small role="status">{status}</small>
      <Link className="action" href={`/${lang}/contact?project=${id}`}>{t("Discuss a similar project","Zapytaj o podobny projekt")}<ArrowUpRight/></Link>
    </div>
    <dialog ref={modal} aria-label={title} onClose={e=>e.currentTarget.querySelector("video")?.pause()} onKeyDown={e=>{
      if(e.key==="ArrowLeft")move(-1);
      if(e.key==="ArrowRight")move(1);
    }}>
      <div className="full-media" {...swipe}>{media}</div>
      <div className="folio-controls">{arrows}</div>
      <button className="round expand" aria-label={t("Close","Zamknij")} onClick={()=>modal.current.close()}><X/></button>
    </dialog>
  </article>;
}

export default function Projects(){
  const {lang,t}=useLocale();
  const [group,select]=useState(0);
  useEffect(()=>{
    function readHash(){
      const i=collections.findIndex(([id])=>"#"+id===location.hash);
      select(Math.max(0,i));
    }
    readHash();
    window.addEventListener("hashchange",readHash);
    return ()=>window.removeEventListener("hashchange",readHash);
  },[]);
  const names=[t("Car showroom","Salon samochodowy"),t("Exteriors","Elewacje"),"Klaudyn",t("Interiors","Wnętrza"),"S7 · Kraków"];
  const descriptions=[
    t("From the mezzanine, look across the display floor, then explore the customer lounge and see the ceiling installation in progress.","Z antresoli widać całą salę ekspozycyjną. Zobacz też strefę obsługi klienta i kolejne etapy montażu sufitów."),
    t("From exposed insulation to finished render, follow the detailing around doors, windows and rooflines.","Od odsłoniętej izolacji po gotowy tynk. Zobacz, jak wykańczamy ościeża, drzwi i krawędzie dachu."),
    t("Façade work in progress on a low-rise housing development just outside Warsaw.","Prace elewacyjne na osiedlu domów w podwarszawskim Klaudynie."),
    t("Bathroom and bedroom finishes, with a closer look at lighting, tile joints and fittings.","Wykończenie łazienki i sypialni. Oświetlenie, łączenia płytek i armatura z bliska."),
    t("Water infrastructure along the S7 route near Kraków, from excavation to concrete channels.","Infrastruktura wodna przy trasie S7 w okolicach Krakowa, od wykopów po betonowe kanały.")
  ];
  return <div className="studio">
    <section className="folio-head"><h1>{t("Our work","Realizacje")}<em>.</em></h1>
      <nav className="tabs">{collections.map(([id],i)=><a key={id} href={"#"+id} aria-current={i===group?"true":undefined} onClick={()=>select(i)}>{names[i]}</a>)}</nav>
    </section>
    <Gallery key={group} group={group} title={names[group]} description={descriptions[group]} lang={lang} t={t}/>
    <div className="index-links">{collections.map(([id,files],i)=><a href={"#"+id} key={id} aria-current={i===group?"true":undefined} onClick={()=>{select(i);window.scrollTo({top:0})}}>
      <Image src={files[0]} alt="" fill sizes="30vw"/><span>{names[i]} <ArrowUpRight/></span>
    </a>)}</div>
    <Footer/>
  </div>;
}
