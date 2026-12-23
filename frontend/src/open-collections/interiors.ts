import { rows as bedroomRows } from "./bedroom-rows.ts";
import { rows as kitchenRows } from "./kitchen-rows.ts";
import { rows as livingRows } from "./living-rows.ts";
import { bed, cabinet, desk, partition, seat, sofa } from "./furniture.ts";
import { ornament, plant } from "./decor.ts";
import { device, fixture, machine, screen, speaker } from "./equipment.ts";
import { collection, box, disk, topBox, outline, evenly, go, glow, oak, wood, walnut, slate, dark, glass, steel, warm, white, sage, blue, amber, rose, wall, ceiling, activity, surface, contact, type Look, type Reuse, type PackPart } from "./model.ts";

function suffix(id:string):string|undefined {
  return id.match(/_(?:w)?(\d+(?:_\d+)?)$/)?.[1]?.replaceAll("_"," × ");
}
function labelFrom(id:string,en:string,terms:[RegExp,string][]):string {
  const name=terms.find(([pattern])=>pattern.test(id))?.[1];
  if(!name)return en;
  const n=suffix(id);
  return n?`${name} de ${n} cm`:name;
}

function endTable(id:string):Look {
  const round=/round|oval/.test(id), low=/coffee|side|nest/.test(id);
  const color=id.includes("white")?white:id.includes("marble")?warm:oak;
  const parts:PackPart[] = [
    ...(round ? [disk(0,0,0.008,0.663,0.701,0.065,dark),disk(0,0,0.066,0.243,0.27,0.806,wood)] :
      [-0.411,0.411].flatMap(x=>[-0.386,0.386].map(z=>box(x,z,0.02,0.079,0.094,0.895,dark)))),
    ...(round?[disk(0,0,0.885,0.994,0.994,0.114,color)]:[topBox(0,0,0.884,0.996,0.992,0.115,id.includes("glass")?glass:color,0.981,0.966)]),
    ...(!round?[-0.405,0.405].map(z=>box(0,z,0.807,0.876,0.059,0.088,wood)):[]),
    ...(low&&!round?[box(0,0.009,0.198,0.907,0.857,0.057,id.includes("glass")?steel:wood)]:[]),
    ...(id.includes("nest")||id.includes("_set")?[
      disk(0.339,0.159,0.032,0.095,0.123,0.618,steel),disk(0.339,0.161,0.654,0.318,0.474,0.089,warm),
    ]:[]),
    ...(id.includes("marble")?evenly(4,-0.307,0.31,(x,i)=>box(x,-0.10+i*.061,0.998,.137,.009,.002,steel)):[]),
  ];
  if(id.includes("ext")||id.includes("lift")) {
    parts.push(
      ...[-0.275,0.275].map(x=>box(x,0.104,0.727,0.055,0.638,0.065,steel)),
      { ...box(0,0.062,0.797,0.885,0.764,0.086,warm),bind:{slot:"contact",kind:"slide",amount:0.36} });
    return {parts,surface:true,slots:[contact]};
  }
  return {parts,surface:true};
}

function fireplace(id:string,reuse:Reuse):Look {
  if(id.includes("wall")) return {...reuse("open_arch_fireplace_media"),...wall,wall_y:0.71};
  if(id.includes("electric")) return reuse("open_arch_fireplace");
  const parts:PackPart[]=[
    ...[-0.341,0.341].flatMap(x=>[-0.294,0.294].map(z=>box(x,z,0.016,0.106,0.133,0.132,dark))),
    topBox(0,-0.015,0.109,0.913,0.91,0.826,slate,0.841,0.856),
    box(0,0.443,0.231,0.759,0.096,0.475,dark),box(0,0.492,0.279,0.582,0.014,0.356,"#605f5d"),
    ...[-0.182,-0.013,0.181].map((x,i)=>glow(outline([[x-.07,0.305],[x+.075,.305],[x+.062,.413],[x-.014,i%2?.587:.539],[x-.053,.412]],.499,.002,amber))),
    box(0.326,.498,.449,.057,.003,.1,steel),disk(0,-.17,.878,.293,.276,.119,steel),
  ];
  return {parts,light:"floor"};
}

