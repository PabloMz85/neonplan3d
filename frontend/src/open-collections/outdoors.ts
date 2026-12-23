import { rows as gardenRows } from "./garden-rows.ts";
import { rows as bathRows } from "./bath-rows.ts";
import { cabinet, desk, hangingVanity, partition, seat, sofa } from "./furniture.ts";
import { carpet, ornament, pergola, plant } from "./decor.ts";
import { device, fixture, machine } from "./equipment.ts";
import { collection, box, disk, topBox, outline, side, evenly, go, glow, oak, wood, slate, dark, glass, steel, warm, white, sage, blue, amber, rose, wall, activity, type Look, type Reuse } from "./model.ts";

function grill(id: string): Look {
  const kettle=id.includes("kettle"); const block=id.includes("kitchen");
  const count=id.endsWith("_2")?2:id.endsWith("_3")?3:4;
  if(id.includes("sink")) return hangingVanity(2,false);
  if(id.includes("fridge")) return machine("fridge_under");
  return {parts:[
    ...[-0.347,0.347].flatMap(x=>[-0.327,0.329].map(z=>box(x,z,0.02,0.081,0.109,0.669,dark))),
    box(0,0,0.192,0.813,0.785,0.05,steel),
    ...(block?[box(0,0.01,0.031,0.987,0.957,0.941,oak),box(0,0.48,0.118,0.866,0.045,0.441,steel)]:[]),
    ...(kettle?[
      disk(0,0,0.518,0.734,0.734,0.121,dark),disk(0,0,0.631,0.913,0.912,0.134,slate),
      disk(0,0,0.765,0.761,0.761,0.12,dark),disk(0,0,0.878,0.493,0.493,0.064,slate),
      box(0,0,0.94,0.214,0.112,0.055,steel),
    ]:[
      topBox(0,0,0.585,0.941,0.895,0.228,steel,0.894,0.872),
      topBox(0,-0.052,0.793,0.836,0.749,0.201,dark,0.659,0.562),
      box(0,0.369,0.855,0.569,0.089,0.036,steel),
      box(0,0.457,0.674,0.887,0.087,0.112,dark),
      ...evenly(count,-0.307,0.306,x=>disk(x,0.496,0.69,0.087,0.008,0.062,steel,"z")),
    ]),
  ]};
}

