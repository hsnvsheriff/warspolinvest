export const stagesFor=(t,ceiling,lining=false)=>lining?[
  [t("Existing wall","Istniejąca ściana"),t("The brick wall stays in place. We build a separate lining on the room side.","Mur pozostaje na miejscu. Od strony pomieszczenia stawiamy niezależną przedściankę.")],
  [t("Floor and head tracks","Profile poziome"),t("Two UW 75 tracks set the line of the new face at the floor and ceiling.","Profile UW 75 na podłodze i stropie wyznaczają linię przedścianki.")],
  [t("Vertical studs","Profile pionowe"),t("CW 75 studs fit into the tracks, leaving a gap behind the frame.","Słupki CW 75 wsuwamy w prowadnice, pozostawiając odstęp od muru.")],
  [t("Mineral wool","Wełna mineralna"),t("We fit 75 mm mineral wool between the studs in this example.","W tym przykładzie przestrzeń między słupkami wypełniamy wełną mineralną o grubości 75 mm.")],
  [t("Vapour control layer","Folia paroizolacyjna"),t("A membrane goes on the room side only when the design calls for it.","Folię układamy od strony pomieszczenia tylko wtedy, gdy przewiduje ją projekt.")],
  [t("First board layer","Pierwsza warstwa płyt"),t("The first 12.5 mm boards cover the room side of the frame. The masonry remains behind it.","Pierwszą warstwę płyt 12,5 mm mocujemy do rusztu od strony pomieszczenia.")],
  [t("Staggered joints","Przesunięte spoiny"),t("The second 12.5 mm layer overlaps the joints below. Both layers face the room.","Drugą warstwę płyt 12,5 mm układamy z przesunięciem spoin. Obie warstwy są od strony pomieszczenia.")]
 ]:ceiling?[
  [t("Hangers","Wieszaki"),t("Hangers transfer the weight of the ceiling to the structure above.","Wieszaki przenoszą ciężar sufitu na strop.")],
  [t("Main channels","Profile główne"),t("The upper CD 60/27 channels hang in parallel rows.","Górne profile CD 60/27 podwieszamy w równoległych rzędach.")],
  [t("Cross grid","Ruszt krzyżowy"),t("Cross connectors join the lower channels at right angles to the upper ones.","Dolne profile nośne łączymy z głównymi pod kątem prostym za pomocą łączników krzyżowych.")],
  [t("One board layer","Jedna warstwa płyt"),t("The sheets sit side by side across the lower channels. They form one 12.5 mm layer.","Płyty leżą obok siebie, poprzecznie do profili nośnych. Tworzą jedną warstwę 12,5 mm.")],
  [t("Joint finishing","Spoinowanie"),t("Joint compound covers the seam and screw heads on the same board surface.","Masą szpachlową wypełniamy spoinę i zagłębienia po wkrętach na tej samej powierzchni.")],
  [t("Primer and paint","Grunt i farba"),t("We smooth, prime and paint the surface. The red finish shows the single layer below the grid.","Wyrównujemy, gruntujemy i malujemy powierzchnię. Pod rusztem pozostaje jedna warstwa płyt.")]
 ]:[
  [t("Steel frame","Ruszt stalowy"),t("A single row of CW 75 studs fits between the floor and ceiling tracks.","Jeden rząd słupków CW 75 osadzamy w profilach UW przy podłodze i suficie.")],
  [t("Rear face · two layers","Tył · dwie warstwy"),t("Two 12.5 mm layers close the far side. Their vertical joints are offset by one stud bay.","Z tyłu mocujemy dwie warstwy płyt po 12,5 mm. Spoiny przesuwamy o rozstaw słupków.")],
  [t("Mineral wool","Wełna mineralna"),t("Mineral wool fills the bays between studs, against the back of the first face.","Wełnę układamy między słupkami, przy okładzinie pierwszej strony ściany.")],
  [t("Front · layer 1 of 2","Przód · warstwa 1 z 2"),t("We screw the first 12.5 mm boards to the studs and fill the joints before covering them.","Pierwszą warstwę płyt 12,5 mm przykręcamy do słupków. Przed zakryciem wypełniamy spoiny.")],
  [t("Front · layer 2 of 2","Przód · warstwa 2 z 2"),t("The outer boards overlap the first layer’s joints. Both faces now have two layers each.","Płyty zewnętrzne zakrywają spoiny pierwszej warstwy. Po obu stronach są już po dwie warstwy.")],
  [t("Joint finishing","Spoinowanie"),t("The white strips and spots are joint compound over seams and screw heads.","Białe pasy i punkty to masa szpachlowa na spoinach i łbach wkrętów.")],
  [t("Primer and paint","Grunt i farba"),t("The surface is smoothed, primed and painted. The wall still has two board layers on each side.","Wyrównujemy, gruntujemy i malujemy powierzchnię. Po obu stronach pozostają po dwie warstwy płyt.")]
 ];