function bedRoomRecipe(reuse:Reuse):(row:typeof bedroomRows[number])=>Look {
  const aliases:Record<string,string>={
    baby_cot:"open_kids_crib",changing_table:"open_kids_changing_table",bed_bench:"open_dining_bench_140",bench_shoes:"open_dining_shoe_bench",
    clothes_rack:"open_dining_clothes_rail",blanket_box:"open_balcony_cushion_box",bedside_lamp:"open_halloween_orange_lights",
  };
  return ([id,,,size,group,,,light])=>{
    if(aliases[id] && id!=="bedside_lamp")return reuse(aliases[id]!);
    if(group==="bed"||/futon|canopy_bed/.test(id)||id.startsWith("bed_ambient")) {
      const hue=/metal/.test(id)?slate:/upholstered|boxspring/.test(id)?warm:/wood/.test(id)?sage:blue;
      const parts=bed(id,hue);
      return id.includes("ambient")?{light:"strip",parts:[...parts,glow(box(0,.462,.197,.84,.025,.038,"#ffe2b7"))]}:{parts};
    }
    if(id==="sunrise_clock")return {...surface,light:"table",parts:[
      disk(0,0,0.011,0.807,0.851,0.124,dark),
      disk(0,-0.063,0.078,0.964,0.801,0.911,white,"z"),
      glow(disk(0,0.367,0.316,0.753,0.213,0.573,"#ffd897","z")),
      box(0,0.479,0.204,0.426,0.033,0.104,slate),
      ...[-0.106,-0.032,0.034,0.111].map(x=>box(x,0.498,0.234,0.042,0.003,0.052,blue)),
    ]};
    if(light||group==="lamp"||/lamp/.test(id))return fixture(id,id.includes("pendant")?"ceiling":"surface");
    if(/mirror|curtain|rug/.test(id)&&!id.includes("wardrobe"))return ornament(id);
    if(/vanity|dressing/.test(id))return {...endTable("vanity"),parts:[
      ...desk("plain",oak).map(p=>({...p,y:p.y*.524,h:p.h*.524})),
      ...ornament("mirror").parts.map(p=>({...p,y:p.y*.452+.544,h:p.h*.452,z:p.z*.221-.362,d:p.d*.221,w:p.w*.794})),
    ]};
    if(/humidifier|sleep_pad|monitor|pedestal_fan/.test(id))return id.includes("fan")?device("tower_fan"):device(id);
    if(/chair|stool|bench/.test(id))return {parts:seat(id.includes("bench")?"bench":id.includes("stool")?"stool":"arm",warm)};
    const floating=id.includes("floating");
    const count=Math.max(1,Math.min(6,/wardrobe_[2346]$/.test(id)?Number(id.at(-1)):Math.round(size[0]/0.51)));
    const shape=id.includes("mirror")||id.includes("sliding")?"glass":/open|walk_in/.test(id)?"rail":/dresser|nightstand|chest/.test(id)?"drawers":"door";
    const modules=cabinet(count,size[2]<0.9?2:size[2]<1.4?4:5,shape, /^wardrobe_w/.test(id)?warm:oak);
    if(id.includes("light")) return {...modules,light:"table",parts:[...modules.parts,...[0.49,0.863].map(y=>glow(box(0,0.297,y,0.87,0.176,0.019,"#ffe2bd")))]};
    if(id.includes("round")) return {surface:true,parts:[
      disk(0,0,0.019,0.763,0.763,0.122,dark),disk(0,0,0.117,0.913,0.913,0.831,oak),
      disk(0,0,0.921,0.984,0.984,0.075,warm),box(0,0.441,0.457,0.447,0.09,0.298,wood),box(0,0.491,0.604,0.143,0.016,0.043,steel),
    ]};
    return {...modules,...(floating?{...wall,wall_y:0.36}:{}),...(size[2]<1.1?{surface:true}:{})};
  };
}
const bedTerms:[RegExp,string][]=[
  [/single_bed_storage/,"Cama individual con guardado"],[/bed_storage/,"Cama con guardado"],[/bed_ambient/,"Cama con luz ambiental"],[/bed_wood/,"Cama de madera"],
  [/bed_metal/,"Cama metálica"],[/bed_platform/,"Cama con plataforma"],[/upholstered/,"Cama tapizada"],[/boxspring/,"Cama sommier"],[/daybed/,"Diván"],[/futon/,"Futón"],[/canopy_bed/,"Cama con dosel"],[/^bed_\d/,"Cama"],
  [/baby_cot/,"Cuna"],[/changing_table/,"Cambiador"],[/wardrobe_mirror/,"Placard con espejo"],[/corner_wardrobe/,"Placard esquinero"],[/wardrobe_light/,"Placard iluminado"],
  [/sliding/,"Placard con puertas corredizas"],[/wardrobe_[2346]$/,"Placard"],[/wardrobe/,"Placard"],[/walk_in|open_closet/,"Módulo de vestidor abierto"],
  [/dresser_high|tall_dresser|chest_tall/,"Cómoda alta"],[/dresser/,"Cómoda"],[/nightstand_drawer/,"Mesa de luz con cajón"],[/nightstand_slim/,"Mesa de luz angosta"],
  [/nightstand_floating/,"Mesa de luz flotante"],[/nightstand_round/,"Mesa de luz redonda"],[/clothes_rack/,"Perchero de pie"],[/bench_shoes/,"Banco zapatero"],[/bed_bench|bedroom_bench/,"Banco de pie de cama"],
  [/vanity_stool/,"Banquito de tocador"],[/vanity|dressing_table/,"Tocador"],[/standing_mirror/,"Espejo de pie"],[/mirror_wall/,"Espejo de pared"],[/reading_chair/,"Sillón de lectura"],
  [/bedside_touch/,"Luz táctil de mesa de luz"],[/bedside_lamp/,"Lámpara de mesa de luz"],[/sunrise_clock/,"Reloj con luz de amanecer"],[/humidifier/,"Humidificador"],
  [/pedestal_fan/,"Ventilador de pie"],[/pendant/,"Lámpara colgante de dormitorio"],[/sleep_pad/,"Sensor de sueño"],[/air_quality/,"Medidor de calidad de aire"],[/rug/,"Alfombra de dormitorio"],[/curtain/,"Par de cortinas"],[/blanket_box/,"Baúl para mantas"],
];

