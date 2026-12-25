"use client";
import {useState} from "react";
import Image from "next/image";
import {ArrowUpRight} from "lucide-react";
import {useLocale} from "./Locale";
import "./references.css";

// Every fact below comes from the signed letters in public/references.
const getReferences = t => [
  {
    client:"AZZA", file:"azza.jpg",
    quote:t("Warspol Invest Sp. z o.o. demonstrated high-quality workmanship and good organisation.","Firma Warspol Invest Sp. z o.o. wykazała się wysoką jakością wykonania oraz dobrą organizacją pracy."),
    facts:[
      [t("Project","Projekt"),t("TAMLI restaurant, Warsaw","Restauracja TAMLI, Warszawa")],
      [t("Scope","Zakres prac"),t("Plasterboard ceiling, decorative plaster, LED lighting, painting","Sufit G-K, tynki dekoracyjne, oświetlenie LED, malowanie")],
      [t("Completed","Termin"),"20.01 – 15.02.2026"]
    ]
  },
  {
    client:"Mad-Tech", file:"mad-tech.pdf",
    quote:t("We are pleased to recommend Warspol Invest Sp. z o.o. as a dependable and trustworthy partner.","Pragniemy wyrazić pozytywną opinię o współpracy z firmą Warspol Invest sp. z o.o. i polecić jako solidnego i rzetelnego partnera."),
    facts:[
      [t("Project","Projekt"),t("PGE offices, Warsaw","Biura PGE, Warszawa")],
      [t("Scope","Zakres prac"),t("Drywall partitions, suspended ceiling, self-levelling floor, painting","Ściany G-K, sufit podwieszany, posadzka samopoziomująca, malowanie")],
      [t("Completed","Czas realizacji"),t("In 60 days","60 dni")]
    ]
  }
];

export default function References(){
  const {t}=useLocale();
  const references=getReferences(t);
  const [selected,select]=useState(0);
  const href=file=>"/references/"+file;
  return <section id="references" className="testimony">
    <div className="testimony-head">
      <div>
        <div className="caption">{t("Warsaw · 02.03.2026","Warszawa · 02.03.2026")}</div>
        <h2>{t("Client references","Referencje")}</h2>
      </div>
      <div className="testimony-tabs">{references.map(({client},i)=><button key={client} type="button" aria-pressed={i===selected} onClick={()=>select(i)}>{client}</button>)}</div>
    </div>
    <div className="testimony-words" aria-live="polite">
      {/* All quotes share one grid cell, so switching clients never moves the page. */}
      {references.map(({client,quote,facts,file},i)=><figure key={client} data-on={i===selected} inert={i!==selected}>
        <svg className="quote-mark" viewBox="0 0 60 44" aria-hidden="true"><path d="M0 44V25C0 10 8 2 24 0v9c-8 2-11 6-11 13h11v22zM34 44V25C34 10 42 2 58 0v9c-8 2-11 6-11 13h11v22z"/></svg>
        <blockquote>{quote}</blockquote>
        <figcaption><dl>{facts.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></figcaption>
        <a className="testimony-link" href={href(file)} target="_blank" rel="noopener noreferrer">{t("Open original letter (Polish)","Otwórz list referencyjny")} <ArrowUpRight size={18}/></a>
      </figure>)}
    </div>
    <div className="letters">
      {references.map(({client,file},i)=><a key={client} href={href(file)} target="_blank" rel="noopener noreferrer"
        data-on={i===selected} tabIndex={i===selected?undefined:-1} aria-hidden={i!==selected}
        onClick={e=>{if(i!==selected){e.preventDefault();select(i)}}}>
        <Image src={href(file).replace(".pdf",".jpg")} alt={client+t(" reference letter"," – list referencyjny")} fill sizes="(max-width:850px) 70vw, 32vw"/>
      </a>)}
    </div>
  </section>;
}
