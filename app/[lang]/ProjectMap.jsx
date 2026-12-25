"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin, RotateCcw } from "lucide-react";
import { useLocale } from "./Locale";
import "./project-map.css";

import Relief from "./Relief";
import {sites} from "./atlasGeometry.mjs";
export default function ProjectMap(){
  const {lang,t}=useLocale();
  const [selected,select]=useState(1);
  const [intro,setIntro]=useState(0);
  const [replay,restart]=useState(0);
  // A city with "places" lists all its addresses and plays their pictures as a slideshow.
  const [spot,show]=useState(0);
  const [auto,play]=useState(true);
  const map=useRef(null);
  const cities=[
    {
      name:"Kraków",region:t("Lesser Poland","Małopolska"),
      // The exact site address is not known, so this place has no map link.
      places:[
        {
          photo:"/locations/krakow-water-tank.jpg",name:t("Water tank","Zbiornik wodny"),street:t("S7 near Kraków","S7 pod Krakowem"),
          note:t("Water infrastructure","Infrastruktura wodna")
        }
      ],
      copy:t("Water infrastructure works along the S7, from excavation to finished concrete channels.","Infrastruktura wodna przy trasie S7, od wykopów po gotowe kanały betonowe."),
      links:[["/projects#s7",t("See the S7 gallery","Zobacz galerię S7")]]
    },
    {
      name:t("Warsaw","Warszawa"),region:t("Mazovia","Mazowsze"),
      places:[
        {
          photo:"/locations/warsaw-ghetto-museum.jpg",name:t("Warsaw Ghetto Museum","Muzeum Getta Warszawskiego"),street:"ul. Sienna 60",address:"ul. Sienna 60 / Śliska 51, Warszawa",
          note:t("Under construction · visualisation","W budowie · wizualizacja")
        },
        {
          photo:"/locations/warsaw-toyota-aleje.jpg",name:"Toyota Aleje",street:"Jerozolimskie 235",address:"Aleje Jerozolimskie 235, 02-495 Warszawa",
          note:t("Toyota showroom and service","Salon i serwis Toyoty")
        },
        {
          photo:"/locations/warsaw-metropolitan.jpg",name:"Metropolitan",street:"pl. Piłsudskiego 1–3",address:"pl. Piłsudskiego 1–3, 00-078 Warszawa",
          note:t("Office building","Biurowiec")
        }
      ],
      copy:t("Our team also renovated the TAMLI restaurant and PGE offices, and worked on façades in nearby Klaudyn.","Wyremontowaliśmy też restaurację TAMLI i biura PGE, a w pobliskim Klaudynie pracowaliśmy przy elewacjach."),
      links:[["#references",t("Read the letters","Zobacz referencje")],["/projects#klaudyn",t("See Klaudyn","Zobacz Klaudyn")]]
    },
    {
      name:"Poznań",region:t("Greater Poland","Wielkopolska"),
      copy:t("Our work also extends to Poznań. Tell us where your site is and what you have planned for it.","Realizowaliśmy też prace w Poznaniu. Podaj lokalizację swojej inwestycji i opisz, co planujesz."),
      links:[["/contact?project=other&city=poznan",t("Discuss a project in Poznań","Zapytaj o prace w Poznaniu")]]
    },
    {
      name:"Łódź",region:t("Łódź Voivodeship","Łódzkie"),
      places:[
        {
          photo:"/locations/lodz-courts.png",name:t("District Courts","Sądy Rejonowe"),street:"pl. Hallera 1F",address:"Plac Gen. Józefa Hallera 1F, Łódź",
          note:t("Under construction · visualisation","W budowie · wizualizacja")
        },
        {
          photo:"/locations/lodz-ckd.png",name:t("CKD Hospital","Szpital CKD"),street:"ul. Pomorska 251",address:"ul. Pomorska 251, 92-213 Łódź",
          note:t("Medical University of Łódź","Uniwersytet Medyczny w Łodzi")
        }
      ],
      links:[["/contact?project=other&city=lodz",t("Discuss a project in Łódź","Zapytaj o prace w Łodzi")]]
    }
  ];
  const city=cities[selected];
  const place=city.places?.[spot];
  const count=city.places?.length||0;
  const choose=i=>{select(i);show(0);play(true);restart(r=>r+1)};
  // Clicking the open city again moves on to its next place.
  const press=i=>i===selected&&count?show((spot+1)%count):choose(i);
  useEffect(()=>{
    if(!auto||count<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const timer=setInterval(()=>{
      const box=map.current.getBoundingClientRect();
      const seen=box.bottom>0&&box.top<innerHeight&&!document.hidden;
      // Touch screens keep :hover after a tap, so only a real mouse pauses the slideshow.
      const held=matchMedia("(hover: hover)").matches&&map.current.querySelector(".place-card:hover");
      if(seen&&!held)show(n=>(n+1)%count);
    },2000);
    return ()=>clearInterval(timer);
  },[auto,count,spot]);
  const label=t("Project locations","Mapa realizacji");
  return <section className="atlas" id="locations" aria-label={label}>
    <div className="atlas-title">
      <div className="caption">{label}</div>
      <h2>{t("Over 50 projects","Ponad 50 realizacji")}<br/><span>{t("across Poland","w całej Polsce")}</span></h2>
    </div>
    <div className="atlas-map" ref={map} role="group" aria-label={t("Select a city on the map","Wybierz miasto na mapie")}>
      <Relief key={intro} selected={selected} replay={replay}/>
      {cities.map(({name,places},i)=><button key={name} type="button" className="site-pin"
        style={{left:sites[i][0]/6+"%",top:sites[i][1]/5.4+"%"}} aria-pressed={selected===i} onClick={()=>press(i)}>
        <i/><span>{name}</span>
        {place&&selected===i&&<span className="place-card">
          <span>{places.map(({photo},k)=><Image key={photo} src={photo} alt="" fill sizes="240px" unoptimized style={{transform:`translateX(${(k-spot)*100}%)`}}/>)}{places.length>1&&<em>{places.map(({photo},k)=><i key={photo} data-on={k===spot}/>)}</em>}</span>
          <b>{place.name}</b><small>{place.street}</small>
        </span>}
      </button>)}
      <button className="map-replay" onClick={()=>{select(1);show(0);play(true);restart(0);setIntro(n=>n+1)}}><RotateCcw size={15}/>{t("Replay","Powtórz")}</button>
    </div>
    <div className="atlas-index">
      <div className="atlas-choices">{cities.map(({name},i)=><button key={name} type="button" aria-pressed={selected===i} onClick={()=>choose(i)}>{name}</button>)}</div>
      <div aria-live={count?"off":"polite"} aria-atomic="true">
        <div className="atlas-entry" key={city.name+replay}>
          <small>0{selected+1} / {city.region}</small>
          <h3>{city.name}</h3>
          {place?<ul className="atlas-places">{city.places.map(({name,address,street,note},k)=><li key={name} data-on={k===spot}>
            <div><button type="button" aria-pressed={k===spot} onClick={()=>{show(k);play(false)}}>{name}</button><span>{note}</span></div>
            {address?<a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address)} target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden="true"/>{address}</a>:<p><MapPin size={16} aria-hidden="true"/>{street}</p>}
          </li>)}</ul>:null}
          {city.copy&&<p>{city.copy}</p>}
          <div className="atlas-links">{city.links.map(([href,title])=><Link key={href} href={href.startsWith("#")?href:"/"+lang+href}>{title}<ArrowUpRight size={17}/></Link>)}</div>
        </div>
      </div>
    </div>
  </section>;
}