function kitchenModules(id:string,size:[number,number,number]):Look {
  const w=size[0];
  const upper=id.startsWith("wall");
  const tower=/^tall|corner_tall/.test(id);
  const island=id.includes("island");
  const row= id.startsWith("row");
  const long=row||island;
  const sink=/sink/.test(id)||row;
  const hob=/hob/.test(id)||row;
  const color=upper?warm:island?sage:oak;
  const cols= Math.min(7,Math.max(1,Math.round(w/(long?0.57:0.73))));
  const fronts = /drawer/.test(id)?"drawers":/open|shelf/.test(id)?"open":/glass/.test(id)?"glass":"door";
  const built = cabinet(cols,tower?5:3,fronts,color,/wall_lift/.test(id));
  const z = island?0.024:0;
  const unitHeight = tower||upper?0.967:0.86;
  const anchored=upper?{...wall,wall_y:1.42}:{};
  const parts:PackPart[]=[
    ...built.parts.map(p=>({...p,y:p.y*unitHeight,h:p.h*unitHeight})),
    ...(!upper&&!tower?[topBox(0,z,0.858,0.997,0.991,0.126,white,0.984,0.963)]:[]),
    ...(sink?[
      box(row?-0.22:0,0.019,0.982,row?0.301:0.76,0.639,0.009,steel),
      box(row?-0.22:0,0.055,0.991,row?0.202:0.602,0.441,0.004,glass),
      disk(row?-0.22:0,-0.273,0.983,row?0.028:0.101,0.134,0.017,slate),
    ]:[]),
    ...(hob?[
      box(row?0.23:0.021,-0.009,0.982,row?0.347:0.49,0.653,0.018,dark),
      ...[-0.11,0.11].flatMap(x=>[-0.174,0.174].map(z=>disk(x+(row?0.23:0.021),z,0.998,row?0.081:0.123,0.167,0.002,steel))),
    ]:[]),
    ...(id.includes("corner")?[box(-0.385,-0.073,0.013,0.224,0.837,unitHeight,walnut),box(-0.492,0.02,0.274,0.017,0.234,0.091,steel)]:[]),
    ...(id.includes("seating")||id.includes("bar")?[-0.306,0.303].map(x=>disk(x,0.326,0.17,0.174,0.244,0.506,dark)):[]),
    ...(tower&&/oven|steam|appliance/.test(id)?[
      ...[0.384,0.625].flatMap(y=>[
        box(0,0.469,y,0.891,0.057,0.202,dark),
        box(0,0.498,y+0.026,0.746,0.003,0.137,id.includes("steam")?blue:glass),
        box(0,0.497,y+0.155,0.687,0.005,0.028,steel),
      ]),
    ]:tower&&id.includes("fridge")?[
      ...[0.119,0.561].map(y=>box(0,0.475,y,0.923,0.039,0.398,id.includes("integrated")?oak:white)),
      ...[0.286,0.667].map(y=>box(0.334,0.498,y,0.052,0.003,0.138,steel)),
    ]:[]),
  ];
  return {...anchored, ...(built.slots ? {slots:built.slots}:{}), surface:!tower&&!upper,parts};
}