function shelterToy(id: string, reuse:Reuse): Look {
  if(id.includes("playhouse")) return pergola("playhouse");
  if(id.includes("sandbox")) return {parts:[
    box(0,0,0.02,0.984,0.984,0.261,"#d8bd8c"),
    ...[-0.449,0.449].flatMap(t=>[box(t,0,0.182,0.095,0.99,0.803,wood),box(0,t,0.182,0.926,0.095,0.802,wood)]),
    ...[-0.28,0.275].map(x=>disk(x,0.125,0.275,0.148,0.148,0.267,x<0?rose:blue)),
  ]};
  if(id.includes("trampoline")) return {parts:[
    ...evenly(6,0,5,i=>disk(.374*Math.cos(i*Math.PI/3),.374*Math.sin(i*Math.PI/3),.012,.055,.055,.224,steel)),
    disk(0,0,0.206,0.986,0.986,0.111,blue),disk(0,0,0.309,0.826,0.826,0.02,dark),
    ...evenly(8,0,7,i=>{
      const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
      const x=Math.cos(a)*.458,z=Math.sin(a)*.458;
      const x1=Math.cos(b)*.458,z1=Math.sin(b)*.458;
      return [disk(x,z,.253,.03,.03,.729,steel),{...box((x+x1)/2,(z+z1)/2,.949,Math.hypot(x1-x,z1-z),.034,.024,dark),rot:Math.atan2(z1-z,x1-x)*180/Math.PI}];
    }).flat(),
  ]};
  if(id.includes("tower")) return reuse("open_kids_loft_slide");
  return {parts:[
    ...[-0.432,0.432].flatMap(x=>[side([-0.444,0.025],[0,0.953],x,0.073,0.045,wood),side([0.444,0.025],[0,0.953],x,0.073,0.045,wood)]),
    box(0,0,0.94,0.981,0.095,0.058,wood),
    ...evenly(id.includes("bench")?1:2,-0.227,0.227,x=>[
      box(x,0,0.292,id.includes("bench")?0.734:0.328,0.293,0.072,oak),
      ...[-1,1].map(s=>disk(x+s*(id.includes("bench")?.322:.134),0,0.35,0.013,0.017,0.591,steel)),
      ...(id.includes("bench")?[box(x,-0.121,0.344,0.739,0.063,0.184,wood)]:[]),
    ]).flat(),
  ]};
}
function gardenLabel(id:string,en:string):string {
  const n=id.match(/_(\d+)$/)?.[1];
  const terms:[RegExp,string][]=[
    [/outdoor_kitchen_sink/,"Pileta de cocina exterior"],[/outdoor_kitchen_fridge/,"Heladera de cocina exterior"],[/outdoor_kitchen/,"Módulo de cocina exterior"],
    [/gas_grill/,"Parrilla a gas"],[/kettle_grill/,"Parrilla redonda de carbón"],[/pellet_smoker/,"Ahumador a pellets"],
    [/lounge_corner/,"Sofá exterior esquinero"],[/lounge_sofa/,"Sofá exterior"],[/lounge_chair/,"Sillón exterior"],[/lounge_table/,"Mesa baja exterior"],[/lounge_set/,"Conjunto de terraza"],
    [/garden_dining/,"Comedor de jardín"],[/sun_lounger/,"Reposera"],[/deck_chair/,"Silla de playa"],[/hanging_chair/,"Sillón colgante"],[/parasol_cantilever/,"Sombrilla de brazo lateral"],[/parasol/,"Sombrilla"],
    [/pergola_lamella/,"Pérgola de lamas"],[/pergola/,"Pérgola"],[/pavilion/,"Gazebo"],[/greenhouse_large/,"Invernadero grande"],[/greenhouse/,"Invernadero"],
    [/raised_bed/,"Huerta elevada"],[/hot_tub/,"Jacuzzi exterior"],[/fire_bowl/,"Brasero"],[/fire_pit/,"Fogón"],[/garden_shed_small/,"Cobertizo chico"],[/garden_shed/,"Cobertizo"],
    [/sprinkler/,"Aspersor"],[/irrigation/,"Válvula de riego"],[/rain_barrel/,"Barril de agua de lluvia"],[/hammock/,"Hamaca"],[/swing_bench/,"Banco hamaca"],[/awning/,"Toldo"],[/shade_sail/,"Vela de sombra"],
    [/compost/,"Compostera"],[/outdoor_shower/,"Ducha exterior"],[/robot_mower/,"Robot cortacésped con base"],[/fence_privacy/,"Cerco de privacidad"],
    [/garden_torch/,"Antorcha de jardín"],[/garden_lantern/,"Farol de jardín"],[/garden_bollard/,"Baliza de jardín"],[/garden_spot/,"Foco de jardín"],[/string_lights/,"Guirnalda exterior"],
    [/play_tower/,"Torre de juegos"],[/trampoline/,"Cama elástica"],[/swing_set/,"Juego de hamacas"],[/sandbox/,"Arenero de juegos"],[/playhouse/,"Casita de juegos"],
    [/flower_pots/,"Macetas con flores"],[/tree_oak/,"Roble"],[/tree_lime/,"Tilo"],[/tree_birch/,"Abedul"],[/tree_maple/,"Arce"],[/tree_fruit/,"Árbol frutal"],
    [/tree_spruce/,"Abeto"],[/tree_pine/,"Pino"],[/tree_thuja/,"Tuya"],[/shrub_flowering/,"Arbusto con flores"],[/shrub/,"Arbusto"],[/brush/,"Matorral"],[/tree_group/,"Grupo de árboles"],
    [/hedge/,"Seto"],[/planter_trough/,"Jardinera rectangular"],[/olive/,"Olivo en maceta"],[/palm/,"Palmera de jardín"],[/boxwood/,"Boj redondo"],[/patio_heater/,"Estufa para terraza"],
  ];
  const name=terms.find(([r])=>r.test(id))?.[1]??en;
  return n?name+(/garden_dining/.test(id)?` para ${n} personas`:/gas_grill/.test(id)?` de ${n} quemadores`:/lounge_sofa/.test(id)?` de ${n} plazas`:` de ${n} cm`):name;
}

