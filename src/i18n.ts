export type Lang = "en" | "lt";

const en = {
  "app.title": "Log House Framing 3D",
  "app.heading": "Log House Framing",

  "ui.layers": "Layers",
  "ui.sides": "Sides",
  "ui.views": "Preset Views",
  "ui.tools": "Tools",
  "ui.measureOn": "Measure: on",
  "ui.measureOff": "Measure: off",
  "ui.clearMeasurements": "Clear measurements",

  "mobile.controls": "Controls",
  "mobile.details": "Details",
  "mobile.close": "Close",

  "layer.ghost": "Ghost house",
  "layer.mainRoof": "Main roof",
  "layer.endGables": "End gables",
  "layer.extWalls": "Extension walls",
  "layer.extRoofs": "Extension roofs",
  "layer.crossGables": "Cross gables",

  "side.front": "Front side",
  "side.back": "Back side",

  "view.front": "Front (+Z)",
  "view.back": "Back",
  "view.left": "Left",
  "view.right": "Right",
  "view.top": "Top",
  "view.iso": "Isometric",

  "tab.info": "Member info",
  "tab.dimensions": "Key dimensions",
  "tab.cutlist": "Cut list",

  "info.empty": "Click a timber to inspect name, section, cut length, cuts, and connection notes.",
  "info.name": "Name",
  "info.layer": "Layer",
  "info.section": "Section",
  "info.cutLength": "Cut length",
  "info.angles": "Cut angles",
  "info.note": "Connection note",
  "info.anglesDefault": "Square cuts unless noted.",
  "info.noteDefault": "No special connection note.",

  "measure.last": "Last measurement",
  "measure.distance": "Distance",
  "measure.delta": "Delta",

  "dim.col.label": "Dimension",
  "dim.col.computed": "Computed",
  "dim.col.expected": "Expected",

  "dim.mainRidge": "Main ridge height",
  "dim.mainCommon": "Main common, plate to ridge",
  "dim.mainCommonOverhang": "Main common with overhang",
  "dim.crossRidge": "Cross-gable ridge height",
  "dim.crossRidgeMeet": "Main ridge to cross-gable ridge",
  "dim.crossRakeBottom": "Cross-gable rake bottom",
  "dim.crossRidgeRun": "Cross-gable ridge run",
  "dim.valleyLength": "Valley length",
  "dim.crossCommon": "Cross common rafter",
  "dim.extRidge": "Extension ridge height",
  "dim.extCommon": "Extension common rafter",
  "dim.extRafterOverhang": "Extension rafter with overhang",
  "dim.extCrossX": "Extension roof crosses log top at x",

  "cut.copyCsv": "Copy as CSV",
  "cut.col.name": "Name",
  "cut.col.section": "Section",
  "cut.col.length": "Length (cm)",
  "cut.col.count": "Count",
  "cut.col.total": "Total m",
  "cut.footer": "Lengths are cut lengths including angled ends measured long-point. Rake overhangs excluded.",

  "footer.disclaimer":
    "Geometric reference only. Have member sizing and connections verified structurally. All units are centimeters.",

  "pos.front": "front",
  "pos.back": "back",
  "pos.left": "left",
  "pos.right": "right",
  "word.offset": "offset",

  "section.S5x15": "5 x 15",
  "section.S5x10": "5 x 10",
  "section.D5x15": "double 5 x 15",

  "member.ghostFloor": "Ghost floor slab",
  "member.ghostWall": "Ghost log wall",
  "member.ghostChimney": "Chimney",
  "member.mainRidgeBoard": "Main ridge board",
  "member.mainCommonRafter": "Main common rafter",
  "member.mainValleyJack": "Main roof valley jack",
  "member.mainTrimmer": "Doubled main trimmer rafter",
  "member.chimneyTrimmer": "Doubled chimney trimmer rafter",
  "member.chimneyHeader": "Doubled chimney header",
  "member.chimneyHeaderJack": "Chimney header jack rafter",
  "member.collarTie": "Collar tie",
  "member.endGableBottomPlate": "Main end gable bottom plate",
  "member.endRakePlate": "Main end gable rake plate",
  "member.endGableStud": "Main end gable stud",
  "member.extFrontBottomPlate": "Extension front wall bottom plate",
  "member.extFrontTopPlate": "Extension front wall double top plate",
  "member.extFrontStud": "Extension front wall stud",
  "member.extSideBottomPlate": "Extension side wall bottom plate",
  "member.extSideTopPlate": "Extension side wall double top plate",
  "member.extSideStud": "Extension side wall stud",
  "member.extCornerStud": "Extension 3-stud corner post",
  "member.extGableRakePlate": "Extension gable rake plate",
  "member.extGableStud": "Extension gable stud",
  "member.extEndStud": "Extension end stud at log wall",
  "member.extRidgeBoard": "Extension ridge board",
  "member.extCommonRafter": "Extension common rafter",
  "member.extRidgePost": "Extension ridge support post",
  "member.crossRidgeBoard": "Cross ridge board",
  "member.crossHeader": "Doubled cross-gable header",
  "member.crossValleyRafter": "Doubled valley rafter",
  "member.crossCommonRafter": "Cross common rafter",
  "member.crossValleyJack": "Cross valley jack rafter",
  "member.cheekBottomPlate": "Cheek wall sloped bottom plate",
  "member.cheekTopPlate": "Cheek wall top plate",
  "member.cheekStud": "Cheek wall stud",
  "member.crossFaceBottomPlate": "Cross gable face bottom plate",
  "member.crossFaceRakePlate": "Cross gable face rake plate",
  "member.crossFaceStud": "Cross gable face stud",
  "member.crossWindowKingStud": "Gable window king stud",
  "member.crossWindowJackStud": "Gable window jack stud",
  "member.crossWindowHeader": "Gable window header",
  "member.crossWindowSill": "Gable window sill",
  "member.crossWindowCripple": "Gable window cripple",
  "member.crossHalfMoonHead": "Half-moon window curved head",
  "member.crossWindowGlazing": "Gable window glazing",

  "angles.squareEnds": "Square ends.",
  "angles.ridgeSquare": "Ridge board square ends.",
  "angles.mainCommon": "Plumb cut 47° from vertical reference; birdsmouth seat horizontal.",
  "angles.mainJack": "47° plumb cut with compound cheek cut to valley.",
  "angles.trimmer": "Full-length 47° rafter; doubled 5 x 15.",
  "angles.chimneyTrimmer": "Full-length 47° rafter; doubled 5 x 15; 5 cm masonry clearance.",
  "angles.chimneyHeader": "Header lies in the main roof plane; square-cut ends.",
  "angles.chimneyHeaderJack": "47° plumb cut to chimney header; birdsmouth at plate.",
  "angles.collar": "Square cuts, horizontal tie.",
  "angles.endRake": "Rake follows underside of end rafter pair.",
  "angles.gableStudRake": "Square bottom, angled top to rake plate.",
  "angles.extRake": "25° gable rake plate.",
  "angles.extGableStud": "Square bottom, angled top to 25° rake.",
  "angles.extRidge": "Square ends; ridge along Z.",
  "angles.extRafter": "25° plumb cut; birdsmouth at side-wall top plate.",
  "angles.crossRidge": "Square face end; inner end bears on doubled header.",
  "angles.crossHeader": "Horizontal header in main-roof plane.",
  "angles.valley": "Plan angle {plan}° from x-axis; slope angle {slope}°.",
  "angles.crossCommon": "28° plumb cut.",
  "angles.crossJack": "28° plumb cut with compound cheek cut to valley.",
  "angles.cheekBottom": "Bottom follows main roof slope on trimmer.",
  "angles.cheekTop": "Horizontal cheek-wall top plate.",
  "angles.cheekStud": "Square top, bottom cut to main roof slope.",
  "angles.faceRake": "28° face rake plate.",
  "angles.faceStud": "Square bottom, angled top to 28° rake.",
  "angles.faceCenterStud": "Center stud; square top under ridge.",
  "angles.windowHeader": "Square-cut ends; conceptual framing header.",
  "angles.windowStud": "Square bottom; top cut to suit the gable rake where required.",
  "angles.halfMoonHead": "Curved half-ellipse head with a 5 cm frame band.",
  "angles.glazing": "Visualization pane; not a cut-list material.",

  "note.jack": "Jack rafters: compound cheek cuts to the valley; plumb cut per their pitch.",
  "note.trimmer": "Cross-gable cheek walls stand on the doubled trimmer rafters.",
  "note.trimmerRightCheek":
    "Right cross-gable cheek wall bears on this trimmer's inner ply edge at x=220; provide site blocking.",
  "note.chimneyClearance": "Maintain 5 cm clearance from chimney masonry to all timber.",
  "note.valley": "Valley lower end bears at the cheek wall rear corner on the doubled trimmer rafter.",
  "note.ridgeHeader": "Cross ridge end face-nailed to doubled header; header hung between doubled trimmers.",
  "note.face": "Extension z=305 rafter pair and ridge fasten to this cross-gable face wall.",
  "note.faceCenter":
    "Extension z=305 rafter pair and ridge fasten to this cross-gable face wall. Doubles as the extension ridge support post below y=422.6.",
  "note.windowOpening":
    "Conceptual window framing only; have headers, jambs, and load paths verified structurally before construction.",
  "note.glazing": "Translucent visualization only; glazing is excluded from the cut list.",
  "note.extHouseRafter": "House-end rafter pair fastens to cross-gable face wall studs / log wall.",
  "note.extRidgePost": "This post doubles as the cross-gable face wall center stud below the extension ridge.",
} as const;