function kitchenAppliance(id:string,reuse:Reuse):Look {
  if(/hood/.test(id)) return { ...(/island/.test(id)?ceiling:{...wall,wall_y:1.58}),parts:[
    box(0,-0.239,0.362,0.447,0.421,0.631,steel),
    topBox(0,0,0.086,0.992,0.965,0.329,slate,0.802,0.738),
    ...evenly(7,-0.381,0.381,x=>box(x,0.249,0.091,0.035,0.292,0.016,dark)),
  ]};
  if(/^hob/.test(id)) return {...surface,slots:[activity],parts:[
    box(0,0,0.013,0.985,0.987,0.892,dark),
    ...[-0.233,0.232].flatMap(x=>[-0.219,0.212].flatMap(z=>[
      disk(x,z,0.907,0.37,0.357,0.054,steel),disk(x,z,0.961,0.301,0.295,0.012,slate),
    ])),
    go(0.147,0.496,0.491,0.126,0.099),
  ]};
  if(/wine/.test(id))return reuse("open_dining_wine_under");
  if(/stand_mixer|blender/.test(id))return {...surface,slots:[activity],parts:[
    topBox(0,0.012,0.018,0.984,0.931,0.202,rose,0.923,0.86),
    ...(/blender/.test(id)?[topBox(0,-0.04,0.213,0.629,0.638,0.704,glass,0.823,0.791),box(0,-0.04,0.914,0.864,0.859,0.074,dark)]:
      [box(0,-0.338,0.168,0.55,0.146,0.632,rose),loftKitchenHead(),disk(0,0.112,0.219,0.731,0.673,0.314,steel)]),
    go(0.252,0.456,0.104,0.105,0.057),
  ]};
  if(/kettle|rice_cooker/.test(id))return {...surface,slots:[activity],parts:[
    disk(0,0,0.009,0.885,0.891,0.111,dark),disk(0,0,0.112,0.879,0.81,0.611,steel),
    disk(0,-0.03,0.711,0.767,0.756,0.198,white),box(0,-0.341,0.403,0.195,0.249,0.566,dark),
    box(0,0.352,0.701,0.139,0.278,0.101,slate),go(0.163,0.412,0.206,0.139,0.041),
  ]};
  if(id.includes("toaster"))return {...surface,slots:[activity],parts:[
    topBox(0,0,0.006,0.961,0.937,0.941,steel,0.885,0.903),
    ...[-0.184,0.184].map(z=>box(0,z,0.947,0.689,0.114,0.041,dark)),
    box(0.478,0.024,0.661,0.043,0.181,0.064,slate),go(0.268,0.469,0.212,0.111,0.064),
  ]};
  if(/espresso|coffee/.test(id))return {...surface,slots:[activity],parts:[
    box(0,0,0.019,0.988,0.96,0.176,steel),
    box(0,-0.323,0.156,0.917,0.312,0.821,slate),
    topBox(0,-0.031,0.743,0.986,0.925,0.251,steel,0.936,0.866),
    disk(0,0.012,0.65,0.619,0.464,0.109,dark),box(-0.313,0.192,0.657,0.321,0.117,0.081,wood),
    disk(0.085,0.117,0.188,0.308,0.287,0.318,white),go(0.281,0.439,0.832,0.114,0.05),
  ]};
  return machine(id);
}
function loftKitchenHead():PackPart{return topBox(0,0.015,0.672,0.731,0.864,0.324,rose,0.648,0.788);}