function gardenRecipe(reuse:Reuse): (row: typeof gardenRows[number])=>Look {
  const aliases:Record<string,string>={
    parasol:"open_balcony_parasol",parasol_cantilever:"open_balcony_half_parasol",awning:"open_balcony_side_awning",
    string_lights:"open_balcony_string_lights",patio_heater:"open_balcony_heater_stand",
    lounge_table:"open_balcony_lounge_table",lounge_sofa_2:"open_balcony_lounge",
    lounge_corner:"open_balcony_lounge_corner",
  };
  return ([id,,,size,group,,,light])=>{
    if(aliases[id]) return reuse(aliases[id]!);
    if(light) return fixture(id,"floor");
    if(group==="plant") return plant(id);
    if(group==="kids"||id.includes("swing_bench")) return shelterToy(id,reuse);
    if(/grill|smoker|outdoor_kitchen/.test(id)) return grill(id);
    if(/pergola|greenhouse|shed|pavilion|sail/.test(id)) return pergola(id);
    if(/fence/.test(id)) return {parts:partition(id)};
    if(id.startsWith("raised_bed")) return reuse("open_balcony_raised_planter");
    if(id==="lounge_chair") return {parts:seat("lounge",sage)};
    if(id==="lounge_set") return {parts:[
      ...sofa(2,"modern",sage).map(p=>({...p,z:p.z*.48-0.244,d:p.d*.48})),
      ...[-0.352,0.352].flatMap(x=>seat("lounge",sage).map(p=>({...p,x:x+p.x*.269,z:p.z*.373+0.274,w:p.w*.269,d:p.d*.373}))),
      ...desk("plain",oak).map(p=>({...p,x:p.x*.351,w:p.w*.351,z:p.z*.329+0.209,d:p.d*.329,y:p.y*.459,h:p.h*.459})),
    ]};
    if(id==="robot_mower_station") return {slots:[activity],parts:[
      box(0,-0.109,0.024,0.989,0.778,0.095,slate),box(0,-0.414,0.105,0.823,0.122,0.846,dark),
      topBox(0,0.107,0.109,0.793,0.695,0.562,sage,0.693,0.542),
      ...[-0.389,0.389].map(x=>disk(x,0.083,0.091,0.119,0.287,0.243,dark,"x")),
      box(0,0.041,0.628,0.418,0.292,0.139,slate),go(0.071,0.204,0.698,0.113,0.035),
    ]};
    if(id==="outdoor_shower") return shower("outdoor",size);
    if(/hot_tub/.test(id)) return tub("round",true);
    if(/sprinkler|irrigation/.test(id)) return {slots:[activity],parts:[
      disk(0,0,0.01,0.88,0.88,0.152,slate),disk(0,0,0.163,0.238,0.238,0.47,dark),
      disk(0,0,0.562,0.78,0.19,0.141,steel,"x"),
      ...[-0.337,0.337].map(x=>side([-0.135,0.648],[0.229,0.937],x,0.046,0.049,blue)),go(0.13,0.138,0.483,0.149,0.057),
    ]};
    if(/fire/.test(id)) return {parts:[
      disk(0,0,0.018,0.61,0.61,0.224,dark),disk(0,0,0.219,0.964,0.964,0.224,slate),
      ...[-0.19,0.129].map((x,i)=>outline([[x-0.09,0.422],[x+0.096,0.422],[x+0.083,0.647],[x-0.021,i?0.952:0.848],[x-0.077,0.655]],0.073,0.172,amber)),
    ]};
    if(/rain_barrel|compost/.test(id)) return {parts:[
      disk(0,0,0.029,0.881,0.881,0.887,sage),...evenly(6,0.08,0.842,y=>disk(0,0,y,0.938,0.938,0.034,slate)),
      disk(0,0,0.902,0.991,0.991,0.078,dark),box(0.121,0.449,0.194,0.13,0.098,0.102,steel),
    ]};
    if(/garden_dining/.test(id)) {
      const pairs=Number(id.split("_").at(-1))/2;
      const chairWidth=Math.min(0.47/size[0],0.84/pairs);
      const chairDepth=0.45/size[1];
      const topDepth=0.65/size[1];
      return {parts:[
        topBox(0,0,0.781,0.98,topDepth,0.049,oak,0.965,topDepth*0.98),
        ...[-0.426,0.426].flatMap(x=>[-0.42,0.42].map(z=>box(x,z*topDepth,0.01,0.056,0.056,0.773,wood))),
        ...[-1,1].flatMap(side=>evenly(pairs,-0.48+0.48/pairs,0.48-0.48/pairs,x=>
          seat("wood",wood).map(part=>({
            ...part,x:x+side*part.x*chairWidth,z:side*(-0.355+part.z*chairDepth),
            w:part.w*chairWidth,d:part.d*chairDepth,
            ...(part.rot === undefined ? {} : {rot:part.rot*side}),
          })),
        ).flat()),
      ]};
    }
    if(/lounger|deck_chair|hammock|hanging_chair/.test(id)) return {parts:[
      ...[-0.405,0.405].flatMap(x=>[side([-0.426,.052],[0.443,.103],x,0.079,0.056,wood),side([-0.345,.11],[-0.267,.793],x,0.056,0.052,wood)]),
      side([-0.253,.77],[-0.073,.251],0,.878,.081,sage),
      side([-0.073,.258],[.441,.213],0,.873,.069,blue),
      box(0,-.224,.642,.519,.097,.132,warm),
    ]};
    return {parts:sofa(3,"corner_left",sage)};
  };
}

