"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "../Locale";
import Footer from "../Footer";

export default function About(){
  const {lang,t}=useLocale();
  const history=[
    [t("Warsaw","Warszawa"),t("Our first team of engineers worked on local construction projects across Mazovia.","Nasz pierwszy zespół inżynierów realizował lokalne inwestycje na Mazowszu.")],
    [t("Infrastructure","Infrastruktura"),t("Water engineering and façade work took us to southern Poland, including the S7 route near Kraków.","Projekty wodne i elewacyjne zaprowadziły nas na południe Polski, między innymi w okolice trasy S7 pod Krakowem.")],
    [t("Homes & interiors","Domy i wnętrza"),t("We expanded into commercial buildings, residential façades and interior renovations.","Rozszerzyliśmy zakres prac o obiekty komercyjne, elewacje domów i remonty wnętrz.")],
    [t("Across Europe","W Europie"),t("Warsaw remains our base. We coordinate work with partners in Berlin, Amsterdam and Brussels.","Naszą siedzibą pozostaje Warszawa. Koordynujemy prace z partnerami w Berlinie, Amsterdamie i Brukseli.")]
  ];
  return <div className="studio">
    <section className="story-hero">
      <Image priority src="/landing/studio.webp" alt={t("Architectural model at sunset","Makieta architektoniczna o zachodzie słońca")} fill sizes="100vw"/>
      <div><div className="eyeline">WarsPolInvest / {t("About us","O nas")}</div>
      <h1>{t("Behind every","Za każdym")}<br/>{t("detail","detalem")}<em>.</em></h1></div>
    </section>
    <section className="history">
      <div className="portrait"><div className="relative h-full"><Image src="/team1.png" fill sizes="(max-width:760px) 100vw, 45vw" alt={t("The team on site","Zespół na budowie")}/></div></div>
      <div><div className="eyeline">{t("Our story","Historia firmy")}</div>
      <h2>{t("The people who build it.","Ludzie, którzy budują.")}</h2>
      {history.map(([place,copy],i)=><article key={place}><small>0{i+1}</small><div><h3>{place}</h3><p>{copy}</p></div></article>)}
      <Link className="action" href={`/${lang}/contact`}>{t("Talk to our team","Porozmawiaj z nami")}<ArrowUpRight/></Link></div>
    </section>
    <Footer/>
  </div>;
}