function kitchenRecipe(reuse:Reuse):(row:typeof kitchenRows[number])=>Look {
  return ([id,,,size,group,,,light])=>{
    if(light||group==="lamp"||id.includes("pendant")) {
      if(id==="pendant_trio")return reuse("open_dining_lamp_trio");
      if(id==="pendant_linear")return reuse("open_dining_lamp_linear");
      return fixture(id,id.includes("under")?"wall":"ceiling");
    }
    if(/kitchen_bench|chair|bar_stool/.test(id)) {
      if(/bar_stools|set_3/.test(id))return {parts:evenly(3,-0.327,0.329,x=>seat("stool",oak).map(p=>({...p,x:x+p.x*.287,w:p.w*.287}))).flat()};
      return {parts:seat(id.includes("bench")?"bench":id.includes("stool")?"stool":"wood",white)};
    }
    if(/table|round_dining|breakfast_bar/.test(id))return endTable(id);
    if(/herb/.test(id))return plant("herb");
    if(/fruit/.test(id))return {...surface,parts:[
      disk(0,0,0.021,0.97,0.971,0.299,wood),
      ...[-0.221,0,0.227].flatMap((x,i)=>[-0.16,0.169].map(z=>disk(x,z,0.301,0.239,0.239,0.448+i%2*.096,i%2?rose:amber))),
    ]};
    if(/spice|knife|pot_rack|shelf|glass_cabinet|cart/.test(id))return {
      ...cabinet(size[0]>0.75?2:1,3,id.includes("glass")?"glass":"open",oak),...(id.includes("wall")?wall:{})};
    if(/^tall_(oven|fridge|steam|appliance)|^base_|^drawers_|^sink_|^wall_|^tall_|^row_|^island_(?!hood)|^corner_|^oven_hob/.test(id)) return kitchenModules(id,size);
    return kitchenAppliance(id,reuse);
  };
}
const kitchenTerms:[RegExp,string][]=[
  [/^drawer/,"Cajonera de cocina"],[/^base/,"Módulo bajo de cocina"],[/^sink/,"Módulo bajo con pileta"],
  [/^wall_glass/,"Alacena vidriada"],[/^wall_corner/,"Alacena esquinera"],[/^wall_lift/,"Alacena de apertura vertical"],[/^wall_open/,"Alacena abierta"],[/^wall/,"Alacena de cocina"],
  [/corner_base_lemans/,"Módulo bajo esquinero con bandejas"],[/corner_base/,"Módulo bajo esquinero"],[/corner_tall/,"Columna esquinera"],
  [/^row/,"Frente de cocina completo"],[/^island_hob/,"Isla con anafe"],[/^island_bar/,"Isla con barra"],[/^island_seating/,"Isla con asientos"],[/^island_hood/,"Campana de isla"],[/^island/,"Isla de cocina"],
  [/^tall_oven/,"Columna de cocina con horno"],[/^tall_fridge_integrated/,"Columna con heladera integrada"],[/^tall_fridge/,"Columna con heladera"],[/^tall_steam/,"Columna con horno a vapor"],
  [/^tall_appliance/,"Columna con electrodomésticos"],[/^tall_larder_drawers/,"Despensero con cajones"],[/^tall_pantry/,"Despensero alto"],
  [/oven_hob/,"Módulo de horno y anafe"],[/^hob/,"Anafe"],[/dishwasher_integrated/,"Lavavajillas integrado"],[/dishwasher/,"Lavavajillas"],[/oven_builtin/,"Horno compacto empotrado"],
  [/range_cooker/,"Cocina con horno"],[/hood_slanted/,"Campana inclinada"],[/hood_downdraft/,"Campana retráctil"],[/hood_/,"Campana mural"],
  [/fridge_side_by_side/,"Heladera de dos puertas verticales"],[/fridge_french/,"Heladera de puertas francesas"],[/fridge_retro/,"Heladera retro"],[/fridge_under/,"Heladera bajo mesada"],
  [/fridge_/,"Heladera de pie"],[/freezer/,"Congelador vertical"],[/wine_fridge/,"Vinoteca"],[/microwave_builtin/,"Microondas empotrado"],[/microwave/,"Microondas"],
  [/airfryer/,"Freidora de aire"],[/blender/,"Licuadora"],[/espresso/,"Cafetera espresso"],[/rice_cooker/,"Arrocera"],[/water_dispenser/,"Dispenser de agua"],[/coffee_station/,"Estación de café"],[/coffee/,"Cafetera"],
  [/stand_mixer/,"Batidora de pie"],[/kettle/,"Pava eléctrica"],[/toaster/,"Tostadora"],[/^bar_stool_set/,"Conjunto de banquitos altos"],[/^bar_stool_single/,"Banquito alto"],[/^bar_stools/,"Banquitos de barra"],
  [/kitchen_bench/,"Banco de cocina"],[/kitchen_chair/,"Silla de cocina blanca"],[/breakfast_table/,"Mesa redonda de desayuno"],[/breakfast_bar/,"Barra de desayuno"],[/round_dining/,"Mesa redonda para cocina"],[/^high_table/,"Mesa alta"],
  [/long_table|kitchen_table/,"Mesa de cocina"],[/larder_shelf_open|pantry_shelf/,"Estante de despensa"],[/glass_cabinet/,"Vitrina de cocina"],[/kitchen_cart/,"Carrito de cocina"],
  [/pot_rack/,"Colgador de ollas"],[/knife_board/,"Panel para cuchillos"],[/spice/,"Especiero"],[/herb/,"Huerta de aromáticas"],[/fruit/,"Frutera"],
  [/pendant_trio/,"Colgante de tres luces"],[/pendant_linear/,"Colgante lineal"],[/pendant_single/,"Colgante individual"],[/track_spots/,"Riel con focos"],[/under_light/,"Luz bajo alacena"],
];