function tub(kind:string, whirlpool=false):Look {
  const round=/oval|round|free/.test(kind);
  const corner=kind.includes("corner");
  const bowl=[
    ...(round?[disk(0,0,0.099,0.995,0.979,0.154,white),disk(0,0,0.249,0.768,0.726,0.05,glass)]:
      [topBox(0,0,0.044,0.906,0.852,0.411,white,0.976,0.951),box(0,0,0.45,0.788,0.709,0.018,glass)]),
    ...evenly(round?16:12,0,round?15:11,i=>{
      const n=round?16:12,a=i*Math.PI*2/n;
      const x=Math.cos(a)*(corner?0.38:0.426), z=Math.sin(a)*0.433;
      return {...box(x,z,round?0.211:0.429,0.104,round?0.181:0.191,round?0.457:0.362,white),rot:a*180/Math.PI};
    }),
    disk(0,-0.206,round?0.305:0.478,0.067,0.107,0.017,steel),
    disk(-0.233,-0.354,0.591,0.072,0.13,0.241,steel),
    box(-0.233,-0.221,0.805,0.067,0.326,0.068,steel),
  ];
  return { ...(whirlpool?{slots:[activity]}:{}),parts:[
    ...bowl,
    ...(whirlpool?[go(-0.268,0.414,0.661,0.149,0.07),...[-0.265,0.264].map(x=>disk(x,0.299,0.582,0.102,0.081,0.082,steel,"z"))]:[]),
  ] };
}