export type TranslationKey = keyof typeof en;

const lt: Record<TranslationKey, string> = {
  "app.title": "Rąstinio namo karkasas 3D",
  "app.heading": "Rąstinio namo karkasas",

  "ui.layers": "Sluoksniai",
  "ui.sides": "Pusės",
  "ui.views": "Vaizdai",
  "ui.tools": "Įrankiai",
  "ui.measureOn": "Matavimas: įjungtas",
  "ui.measureOff": "Matavimas: išjungtas",
  "ui.clearMeasurements": "Išvalyti matavimus",

  "mobile.controls": "Įrankiai",
  "mobile.details": "Informacija",
  "mobile.close": "Uždaryti",

  "layer.ghost": "Namo kontūras",
  "layer.mainRoof": "Pagrindinis stogas",
  "layer.endGables": "Galiniai frontonai",
  "layer.extWalls": "Priestatų sienos",
  "layer.extRoofs": "Priestatų stogai",
  "layer.crossGables": "Skersiniai frontonai",

  "side.front": "Priekinė pusė",
  "side.back": "Galinė pusė",

  "view.front": "Priekis (+Z)",
  "view.back": "Galas",
  "view.left": "Kairė",
  "view.right": "Dešinė",
  "view.top": "Viršus",
  "view.iso": "Izometrinis",

  "tab.info": "Elemento informacija",
  "tab.dimensions": "Pagrindiniai matmenys",
  "tab.cutlist": "Pjovimo žiniaraštis",

  "info.empty": "Spustelėkite elementą, kad pamatytumėte pavadinimą, skerspjūvį, pjovimo ilgį, pjūvius ir jungčių pastabas.",
  "info.name": "Pavadinimas",
  "info.layer": "Sluoksnis",
  "info.section": "Skerspjūvis",
  "info.cutLength": "Pjovimo ilgis",
  "info.angles": "Pjūvio kampai",
  "info.note": "Jungties pastaba",
  "info.anglesDefault": "Statūs pjūviai, jei nenurodyta kitaip.",
  "info.noteDefault": "Specialios jungties pastabos nėra.",

  "measure.last": "Paskutinis matavimas",
  "measure.distance": "Atstumas",
  "measure.delta": "Skirtumas",

  "dim.col.label": "Matmuo",
  "dim.col.computed": "Apskaičiuota",
  "dim.col.expected": "Numatyta",

  "dim.mainRidge": "Pagrindinio kraigo aukštis",
  "dim.mainCommon": "Pagrindinė eilinė gegnė, nuo vainiko iki kraigo",
  "dim.mainCommonOverhang": "Pagrindinė eilinė gegnė su iškyša",
  "dim.crossRidge": "Skersinio frontono kraigo aukštis",
  "dim.crossRidgeMeet": "Nuo pagrindinio kraigo iki skersinio kraigo",
  "dim.crossRakeBottom": "Skersinio frontono šlaito apačia",
  "dim.crossRidgeRun": "Skersinio kraigo ilgis",
  "dim.valleyLength": "Latako ilgis",
  "dim.crossCommon": "Skersinio stogo eilinė gegnė",
  "dim.extRidge": "Priestato kraigo aukštis",
  "dim.extCommon": "Priestato eilinė gegnė",
  "dim.extRafterOverhang": "Priestato gegnė su iškyša",
  "dim.extCrossX": "Priestato stogas kerta rąstų sienos viršų ties x",

  "cut.copyCsv": "Kopijuoti kaip CSV",
  "cut.col.name": "Pavadinimas",
  "cut.col.section": "Skerspjūvis",
  "cut.col.length": "Ilgis (cm)",
  "cut.col.count": "Kiekis",
  "cut.col.total": "Iš viso, m",
  "cut.footer":
    "Ilgiai yra pjovimo ilgiai, įskaitant nuožulnius galus, matuojami iki ilgiausio taško. Frontonų (šlaitų) iškyšos neįtrauktos.",

  "footer.disclaimer":
    "Tik geometrinė nuoroda. Elementų skerspjūvius ir jungtis būtina patikrinti konstrukciniu požiūriu. Visi matmenys centimetrais.",

  "pos.front": "priekis",
  "pos.back": "galas",
  "pos.left": "kairė",
  "pos.right": "dešinė",
  "word.offset": "poslinkis",

  "section.S5x15": "5 x 15",
  "section.S5x10": "5 x 10",
  "section.D5x15": "dvigubas 5 x 15",

  "member.ghostFloor": "Grindų plokštės kontūras",
  "member.ghostWall": "Rąstų sienos kontūras",
  "member.ghostChimney": "Kaminas",
  "member.mainRidgeBoard": "Pagrindinio kraigo lenta",
  "member.mainCommonRafter": "Pagrindinė eilinė gegnė",
  "member.mainValleyJack": "Pagrindinio stogo latako trumpinė gegnė",
  "member.mainTrimmer": "Dviguba pagrindinė kraštinė gegnė",
  "member.chimneyTrimmer": "Dviguba kamino kraštinė gegnė",
  "member.chimneyHeader": "Dviguba kamino sąrama",
  "member.chimneyHeaderJack": "Kamino sąramos trumpinė gegnė",
  "member.collarTie": "Sąvarža",
  "member.endGableBottomPlate": "Galinio frontono apatinis vainikas",
  "member.endRakePlate": "Galinio frontono šlaitinė juosta",
  "member.endGableStud": "Galinio frontono statramstis",
  "member.extFrontBottomPlate": "Priestato priekinės sienos apatinis vainikas",
  "member.extFrontTopPlate": "Priestato priekinės sienos dvigubas viršutinis vainikas",
  "member.extFrontStud": "Priestato priekinės sienos statramstis",
  "member.extSideBottomPlate": "Priestato šoninės sienos apatinis vainikas",
  "member.extSideTopPlate": "Priestato šoninės sienos dvigubas viršutinis vainikas",
  "member.extSideStud": "Priestato šoninės sienos statramstis",
  "member.extCornerStud": "Priestato kampinis statramstis (3 statramsčių kampas)",
  "member.extGableRakePlate": "Priestato frontono šlaitinė juosta",
  "member.extGableStud": "Priestato frontono statramstis",
  "member.extEndStud": "Priestato galinis statramstis prie rąstų sienos",
  "member.extRidgeBoard": "Priestato kraigo lenta",
  "member.extCommonRafter": "Priestato eilinė gegnė",
  "member.extRidgePost": "Priestato kraigo atraminis statramstis",
  "member.crossRidgeBoard": "Skersinio kraigo lenta",
  "member.crossHeader": "Dviguba skersinio frontono sąrama",
  "member.crossValleyRafter": "Dviguba latakinė gegnė",
  "member.crossCommonRafter": "Skersinio stogo eilinė gegnė",
  "member.crossValleyJack": "Skersinio stogo latako trumpinė gegnė",
  "member.cheekBottomPlate": "Šoninės sienelės nuožulnus apatinis vainikas",
  "member.cheekTopPlate": "Šoninės sienelės viršutinis vainikas",
  "member.cheekStud": "Šoninės sienelės statramstis",
  "member.crossFaceBottomPlate": "Skersinio frontono sienos apatinis vainikas",
  "member.crossFaceRakePlate": "Skersinio frontono šlaitinė juosta",
  "member.crossFaceStud": "Skersinio frontono statramstis",
  "member.crossWindowKingStud": "Frontono lango pilno aukščio statramstis",
  "member.crossWindowJackStud": "Frontono lango trumpasis statramstis po sąrama",
  "member.crossWindowHeader": "Frontono lango sąrama",
  "member.crossWindowSill": "Frontono lango palangės lentyna",
  "member.crossWindowCripple": "Frontono lango trumpinis statramstis",
  "member.crossHalfMoonHead": "Pusapskričio lango lenktas apvadas",
  "member.crossWindowGlazing": "Frontono lango įstiklinimas",

  "angles.squareEnds": "Statūs galai.",
  "angles.ridgeSquare": "Kraigo lentos galai pjaunami stačiai.",
  "angles.mainCommon": "Vertikalus 47° pjūvis prie kraigo; užkirtimo atrama horizontali.",
  "angles.mainJack": "47° vertikalus pjūvis su kombinuotu šoniniu pjūviu į lataką.",
  "angles.trimmer": "Viso ilgio 47° gegnė; dviguba 5 x 15.",
  "angles.chimneyTrimmer": "Viso ilgio 47° gegnė; dviguba 5 x 15; 5 cm atstumas nuo mūro.",
  "angles.chimneyHeader": "Sąrama pagrindinio stogo plokštumoje; statūs galų pjūviai.",
  "angles.chimneyHeaderJack": "47° vertikalus pjūvis prie kamino sąramos; užkirtimas ties vainiku.",
  "angles.collar": "Statūs pjūviai, horizontali sąvarža.",
  "angles.endRake": "Šlaitinė juosta eina po galinės gegnių poros apačia.",
  "angles.gableStudRake": "Stačias apatinis pjūvis, viršus nuožulnus pagal šlaitinę juostą.",
  "angles.extRake": "25° frontono šlaitinė juosta.",
  "angles.extGableStud": "Stačias apatinis pjūvis, viršus nuožulnus pagal 25° šlaitą.",
  "angles.extRidge": "Statūs galai; kraigas išilgai Z ašies.",
  "angles.extRafter": "25° vertikalus pjūvis; užkirtimas ties šoninės sienos viršutiniu vainiku.",
  "angles.crossRidge": "Stačias galas prie fasado; vidinis galas remiasi į dvigubą sąramą.",
  "angles.crossHeader": "Horizontali sąrama pagrindinio stogo plokštumoje.",
  "angles.valley": "Kampas plane {plan}° nuo x ašies; nuolydžio kampas {slope}°.",
  "angles.crossCommon": "28° vertikalus pjūvis.",
  "angles.crossJack": "28° vertikalus pjūvis su kombinuotu šoniniu pjūviu į lataką.",
  "angles.cheekBottom": "Apačia eina pagrindinio stogo šlaitu ant kraštinės gegnės.",
  "angles.cheekTop": "Horizontalus šoninės sienelės viršutinis vainikas.",
  "angles.cheekStud": "Stačias viršus, apačia pjaunama pagal pagrindinio stogo šlaitą.",
  "angles.faceRake": "28° fasado šlaitinė juosta.",
  "angles.faceStud": "Stačias apatinis pjūvis, viršus nuožulnus pagal 28° šlaitą.",
  "angles.faceCenterStud": "Centrinis statramstis; stačias viršus po kraigu.",
  "angles.windowHeader": "Statūs galai; konceptuali lango sąrama.",
  "angles.windowStud": "Stačias apačios pjūvis; prireikus viršus pjaunamas pagal frontono šlaitą.",
  "angles.halfMoonHead": "Lenktas pusės elipsės apvadas su 5 cm rėmo juosta.",
  "angles.glazing": "Tik vizualizacinis stiklas; į pjovimo žiniaraštį neįtraukiamas.",

  "note.jack":
    "Trumpinės gegnės: kombinuoti šoniniai pjūviai į lataką; vertikalus pjūvis pagal atitinkamą nuolydį.",
  "note.trimmer": "Skersinio frontono šoninės sienelės stovi ant dvigubų kraštinių gegnių.",
  "note.trimmerRightCheek":
    "Dešinė skersinio frontono šoninė sienelė remiasi į šios kraštinės gegnės vidinį sluoksnį ties x=220; vietoje uždėti papildomą atramą.",
  "note.chimneyClearance": "Laikyti 5 cm atstumą nuo kamino mūro iki visų medinių elementų.",
  "note.valley":
    "Latakinės gegnės apatinis galas remiasi į šoninės sienelės galinį kampą ant dvigubos kraštinės gegnės.",
  "note.ridgeHeader":
    "Skersinio kraigo galas kalamas prie dvigubos sąramos; sąrama tvirtinama tarp dvigubų kraštinių gegnių.",
  "note.face": "Priestato gegnių pora ties z=305 ir kraigas tvirtinami prie šios skersinio frontono sienos.",
  "note.faceCenter":
    "Priestato gegnių pora ties z=305 ir kraigas tvirtinami prie šios skersinio frontono sienos. Kartu tai priestato kraigo atraminis statramstis žemiau y=422.6.",
  "note.windowOpening":
    "Tai tik konceptualus lango įrėminimas; prieš statybą būtina konstrukciškai patikrinti sąramas, statramsčius ir apkrovų perdavimą.",
  "note.glazing": "Tik permatoma vizualizacija; stiklas neįtrauktas į pjovimo žiniaraštį.",
  "note.extHouseRafter":
    "Namo pusės gegnių pora tvirtinama prie skersinio frontono sienos statramsčių / rąstų sienos.",
  "note.extRidgePost":
    "Šis statramstis kartu yra skersinio frontono sienos centrinis statramstis žemiau priestato kraigo.",
};

const dictionaries: Record<Lang, Record<TranslationKey, string>> = { en, lt };

const STORAGE_KEY = "namas-lang";
const listeners = new Set<() => void>();

let current: Lang = initLang();

function initLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "lt") return stored;
  } catch {
    // localStorage unavailable; fall through to default
  }
  return "lt";
}

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  if (lang === current) return;
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // persistence is best-effort
  }
  listeners.forEach((listener) => listener());
}

export function onLangChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  let text = dictionaries[current][key];
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}
