"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Brand, LanguageSwitch, useLocale } from "./Locale";

export default function Topbar() {
  const { lang, t } = useLocale();
  const pathname = usePathname();
  const [menu,setMenu] = useState(null);
  const toggle = useRef(null);
  const expertise = useRef(null);
  const bar = useRef(null);
  const open = menu==="mobile";
  const expanded = menu==="expertise";
  // The bar hides on the way down and returns on the way up.
  // It has no background, so each part takes white or dark text from what is behind it.
  useLayoutEffect(()=>{
    let frame=0,last=Math.max(0,window.scrollY);
    const behind=(x,y)=>{
      let el=document.elementsFromPoint(x,y).find(e=>!bar.current.contains(e)&&!e.closest("button"));
      for(;el;el=el.parentElement){
        const [r,g,b,a=1]=getComputedStyle(el).backgroundColor.match(/[\d.]+/g).map(Number);
        if(a>.5)return r*.3+g*.59+b*.11<140?"light":"dark";
      }
      return "dark";
    };
    const paint=()=>{
      frame=0;
      if(!bar.current)return;
      const y=Math.min(Math.max(0,window.scrollY),document.documentElement.scrollHeight-innerHeight);
      if(y<80)bar.current.toggleAttribute("data-hidden",false);
      else if(Math.abs(y-last)>5)bar.current.toggleAttribute("data-hidden",y>last&&!bar.current.querySelector("[aria-expanded=true]"));
      if(y<80||Math.abs(y-last)>5)last=y;
      bar.current.toggleAttribute("data-scrolled",y>8);
      for(const part of bar.current.querySelectorAll(":scope>:not(nav),nav>*")){
        const box=part.getBoundingClientRect();
        if(box.width&&box.top<bar.current.offsetHeight)part.dataset.tone=behind(box.left+box.width/2,bar.current.offsetHeight/2);
      }
    };
    const queue=()=>{frame||=requestAnimationFrame(paint)};
    paint();
    const resized=new ResizeObserver(queue);
    resized.observe(document.body);
    window.addEventListener("scroll",queue,{passive:true});
    return ()=>{cancelAnimationFrame(frame);resized.disconnect();window.removeEventListener("scroll",queue)};
  },[pathname]);
  useEffect(()=>{
    if(!menu)return;
    const close = ()=>setMenu(null);
    const dismiss = e => {
      const area = expanded ? expertise.current?.parentElement : bar.current;
      if(!area?.contains(e.target))close();
    };
    const breakpoint=matchMedia("(max-width:1000px)");
    breakpoint.addEventListener("change",close);
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("focusin",dismiss);
    window.addEventListener("popstate",close);
    return ()=>{
      breakpoint.removeEventListener("change",close);
      document.removeEventListener("pointerdown",dismiss);
      document.removeEventListener("focusin",dismiss);
      window.removeEventListener("popstate",close);
    };
  },[menu,expanded]);
  function item(slug,label){
    const href="/"+lang+slug;
    return <Link href={href} aria-current={pathname===href?"page":undefined}>{label}</Link>;
  }
  return <header ref={bar} className="wpi-bar" data-tone={pathname.endsWith("/projects")?"dark":"light"} data-open={open||undefined}
    onKeyDown={e=>{if(menu&&e.key==="Escape"){setMenu(null);(expanded?expertise:toggle).current?.focus()}}}
    onClick={e=>{if(e.target.closest("a"))setMenu(null)}}>
    <Brand/>
    <button className="nav-toggle" ref={toggle} aria-label={open?t("Close menu","Zamknij menu"):t("Open menu","Otwórz menu")}
      aria-controls="primary-nav" aria-expanded={open} onClick={()=>setMenu(open?null:"mobile")}><span/><span/></button>
    <nav id="primary-nav" aria-label={t("Main navigation","Menu główne")} className={open?"expanded":""}>
      {item("/projects",t("Projects","Realizacje"))}
      <div className="expertise-nav">
        <button ref={expertise} onClick={()=>setMenu(expanded?null:"expertise")} aria-expanded={expanded} aria-controls="expertise-links">
          {t("Expertise","Usługi")} <ChevronDown size={14} aria-hidden="true"/>
        </button>
        <div id="expertise-links">
          {item("#expertise",t("Scope of work","Zakres prac"))}
          {item("/build",t("Build in 3D","Budowa 3D"))}
          {item("#locations",t("Project map","Mapa realizacji"))}
          {item("#references",t("References","Referencje"))}
        </div>
      </div>
      {item("/about",t("About us","O firmie"))}
      {item("/contact",t("Contact","Kontakt"))}
    </nav>
    <div className="bar-tools">
      <LanguageSwitch/>
      <Link className="estimate-link" href={`/${lang}/costestimator`} aria-current={pathname.endsWith("/costestimator")?"page":undefined}>
        {t("Estimate costs","Kalkulator")}<ArrowUpRight size={17} aria-hidden="true"/>
      </Link>
    </div>
  </header>;
}