function shower(kind:string,size:[number,number,number]):Look {
  const outdoor=kind.includes("outdoor"), tray=kind.includes("tray"), round=kind.includes("round"), walk=/walk|niche/.test(kind);
  return {parts:[
    topBox(0,0,0.003,0.993,0.994,tray?0.839:0.049,white,0.965,0.968),
    box(0,0,tray?0.836:0.05,0.831,0.835,tray?0.043:0.008,glass),
    disk(0,0.179,tray?0.877:0.056,0.11,0.114,tray?0.051:0.009,steel),
    ...(!tray?[
      ...(outdoor?[]:[
        ...[-0.461,0.461].map(x=>box(x,0,0.051,0.047,0.922,0.935,steel)),
        box(0,-0.449,0.054,0.913,0.057,0.917,glass),
        ...(!walk?[box(0,0.447,0.064,round?0.822:0.91,0.038,0.861,glass),box(0.349,0.476,0.386,0.037,0.048,0.134,steel)]:[]),
        ...[-0.451,0.451].map(x=>box(x,0,0.943,0.069,0.946,0.048,steel)),
      ]),
      disk(-0.211,-0.329,0.352,0.037,0.045,0.596,steel),
      box(-0.211,-0.19,0.929,0.049,0.285,0.027,steel),
      disk(-0.211,-0.044,0.908,Math.min(0.31,0.24/size[0]),0.229,0.034,steel),
      box(-0.21,-0.35,0.458,0.177,0.102,0.064,steel),
    ]:[]),
  ]};
}

function toilet(id:string):Look {
  const hung=/wall/.test(id), bidet=/bidet/.test(id), urinal=/urinal/.test(id);
  return { ...(hung||urinal?{...wall,wall_y:urinal?0.44:0.14}:{}),parts:[
    ...(hung?[]:[disk(0,-0.102,0.019,0.599,0.617,0.358,white)]),
    topBox(0,urinal?0.041:0.151,0.308,0.817,0.645,0.341,white,0.901,0.712),
    disk(0,0.148,0.606,0.943,0.693,0.117,white),
    disk(0,0.156,0.717,0.718,0.495,0.021,glass),
    ...(bidet?[disk(-0.172,-0.129,0.706,0.097,0.091,0.239,steel),box(-0.169,-0.043,0.905,0.061,0.167,0.043,steel)]:
      [topBox(0,-0.361,0.408,0.816,0.274,0.584,white,0.772,0.244),disk(0,-0.36,0.989,0.092,0.103,0.011,steel)]),
  ]};
}