function livingRecipe(reuse:Reuse):(row:typeof livingRows[number])=>Look {
  const aliases:Record<string,string>={
    table_lamp_ceramic:"open_dining_lamp_dome",air_purifier:"open_kids_purifier",tower_fan:"open_utility_ventilation",
    wood_stove:"open_arch_chimney",dining_bench:"open_dining_bench_140",dining_bench_200:"open_dining_bench_180",
    coat_stand:"open_dining_clothes_rail",vitrine:"open_dining_display_60",
  };
  return ([id,,,size,group,,,light])=>{
    if(aliases[id]&&!["table_lamp_ceramic","wood_stove","tower_fan","vitrine"].includes(id))return reuse(aliases[id]!);
    if(/fireplace|stove/.test(id))return fireplace(id,reuse);
    if(id==="tower_fan")return device("fan");
    if(light||group==="lamp"||/lamp|picture_light|led_shelf/.test(id))return fixture(id,/table_lamp/.test(id)?"surface":/picture|shelf/.test(id)?"wall":"floor");
    if(group==="plant"||/monstera/.test(id))return plant(id);
    if(/smart_speaker/.test(id))return speaker("cylinder");
    if(/tv_|^media_wall|wall_unit_tv/.test(id)) {
      const wallMounted=id.includes("wall");
      const low=cabinet(3,2,"door",oak);
      return {parts:[
        ...low.parts.map(p=>({...p,y:p.y*.338,h:p.h*.338})),
        ...screen(wallMounted?"wall":"stand").parts.map(p=>({...p,y:p.y*.673+.297,h:p.h*.673,x:p.x*.889,w:p.w*.889,z:p.z*.67-.093,d:p.d*.67})),
      ]};
    }
    if(/^piano/.test(id))return {parts:[
      box(0,-0.256,0.109,0.965,0.472,0.887,dark),
      topBox(0,0.056,0.489,0.998,0.825,0.191,walnut,0.983,0.791),
      ...[-0.433,0.433].map(x=>box(x,0.273,0.019,0.073,0.129,0.496,dark)),
      ...evenly(46,-0.457,0.457,x=>box(x,0.313,0.672,0.017,0.281,0.021,white)),
      ...evenly(36,-0.445,0.442,(x,i)=>box(x,-0.012,0.69,0.009,i%4?0.432:0.401,0.024,dark)),
      box(0,0.004,0.724,0.478,0.061,0.176,wood),box(0,0.391,0.028,0.108,0.112,0.049,steel),
    ]};
    if(/rug|pict|mirror|vase|candle/.test(id))return ornament(id);
    if(/divider/.test(id))return {parts:partition(id)};
    if(group==="table"||/side_table|console_table/.test(id))return endTable(id);
    if(group==="sofa"||/sofa|chester|recamiere|corner|pouf|module_|bean_bag/.test(id)){
      const n=id==="u_sofa"?4:id.includes("corner")?3:id.includes("module")||/pouf|bean_bag|recamiere/.test(id)?1:
       Number(id.match(/_(\d)$/)?.[1]??(size[0]>2.5?3:2));
      const tone=id.includes("leather")?"#926449":id.includes("velvet")?rose:id.includes("cord")?warm:id.includes("scandi")?sage:blue;
      return {parts:sofa(n,/pouf|bean_bag/.test(id)?"ottoman":id,tone)};
    }
    if(group==="seating"||/chair|recliner/.test(id))return {
      parts:seat(id,id.includes("velvet")?rose:id.includes("leather")?walnut:id.includes("rattan")?wood: sage),
    };
    const storage=id.includes("vitrine")?"glass":/chest/.test(id)?"drawers":/shelf|cube/.test(id)?"open":"door";
    const match=id.match(/cube_(\d)x(\d)/);
    const cols=match?Number(match[1]):Math.min(5,Math.max(1,Math.round(size[0]/.54)));
    const rows=match?Number(match[2]):size[2]>1.4?5:3;
    return {...cabinet(cols,rows,storage,oak), ...(id.startsWith("wall_shelf")?wall:{})};
  };
}

