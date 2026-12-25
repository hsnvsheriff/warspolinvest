import {stagesFor} from "../stages";
import {isCeiling,isFinish} from "./pricing.mjs";

// Order of the picker, with the picture and the colour of each job.
export const jobs={
 wall:{image:"wall4",tone:"#4a5a51"},
 lining:{image:"lining6",tone:"#774c39"},
 ceiling:{image:"ceiling3",tone:"#3d5566"},
 attic:{image:"attic9",tone:"#7c5c38"},
 modular:{image:"modular5",tone:"#51565a"},
 skim:{image:"wall5",tone:"#75675a"},
 paint:{image:"wall6",tone:"#2b302d"},
};

// Each job has a short name for the picker and a full name for the quote.
export const jobNames=t=>({
 wall:[t("New wall","Nowa ściana"),t("Drywall partition","Ścianka działowa G‑K")],
 lining:[t("Wall lining","Przedścianka"),t("Wall lining","Przedścianka G‑K")],
 ceiling:[t("Ceiling","Sufit"),t("Suspended ceiling","Sufit podwieszany G‑K")],
 attic:[t("Attic","Poddasze"),t("Attic lining","Zabudowa poddasza")],
 modular:[t("Tile ceiling","Kasetony"),t("Armstrong tile ceiling","Sufit kasetonowy Armstrong")],
 skim:[t("Skim coat","Gładź"),t("Skim coating","Gładź gipsowa")],
 paint:[t("Painting","Malowanie"),t("Painting","Malowanie")],
});

export const areaHints=t=>({
 wall:t("Count each wall once, even if both sides are boarded.","Każdą ściankę licz raz, nawet przy obustronnym poszyciu."),
 lining:t("Only the part of the wall you want to line.","Tylko ta część ściany, którą chcesz zabudować."),
 ceiling:t("Count the ceiling once.","Powierzchnię sufitu licz raz."),
 attic:t("Add up all the slopes.","Zsumuj wszystkie skosy."),
 modular:t("The whole ceiling, in square metres.","Cały sufit w metrach kwadratowych."),
 skim:t("Add up all walls and ceilings. Count both sides of a new wall.","Zsumuj ściany i sufity. W nowej ściance policz obie strony."),
 paint:t("Add up all walls and ceilings. Count both sides of a new wall.","Zsumuj ściany i sufity. W nowej ściance policz obie strony."),
});

// The installation steps shown by the 3D model.
export function jobStages(kind,t){
 const modular=kind==="modular";
 const ceiling=isCeiling(kind);
 const lining=kind==="lining";
 const attic=kind==="attic";
 const finish=isFinish(kind)?kind:"";
 const base=stagesFor(t,ceiling,lining);
 return finish==="skim"?[
   [t("Surface preparation","Przygotowanie podłoża"),t("Joints and small gaps are filled before skim coating.","Przed nałożeniem gładzi wypełniamy spoiny i drobne ubytki.")],
   [t("Gypsum skim coat","Gładź gipsowa"),t("A thin layer of gypsum gives the wall or ceiling an even, smooth face.","Cienka warstwa gładzi wyrównuje i wygładza ścianę lub sufit.")]
 ]:finish==="paint"?[
   [t("Smooth surface","Gładkie podłoże"),t("Paint needs a dry, smooth and clean surface.","Farba wymaga suchego, gładkiego i czystego podłoża.")],
   [t("Painting","Malowanie"),t("We paint the finished walls and ceilings.","Malujemy wykończone ściany i sufity.")]
 ]:modular?[
   [t("Perimeter trim","Profile przyścienne"),t("The wall angles set the finished ceiling level.","Profile przy ścianach wyznaczają poziom sufitu.")],
   [t("Hangers","Wieszaki"),t("Hangers connect the grid to the slab above.","Wieszaki mocujemy do stropu.")],
   [t("Main runners","Profile główne"),t("The main runners are suspended and levelled.","Podwieszamy i poziomujemy profile główne.")],
   [t("Cross tees","Profile poprzeczne"),t("120 cm and 60 cm cross tees form the grid.","Profile poprzeczne 120 i 60 cm tworzą siatkę rusztu.")],
   [t("Mineral tiles","Płyty mineralne"),t("Mineral tiles rest on the T-shaped profiles.","Płyty mineralne opierają się na profilach w kształcie litery T.")],
   [t("Finished ceiling","Sufit kasetonowy"),t("Each 60 × 60 cm tile can be lifted out for access.","Kasetony 60 × 60 cm można wyjmować, aby uzyskać dostęp do instalacji.")]
 ]:attic?[
   [t("Roof structure","Więźba dachowa"),t("The rafters define the two slopes to be lined.","Krokwie wyznaczają dwie płaszczyzny skosów.")],
   [t("UD tracks and hangers","Profile UD i wieszaki"),t("Hangers support the frame below the rafters.","Wieszaki podtrzymują ruszt pod krokwiami.")],
   [t("First insulation layer","Pierwsza warstwa wełny"),t("Mineral wool fills the spaces between rafters.","Wełna mineralna wypełnia przestrzeń między krokwiami.")],
   [t("Support cords","Sznurkowanie"),t("Cords hold the first layer in place.","Sznurek podtrzymuje pierwszą warstwę wełny.")],
   [t("Second insulation layer","Druga warstwa wełny"),t("A second layer runs across the rafters.","Drugą warstwę układamy w poprzek krokwi.")],
   [t("Support cords","Sznurkowanie"),t("A second set of cords supports the lower layer.","Kolejne sznurowanie podtrzymuje drugą warstwę.")],
   [t("CD channels","Profile CD"),t("The channels clip into the hangers.","Profile CD wpinamy w wieszaki.")],
   [t("Vapour barrier","Paroizolacja"),t("The membrane runs from the eaves to the ridge.","Folię układamy od dołu w kierunku kalenicy.")],
   [t("First board layer","Pierwsza warstwa płyt"),t("Plasterboard covers both slopes.","Płyty G-K mocujemy do rusztu na obu skosach.")],
   [t("Second board layer","Druga warstwa płyt"),t("If specified, the second layer covers the first layer’s joints.","Jeśli projekt przewiduje drugą warstwę, przesuwamy spoiny płyt.")]
 ]:ceiling?[
   ...base.slice(0,3),
   [t("Mineral wool","Wełna mineralna"),t("Insulation sits above the ceiling grid.","Izolację układamy nad rusztem.")],
   [t("Vapour barrier","Paroizolacja"),t("Only where the design requires it.","Tylko jeśli wymaga tego projekt.")],
   [t("First layer","Pierwsza warstwa"),t("One layer of 12.5 mm plasterboard.","Jedna warstwa płyt G-K o grubości 12,5 mm.")],
   [t("Second layer","Druga warstwa"),t("For two-layer ceilings, the second layer covers the first layer’s joints.","W układzie dwuwarstwowym przesuwamy spoiny względem pierwszej warstwy.")],
   [t("All layers","Układ warstw"),t("The project specifies one or two layers of plasterboard.","Projekt określa, czy stosujemy jedną, czy dwie warstwy płyt G-K.")]
 ]:base.slice(0,lining?7:5);
}