function bathRecipe(reuse:Reuse):(row:typeof bathRows[number])=>Look {
  const aliases:Record<string,string>={
    laundry_basket:"open_utility_basket",sauna:"open_fitness_sauna_small",bath_fan:"open_utility_ventilation",
    washer_dryer_combo:"open_balcony_washer_dryer",bath_laundry:"open_utility_laundry_tower",
  };
  return ([id,,,size,group,,,light])=>{
    if(aliases[id])return reuse(aliases[id]!);
    if(/towel_radiator|towel_heater/.test(id)) return reuse("open_utility_radiator");
    if(/^(vanity|double_vanity|pedestal_basin)/.test(id)) return hangingVanity(size[0]>1.35?3:size[0]>0.77?2:1,id.includes("wall"));
    if(/tub|whirlpool/.test(id))return tub(id,id.includes("whirlpool"));
    if(/^(wc|wall_wc|bidet|urinal)/.test(id))return toilet(id);
    if(id==="rain_shower_led") return {...wall,wall_y:1.75,light:"wall",parts:[
      disk(0,-0.34,0.039,0.163,0.229,0.779,steel),box(0,0.017,0.784,0.083,0.912,0.11,steel),
      disk(0,0.384,0.37,0.831,0.229,0.443,slate),
      ...evenly(9,-0.33,0.33,x=>glow(box(x,0.391,0.369,0.034,0.199,0.032,"#b5eff6"))),
    ]};
    if(/shower/.test(id))return shower(id,size);
    if(/mirror_cabinet/.test(id))return {...cabinet(size[0]>0.8?2:1,2,"glass",white),...wall};
    if(/mirror/.test(id))return light?reuse("open_dining_mirror_lit"):{...wall,parts:ornament(id).parts};
    if(group==="plant"||id.includes("plant"))return plant("peace_lily_m");
    if(id.includes("rug"))return carpet("shaggy");
    if(/washer/.test(id))return machine("washer");
    if(id.includes("scale"))return {...device("meter"),mount:"floor"};
    if(id.includes("towel_rail"))return {...wall,parts:[
      ...[-0.448,0.448].map(x=>box(x,-0.217,0.441,0.095,0.544,0.201,steel)),
      disk(0,0.171,0.492,0.982,0.135,0.071,steel,"x"),
      box(0.101,0.269,0.022,0.49,0.139,0.621,blue),
    ]};
    return cabinet(size[0]>=0.69?2:1,3,/shelf|open/.test(id)?"open":"door",oak);
  };
}
const bathNames:[RegExp,string][]=[
  [/bath_mirror_led/,"Espejo de baño iluminado"],[/mirror_cabinet/,"Botiquín con espejo"],[/mirror_round/,"Espejo redondo de baño"],[/mirror_rect/,"Espejo rectangular de baño"],
  [/vanity_double|double_vanity/,"Vanitory doble"],[/vanity_wall/,"Vanitory suspendido"],[/vanity_bowl/,"Vanitory con bacha de apoyo"],[/vanity/,"Vanitory de baño"],
  [/built_in_tub/,"Bañera empotrada"],[/corner_tub_asym/,"Bañera esquinera asimétrica"],[/corner_tub|tub_corner/,"Bañera esquinera"],
  [/oval_free|freestanding_tub/,"Bañera exenta ovalada"],[/^tub/,"Bañera"],[/shower_toilet/,"Inodoro con bidé integrado"],[/wc_rimless/,"Inodoro sin borde"],
  [/wc_wall|wall_wc/,"Inodoro suspendido"],[/wc_standing/,"Inodoro de pie"],[/^bidet/,"Bidé"],[/urinal/,"Mingitorio"],[/pedestal_basin/,"Lavatorio con pedestal"],
  [/rain_shower_led/,"Ducha de lluvia con LED"],[/walkin|walk_in/,"Ducha abierta"],[/shower_tray/," Plato de ducha"],[/shower_corner|shower_round/,"Ducha esquinera"],[/shower_niche/,"Ducha de nicho"],[/^shower/,"Cabina de ducha"],
  [/towel_radiator/,"Toallero radiador"],[/towel_heater/,"Toallero calefactor"],
  [/tall_cabinet|bath_tall/,"Armario alto de baño"],[/mid_cabinet/,"Armario mediano de baño"],[/bath_base_open/,"Mueble bajo abierto"],[/bath_shelf/,"Estante de baño"],[/ladder_shelf/,"Estante escalera"],
  [/towel_rail/,"Barra toallero"],[/sauna/,"Sauna interior"],[/whirlpool/,"Hidromasaje interior"],[/washer_cabinet/,"Armario para lavarropas"],[/washer_dryer/,"Lavarropas con secado"],[/washer_bath/,"Lavarropas de baño"],
  [/laundry_basket/,"Canasto de ropa"],[/bath_plant|plant_shelf/,"Planta de baño"],[/bath_fan/,"Extractor de baño"],[/bath_laundry/,"Torre de lavado de baño"],[/bath_scale/,"Balanza de baño"],[/bath_rug/,"Alfombra de baño"],
];
function bathLabel(id:string,en:string):string {
  const label=bathNames.find(([rule])=>rule.test(id))?.[1]??en;
  const n=id.match(/_(\d+(?:_\d+)?)$/)?.[1];
  return n?`${label} de ${n.replace("_"," × ")} cm`:label;
}
export function outdoorsCollections(reuse:Reuse) {
  return [
    ...collection("garden","jardín abierto",gardenRows,gardenRecipe(reuse),gardenLabel),
    ...collection("bath","baño abierto",bathRows,bathRecipe(reuse),bathLabel),
  ];
}
