"use client";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import { Brand, useLocale } from "./Locale";

export const email = "info@warspolinvest.pl";
export const office = "ul. Świeradowska 47, 02-662 Warszawa";
export const officeMap = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(office);
export function draft(subject, body) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function Footer({home=false}){
  const {lang,t}=useLocale();
  const company=[
    ["about",t("About us","O firmie")],
    ["projects",t("Our projects","Realizacje")],
    ["build",t("Build in 3D","Budowa 3D")],
    ["costestimator",t("Cost estimator","Kalkulator kosztów")],
    ["contact",t("Contact","Kontakt")]
  ];
  const services=[
    ["klaudyn",t("Residential construction","Budownictwo mieszkaniowe")],
    ["exteriors",t("Façade work","Prace elewacyjne")],
    ["interiors",t("Interior finishing","Wykończenie wnętrz")],
    ["showroom",t("Commercial interiors","Wnętrza komercyjne")],
    ["s7",t("Water infrastructure","Infrastruktura wodna")]
  ];
  return <footer className="company-footer">
    <div className="footer-mast">
      <Brand/>
      <span><MapPin size={16} aria-hidden="true"/>{t("Warsaw, Poland","Warszawa, Polska")}</span>
      <a className="footer-up" href={home?"#home":"#start"} aria-label={t("Back to top","Na górę")}><ArrowUp size={19}/></a>
    </div>
    <div className="footer-columns">
      <div className="footer-contact">
        <h2>{t("Contact the team","Kontakt z zespołem")}</h2>
        <address>
          <a href="tel:+48888656680">+48 888 656 680</a>
          <a href={"mailto:"+email}>{email} <ArrowUpRight size={18} aria-hidden="true"/></a>
          <a href={officeMap} target="_blank" rel="noopener noreferrer">{office} <ArrowUpRight size={18} aria-hidden="true"/></a>
        </address>
      </div>
      <nav aria-label={t("Company","Firma")}>
        <h2>{t("Company","Firma")}</h2>
        {company.map(([slug,label])=><Link key={slug} href={`/${lang}/${slug}`}>{label}</Link>)}
      </nav>
      <nav aria-label={t("Services","Usługi")}>
        <h2>{t("Services","Usługi")}</h2>
        {services.map(([slug,label])=><Link key={slug} href={`/${lang}/projects#${slug}`}>{label}</Link>)}
      </nav>
    </div>
    <div className="footer-base">
      <span>© {new Date().getFullYear()} WarsPolInvest. {t("All rights reserved.","Wszelkie prawa zastrzeżone.")}</span>
      <div>
        <a href="https://www.instagram.com/warspolinvest.pl">Instagram <ArrowUpRight size={13} aria-hidden="true"/></a>
        <a href="https://www.facebook.com/profile.php?id=61583090218841">Facebook <ArrowUpRight size={13} aria-hidden="true"/></a>
        <a href="https://www.tiktok.com/@warspolinvest.pl">TikTok <ArrowUpRight size={13} aria-hidden="true"/></a>
      </div>

    </div>
  </footer>;
}
