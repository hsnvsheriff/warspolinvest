// Service rates in PLN per square metre.
export const rates={wall:[110,130],lining:[85,115],ceiling:[110,130],attic:[135,175],modular:[45,65],skim:[30,40],paint:[15,30]};
export const isCeiling=kind=>kind==="ceiling"||kind==="modular";
export const isFinish=kind=>kind==="skim"||kind==="paint";
export const hasOpenings=kind=>kind==="wall"||kind==="lining"||isFinish(kind);
export const shapes={rect:["5","4","2.7"],loft:["7","5","2.8","2","2"]};
export function item(kind="wall",mode="area"){
 return {kind,mode,name:"",area:"",secondSlope:"",dimensions:["",""],deduction:"",shape:"rect",room:[...shapes.rect]};
}
export function validItem(x){
 const list=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>typeof v==="string");
 return x&&Object.hasOwn(rates,x.kind)&&["area","dimensions","room"].includes(x.mode)&&
  (x.kind!=="attic"||x.mode!=="room"&&typeof x.secondSlope==="string")&&Object.hasOwn(shapes,x.shape)&&list(x.dimensions,2)&&list(x.room,shapes[x.shape].length)&&
  [x.name,x.area,x.deduction].every(v=>typeof v==="string");
}
function number(input,max=1000000){
 const raw=input.trim().replace(",",".");
 if(!/^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/.test(raw))return NaN;
 const n=Number(raw);
 return n<=max?n:NaN;
}
export function measure(row){
 let area;
 if(row.mode==="area")area=number(row.area);
 else if(row.mode==="dimensions"){
   const [w,h]=row.dimensions.map(x=>number(x,1000));
   const second=row.kind==="attic"&&row.secondSlope?.trim()?number(row.secondSlope,1000):0;
   if(!(h>0)||!(second>=0))return {error:"size"};
   area=w*(h+second);
 }else{
   if(row.kind==="attic")return {error:"size"};
   const [w,l,h,x=0,y=0]=row.room.map(v=>number(v,1000));
   if(!(w>0&&l>0)||!isCeiling(row.kind)&&!(h>0))return {error:"size"};
   if(row.shape==="loft"&&!(x>0&&y>0&&x<w&&y<l))return {error:"corner"};
   const sides=2*(w+l)*h,top=w*l-x*y;
   // Skim coating or painting a whole room covers the walls and the ceiling.
   area=isFinish(row.kind)?sides+top:isCeiling(row.kind)?top:sides;
 }
 if(!(area>0&&area<=1000000))return {error:"size"};
 if(hasOpenings(row.kind)&&row.deduction.trim()){
   const openings=number(row.deduction);
   if(!(openings>=0&&openings<area))return {error:"opening"};
   area-=openings;
 }
 area=Math.round(area*1000)/1000;
 if(!area)return {error:"size"};
 const rate=rates[row.kind];
 return {area,range:rate.map(price=>Math.round(area*price*100)/100)};
}
export function estimate(rows){
 const parts=rows.map(measure);
 const valid=parts.every(p=>!p.error);
 const range=valid?[0,1].map(i=>parts.reduce((sum,p)=>sum+Math.round(p.range[i]*100),0)/100):null;
 return {parts,range,valid};
}