const livingTerms:[RegExp,string][]=[
  [/sofa_leather/,"Sofá de cuero"],[/sofa_cord/,"Sofá de pana"],[/sofa_modern/,"Sofá moderno"],[/sofa_scandi/,"Sofá escandinavo"],[/sofa_velvet/,"Sofá de terciopelo"],
  [/chesterfield/,"Sofá Chesterfield"],[/sofa_armless/,"Sofá sin apoyabrazos"],[/sofa_bed/,"Sofá cama"],[/sofa_chaise/,"Sofá con chaise longue"],[/u_sofa/,"Sofá en U"],
  [/corner_left/,"Sofá esquinero izquierdo"],[/corner_right/,"Sofá esquinero derecho"],[/corner_sofa/,"Sofá esquinero"],[/sofa_modular/,"Sofá modular"],[/^sofa/,"Sofá"],
  [/module_seat/,"Módulo central de sofá"],[/module_corner/,"Módulo esquinero de sofá"],[/module_chaise/,"Módulo chaise longue"],[/module_ottoman/,"Módulo puf de sofá"],
  [/recamiere/,"Diván"],[/wingback/,"Sillón orejero"],[/recliner/,"Sillón reclinable"],[/bean_bag/,"Puf tipo bolsa"],[/pouf/,"Puf"],
  [/armchair_leather/,"Sillón de cuero"],[/armchair_scandi/,"Sillón escandinavo"],[/armchair_swivel/,"Sillón giratorio"],[/armchair/,"Sillón individual"],[/club_chair/,"Sillón club"],
  [/cocktail_chair/,"Sillón compacto"],[/chair_wood/,"Silla de madera"],[/chair_upholstered/,"Silla tapizada"],[/chair_shell/,"Silla de carcasa"],[/lounge_chair_ottoman/,"Sillón con otomana"],
  [/chair_cantilever/,"Silla en voladizo"],[/chair_velvet/,"Silla de terciopelo"],[/chair_rattan/,"Silla de ratán"],[/rocking_chair/,"Mecedora"],[/dining_bench/,"Banco de comedor"],
  [/coffee_rect/,"Mesa ratona rectangular"],[/coffee_glass/,"Mesa ratona de vidrio"],[/coffee_round/,"Mesa ratona redonda"],[/coffee_table_nest/,"Mesas ratonas nido"],
  [/coffee_oval/,"Mesa ratona ovalada"],[/coffee_marble/,"Mesa ratona de mármol"],[/coffee_lift/,"Mesa ratona elevable"],[/side_table_c/,"Mesa auxiliar en C"],[/side_table_set/,"Conjunto de mesas auxiliares"],
  [/side_table_square/,"Mesa auxiliar cuadrada"],[/side_table/,"Mesa auxiliar"],[/console_table/,"Consola de living"],[/dining_round/,"Mesa redonda de comedor"],[/dining_ext/,"Mesa extensible de comedor"],
  [/dining_white/,"Mesa blanca de comedor"],[/dining_oak/,"Mesa de comedor de roble"],[/^dining/,"Mesa de comedor"],
  [/lowboard/,"Mueble bajo de living"],[/sideboard/,"Aparador de living"],[/highboard/,"Aparador alto"],[/vitrine/,"Vitrina"],[/chest/,"Cómoda"],[/bookshelf_ladder/,"Biblioteca escalera"],
  [/bookshelf_tall/,"Biblioteca alta"],[/bookshelf_wide/,"Biblioteca ancha"],[/cube/,"Estantería de cubos"],[/wall_shelf_set/,"Juego de estantes murales"],[/wall_shelf/,"Estante mural"],
  [/media_wall/,"Mueble multimedia mural"],[/wall_unit_tv/,"Mueble modular con televisor"],[/wall_unit/,"Mueble modular de living"],[/tv_wall/,"Televisor mural con mueble bajo"],[/tv_stand/,"Televisor con mueble"],
  [/wood_stove/,"Estufa a leña"],[/pellet_stove/,"Estufa a pellets"],[/wall_fireplace/,"Hogar mural"],[/fireplace_electric/,"Hogar eléctrico de pie"],
  [/rug_round/,"Alfombra redonda"],[/rug_wool/,"Alfombra de lana"],[/rug/,"Alfombra de living"],[/picture_frame/,"Cuadro decorativo"],[/floor_mirror/,"Espejo de pie"],
  [/vase_set/,"Juego de jarrones"],[/floor_vase/,"Jarrón de piso"],[/candles_set/,"Juego de velas"],[/room_divider/,"Separador de ambientes"],[/piano/,"Piano vertical"],
  [/arc_lamp/,"Lámpara de arco"],[/floor_lamp_tripod/,"Lámpara trípode"],[/picture_light/,"Aplique para cuadros"],[/table_lamp_ceramic/,"Lámpara cerámica de mesa"],[/led_shelf/,"Estante iluminado"],
  [/air_purifier/,"Purificador de aire"],[/tower_fan/,"Ventilador de torre"],[/smart_speaker/,"Parlante inteligente"],[/coat_stand/,"Perchero de pie"],
  [/monstera/,"Monstera"],[/plant_fiddle/,"Ficus lira"],[/plant_palm/,"Palmera"],[/plant_olive/,"Olivo"],[/plant_snake/,"Sansevieria"],[/plant_trio/,"Trío de plantas"],
];

export function interiorsCollections(reuse:Reuse) {
  return [
    ...collection("bedroom","dormitorio abierto",bedroomRows,bedRoomRecipe(reuse),(id,en)=>{
      const count=id.match(/^wardrobe_([2346])$/)?.[1];
      return count?`Placard de ${count} puertas`:labelFrom(id,en,bedTerms);
    }),
    ...collection("kitchen","cocina abierta",kitchenRows,kitchenRecipe(reuse),(id,en)=>labelFrom(id,en,kitchenTerms)),
    ...collection("living","living abierto",livingRows,livingRecipe(reuse),(id,en)=>{
      const cube=id.match(/cube_(\d)x(\d)/);
      if(cube)return `Estantería de cubos ${cube[1]} × ${cube[2]}`;
      const match=id.match(/^sofa(?:_\w+)?_([234])$/);
      if(match)return `${livingTerms.find(([r])=>r.test(id))?.[1]??"Sofá"} de ${match[1]} plazas`;
      return id.startsWith("tv")&&suffix(id)?labelFrom(id,en,livingTerms).replace(" cm"," pulgadas"):labelFrom(id,en,livingTerms);
    }),
  ];
}
