import {readFileSync,existsSync} from "node:fs";
import assert from "node:assert/strict";
import {measure, estimate, item, validItem, shapes} from "../app/[lang]/costestimator/pricing.mjs";
import {chooseLanguage} from "../app/language.mjs";

const attic={...item("attic"),area:"100"};
assert.deepEqual(measure(attic).range,[13500,17500]);
assert(validItem(attic));
assert(!validItem({...attic,mode:"room"}));
const slope={...attic,mode:"dimensions",dimensions:["10","3,5"]};
assert.deepEqual(measure(slope),{area:35,range:[4725,6125]});
assert.deepEqual(measure({...slope,secondSlope:"2.5"}),{area:60,range:[8100,10500]});
assert.equal(measure({...slope,secondSlope:"-1"}).error,"size");
assert.equal(measure({...slope,dimensions:["10","0"],secondSlope:"3"}).error,"size");
const wall={...item(),area:"100"};
const lining={...item("lining"),area:"100"};
assert.deepEqual(measure(lining).range,[8500,11500]);
assert.deepEqual(estimate([wall,lining,attic]).range,[33000,42000]);
assert.deepEqual(estimate([wall,lining]).range,[19500,24500]);
assert.deepEqual(measure({...lining,mode:"dimensions",dimensions:["4","3"],deduction:"2"}).range,[850,1150]);
assert.equal(measure(item("lining","room")).area,48.6);
assert(validItem(wall));
assert(!validItem({...wall,room:[]}));
assert.deepEqual(measure(wall).range,[11000,13000]);
const panel={...item("wall","dimensions"),dimensions:["4,5","2.8"],deduction:"1,2"};
assert.deepEqual(measure(panel),{area:11.4,range:[1254,1482]});
assert.deepEqual(estimate([wall,panel]).range,[12254,14482]);
for(const area of ["","-2","0","1e4","3.4,6","Infinity","1000001"])
 assert.equal(measure({...wall,area}).error,"size");
assert.equal(measure({...wall,deduction:"100"}).error,"opening");
assert.equal(measure({...panel,dimensions:["4",""]}).error,"size");
const room=item("wall","room");
assert.equal(measure(room).area,48.6);
const loft={...room,shape:"loft",room:shapes.loft,kind:"ceiling"};
assert.deepEqual(measure(loft),{area:31,range:[3410,4030]});
assert.equal(measure({...loft,kind:"wall"}).area,67.2);
assert.equal(measure({...loft,room:["7","5","3","7","2"]}).error,"corner");
const ceiling={...item("ceiling"),area:"100"};
assert.deepEqual(measure(ceiling).range,[11000,13000]);
assert.deepEqual(measure({...ceiling,mode:"dimensions",dimensions:["4,5","4"],deduction:"2"}).range,[1980,2340]);
assert.deepEqual(estimate([wall,lining,ceiling]).range,[30500,37500]);
assert.deepEqual(estimate([wall,loft]).range,[14410,17030]);
assert.equal(estimate([wall,item()]).range,null);
const paint={...item("paint"),area:"100"};
assert(validItem(paint));
assert.deepEqual(measure(paint).range,[1500,3000]);
assert.deepEqual(measure({...paint,mode:"room"}),{area:68.6,range:[1029,2058]});
assert.equal(measure({...loft,kind:"paint"}).area,98.2);
assert.deepEqual(measure({...paint,mode:"dimensions",dimensions:["4","3"],deduction:"2"}).range,[150,300]);
assert.deepEqual(estimate([wall,paint]).range,[12500,16000]);
const skim={...paint,kind:"skim"};
assert(validItem(skim));
assert.deepEqual(measure(skim).range,[3000,4000]);
assert.deepEqual(measure({...skim,mode:"room",deduction:"3,6"}),{area:65,range:[1950,2600]});
assert.deepEqual(estimate([wall,skim,paint]).range,[15500,20000]);
assert.equal(chooseLanguage("pl","en-US"),"pl");
assert.equal(chooseLanguage("","pl-PL,en;q=.8"),"pl");
assert.equal(chooseLanguage("en","pl-PL"),"en");
assert.equal(chooseLanguage("","en-GB"),"en");
assert.equal(chooseLanguage("","fr"),"pl");
assert.equal(chooseLanguage("",""),"pl");
assert.equal(chooseLanguage("","fr,pl;q=0"),"en");

for(const lang of ["en","pl"]){
  for(const path of ["","/projects","/about","/contact","/build","/costestimator"]){
    const html=readFileSync(`.next/server/app/${lang}${path}.html`,"utf8");
    for(const text of [`<html lang="${lang}"`, 'hrefLang="pl"', 'hrefLang="en"', 'wpi-emblem','company-footer',`href="/${lang}/build"`]){
      assert(html.includes(text),path+" missing "+text);
    }
    assert.equal((html.match(/<header\b/g)||[]).length,1);
    const header=html.split("</header>")[0];
    assert(header.includes(`href="/${lang}/costestimator"`) && header.includes("estimate-link"));
    for(const [,asset] of html.matchAll(/(?:src|poster)="(\/(?:rooms|landing|build)\/[^"]+)"/g)){
      assert(existsSync("public"+asset),asset);
    }
    if(path==="/build")assert(html.includes("/build/villa.mp4"));
  }
}
console.log("Passed pricing, language and 12 rendered route checks.");
