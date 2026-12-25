"use client";
import { useState, useEffect } from "react";
import { layerQuestions } from "../build/questions.mjs";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Copy } from "lucide-react";
import {useLocale} from "../Locale";
import Footer, {draft,email,office,officeMap} from "../Footer";

export default function Contact(){
  const {lang,t}=useLocale();
  const topics={
    home:t("Private home","Dom jednorodzinny"),
    housing:t("Apartment building","Budynek wielorodzinny"),
    exteriors:t("Façade","Elewacja"),
    interiors:t("Interior work","Wykończenie wnętrz"),
    s7:t("Infrastructure","Infrastruktura"),
    other:t("Other project","Inny projekt")
  };
  const [topic,choose]=useState("home");
  const [place,setPlace]=useState("");
  const [details,setDetails]=useState("");
  const [message,setMessage]=useState("");
  const [copied,setCopied]=useState(false);
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    const city={poznan:"Poznań",lodz:"Łódź"}[params.get("city")];
    if(city)setPlace(city);
    const id=params.get("project");
    const question=layerQuestions((en,pl)=>lang==="pl"?pl:en).find(([key])=>key===params.get("layer"));
    if(question)setDetails(question[1]);
    if(params.has("estimate")){
      choose("interiors");
      try{setDetails(sessionStorage.getItem("warspol-quote")||"")}catch{}
    }
    if(id==="showroom")choose("interiors");
    else if(id==="klaudyn")choose("housing");
    else if(["home","housing","exteriors","interiors","s7","other"].includes(id))choose(id);
  },[lang]);
  function submit(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const body=[topics[topic],data.get("place"),data.get("details"),data.get("name"),data.get("contact")].filter(Boolean).join("\n\n");
    setMessage(body);
    setCopied(false);
    window.location.href=draft(t("Project inquiry","Zapytanie o inwestycję")+" — "+topics[topic],body);
  }
  return <div className="studio">
    <section className="inquiry">
      <aside>
        <Image src="/landing/portal.webp" priority fill sizes="(max-width:760px) 100vw, 45vw" alt=""/>
        <div><div className="eyeline">{t("Warsaw, Poland","Warszawa, Polska")}</div>
          <h1>{t("Let’s talk","Porozmawiajmy")}<em>.</em></h1>
          <a href="tel:+48888656680">+48 888 656 680 <ArrowUpRight/></a>
          <a href={"mailto:"+email}>{email} <ArrowUpRight/></a>
          <a href={officeMap} target="_blank" rel="noopener noreferrer">{office} <ArrowUpRight/></a>
        </div>
      </aside>
      <form onSubmit={submit} onChange={()=>setMessage("")}>
        <div className="eyeline">{t("Project inquiry","Zapytanie o inwestycję")}</div>
        <h2>{t("What are you planning?","Co planujesz?")}</h2>
        <label>{t("Project type","Rodzaj inwestycji")}
          <select value={topic} onChange={e=>choose(e.target.value)}>
            {Object.entries(topics).map(([id,title])=><option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <div className="pair">
          <label>{t("Your name","Imię i nazwisko")}<input name="name" autoComplete="name" required maxLength={70}/></label>
          <label>{t("Phone or email","Telefon lub e-mail")}<input name="contact" required maxLength={100}/></label>
        </div>
        <label>{t("Location","Miejscowość")}<input name="place" value={place} onChange={e=>setPlace(e.target.value)} autoComplete="address-level2" required maxLength={100}/></label>
        <label>{t("Project details","Szczegóły projektu")}<textarea rows={3} value={details} onChange={e=>setDetails(e.target.value)} name="details" maxLength={6000} placeholder={t("Scope, floor area, preferred start date…","Zakres prac, metraż, planowany termin…")}/></label>
        <button className="action" type="submit">{t("Open email draft","Otwórz szkic e-maila")}<ArrowUpRight/></button>
        <p>{t("Review and send the message in your email app.","Sprawdź wiadomość i wyślij ją w swojej poczcie.")}</p>
        {message&&<div className="draft-box">
          <p>{t("No email app? Send this text to ","Brak aplikacji pocztowej? Wyślij poniższą treść na adres ")}{email}</p>
          <textarea readOnly aria-label={t("Draft","Szkic")} value={message} onFocus={e=>e.target.select()}/>
          <button type="button" className="text-link" onClick={async e=>{
            const text=e.currentTarget.previousElementSibling;
            try{await navigator.clipboard.writeText(message);setCopied(true)}catch{text.select()}
          }}><Copy size={16}/>{copied?t("Copied","Skopiowano"):t("Copy draft","Kopiuj szkic")}</button>
        </div>}
        <Link className="text-link" href={`/${lang}/costestimator`}>{t("Estimate room costs first","Najpierw oblicz koszt pomieszczenia")} <ArrowUpRight size={16}/></Link>
      </form>
    </section>
    <Footer/>
  </div>;
}
