"use client";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";

export function useLocale() {
  const { lang } = useParams();
  return { lang, t: (en, pl) => lang === "pl" ? pl : en };
}

export function LanguageSwitch() {
  const { lang, t } = useLocale();
  const path = usePathname();
  function switchTo(event, code) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.cookie = `wpi-lang=${code}; Max-Age=31536000; Path=/; SameSite=Lax`;
    if (code !== lang) window.location.assign(event.currentTarget.pathname + location.search + location.hash);
  }
  return <div className="languages" role="group" aria-label={t("Language","Język")}>
    {["pl","en"].map(code => <a key={code} href={path.replace(/^\/(pl|en)(?=\/|$)/, "/"+code)}
      onClick={event => switchTo(event, code)} lang={code} hrefLang={code}
      aria-label={code === "pl" ? "Polski" : "English"}
      aria-current={code === lang ? "true" : undefined}>{code.toUpperCase()}</a>)}
  </div>;
}

export function Brand() {
  const { lang } = useLocale();
  return <Link href={"/"+lang} className="wpi-brand" aria-label="WarsPolInvest">
    <svg className="wpi-emblem" viewBox="0 0 35 38" aria-hidden="true" fill="currentColor">
      <path d="M0 0H25V5H5V33H15V14H20V33H30V0H35V38H0Z"/>
    </svg>
    <span className="wpi-word">Warspol<span>Invest</span></span>
  </Link>;
}
