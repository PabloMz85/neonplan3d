import { rows as decoRows } from "./deco-rows.ts";
import { collection, box, disk, topBox, outline, stroke, evenly, glow, oak, wood, walnut, slate, dark, steel, warm, white, sage, blue, amber, rose, wall, surface, type Look, type Reuse, type Point } from "./model.ts";
import { art, cabinet } from "./furniture.ts";
import { device, fixture, screen } from "./equipment.ts";
import { meshSurface, type Triangle, type Vertex } from "../open-shapes.ts";

const green = "#4d7856";
const evergreen = "#3e675a";
const vivid = "#7da15e";
const soil = "#665646";

export function plant(id: string): Look {
  const tree=/tree|oak|lime|birch|maple|fruit|spruce|pine|thuja|yucca|palm|bamboo/.test(id);
  const conifer=/spruce|pine|thuja/.test(id);
  const container=!/^tree_|^shrub|^brush|^hedge/.test(id) || /_pot/.test(id);
  const small=/bonsai|cactus|herb|succulent|hanging|flower_pots/.test(id);
  const succulent=/snake|yucca|cactus/.test(id);
  const flowering=/flower|orchid|peace_lily|fruit/.test(id);
  const palm=/palm/.test(id);
  const height = small?0.31:container?0.23:0.03;
  const bunch=conifer?7:/hedge|group|trough|trio/.test(id)?4:1;
  return {parts:[
    ...(container?[topBox(0,0,0.02,0.537,0.538,height-0.017,/hanging/.test(id)?white:oak,0.693,0.685),
      disk(0,0,height-0.012,0.623,0.627,0.029,soil)]:[]),
    ...evenly(bunch,bunch>1?-0.323:0,bunch>1?0.323:0,(x,j)=>{
      const high=0.986-j%3*0.047;
      if(conifer) return [
        disk(x,0,height,0.081,0.085,0.83-height,wood),
        ...evenly(6,height+0.118,high-0.11,(y,i)=>topBox(x,0,y,0.55*(1-i*.141),0.84*(1-i*.136),0.13,i%2?green:evergreen,0.22*(1-i*.135),0.38*(1-i*.13))),
      ];
      if(tree&&!palm) return [
        disk(x,0,height,0.094,0.104,high-height-0.146,id.includes("birch")?white:wood),
        ...evenly(4,-0.239,0.244,(dx,i)=>{
          const y=high-0.52+i*.091;
          const crown = x + dx * (bunch > 1 ? 0.45 : 1);
          return [
            stroke([x,y-0.112],[crown,y+0.156],i%2?0.174:-0.142,0.051,0.024,wood),
            topBox(crown,i%2?0.197:-0.169,y,0.337,0.511,0.244,i%2?vivid:green,0.205,0.369),
          ];
        }).flat(),
        topBox(x,-0.028,high-0.228,0.429,0.474,0.219,green,0.231,0.238),
        ...(flowering?evenly(6,-0.302,0.299,(dx,i)=>disk(x+dx,0.244,high-0.28+i%3*0.021,0.041,0.041,0.042,rose)):[]),
      ];
      return [
        ...(palm?[disk(x,0,height,0.097,0.102,0.523,wood)]:[]),
        ...evenly(small?9:13,-0.389,0.389,(dx,i)=>{
          const pivot=palm?0.72:height+0.067;
          const y=small?0.641+(i%4)*0.082:palm?0.845+(i%3)*0.062:high-0.03*(i%6);
          const dz=Math.sin(i*2.39)*0.291;
          const w=succulent?0.049:small?0.082:palm?0.112:/monstera|bird_of_paradise/.test(id)?0.142:0.088;
          const tip=x+dx*(bunch>1?0.382:1);
          const ps:Point[]=[[x-0.012,pivot],[x+0.014,pivot],[tip+w*0.67,y-0.065],[tip+w*0.212,y],
            [tip-w*0.23,y-0.01],[tip-w*0.56,y-(succulent?0.108:0.07)]];
          return [
            outline(ps,dz,w*0.489,[green,vivid,sage,evergreen][i%4]!),
            ...(flowering&&i%3===0?[disk(tip,dz+0.051,y-0.033,w*1.12,0.083,0.061,i%2?rose:ivory,"z")]:[]),
            ...(/monstera/.test(id)&&i%4===0?[stroke([tip-w*.28,y-.071],[tip+w*.207,y-.024],dz+w*.259,0.009,0.009,vivid)]:[]),
          ];
        }).flat(),
      ];
    }).flat(),
  ]};
}
const ivory="#e9e3ce";
export function carpet(id: string): Look {
  const round=id.includes("round"), dense=/shaggy|wool/.test(id);
  const tone=/orient|berber/.test(id)?rose:/modern/.test(id)?sage:blue;
  return {parts:[
    round?disk(0,0,0.01,0.998,0.998,0.641,tone):box(0,0,0.007,0.99,0.987,0.641,tone),
    ...(round ? [disk(0,0,0.64,0.894,0.894,0.207,warm),disk(0,0,0.841,0.787,0.787,0.143,tone)] :
      [-0.443,0.443].flatMap(x=>[box(x,0,0.644,0.035,0.934,0.26,warm),box(0,x,0.644,0.927,0.036,0.26,warm)])),
    ...evenly(dense?26:14,-0.366,0.366,(z,i)=>box(0,z,0.653,round?0.69*Math.sqrt(1-(2*z)**2):0.831,dense?0.01:0.02,0.291,i%3?tone:warm)),
    ...(!round?evenly(16,-0.45,0.45,x=>[-0.483,0.483].map(z=>box(x,z,0.014,0.012,0.033,0.55,warm))).flat():[]),
  ]};
}
function curtains(id:string):Look {
  const open=id.includes("open");
  const width=open?0.213:0.966;
  return {...wall,wall_y:id.includes("sill")?0.8:0,parts:[
    disk(0,-0.173,0.936,0.99,0.191,0.051,steel,"x"),
    ...evenly(open?8:22,-0.448,0.448,(x,i)=>box(open?(x<0?-0.475:0.475)+x*(x<0?-1: -1)*width:x,
      0.121+(i%2)*0.18,0.02+i%3*0.01,open?0.031:0.048,0.308,0.909,i%2?warm:oak)),
  ]};
}
export function ornament(id:string): Look {
  if(/rug|carpet/.test(id)) return carpet(id);
  if(/mirror|frame|gallery|art/.test(id)) return { ...wall, parts:art(id) };
  if(/curtain|drapes/.test(id)) return curtains(id);
  if(/clock/.test(id)) return {...wall,parts:[
    disk(0,-0.008,0.012,0.988,0.965,0.977,walnut,"z"),disk(0,0.458,0.074,0.859,0.077,0.855,warm,"z"),
    ...evenly(12,0,11,i=>{const a=i*Math.PI/6;return disk(0.351*Math.cos(a),0.493,0.489+0.351*Math.sin(a),0.029,0.013,0.029,dark,"z");}),
    stroke([0,0.5],[-0.194,0.607],0.5,0.001,0.029,slate),stroke([0,0.5],[0.116,0.771],0.5,0.001,0.02,dark),
  ]};
  if(/books|ladder|shelf/.test(id)) return cabinet(1,4,"open",oak);
  if(/pillows|blanket/.test(id)) return {parts:[-0.24,0.238].map((x,i)=>topBox(x,i?0.177:-0.148,0.062,0.508,0.718,0.91,i?warm:rose,0.401,0.56))};
  if(/basket/.test(id)) return {parts:[-0.247,0.247].flatMap((x,i)=>[
    topBox(x,0,0.021,0.383,0.629,0.914,i?warm:wood,0.459,0.849),
    ...evenly(9,0.132,0.897,y=>box(x,0.336,y,0.394,0.077,0.036,oak)),
  ])};
  if(/vase|tulip|candle/.test(id)) {
    const candles=/candle/.test(id);
    return {...surface,parts:[
      box(0,0,0.019,0.975,0.847,0.09,walnut),
      ...[-0.231,0.014,0.233].flatMap((x,i)=>{
        const h=candles?0.411+i*0.089:0.51+i*0.109;
        return [disk(x,0,0.103,0.287,0.342,h,i%2?blue:warm),disk(x,0,0.101+h,0.173,0.241,0.064,oak),
          ...(candles?[disk(x,0,0.166+h,0.071,0.082,0.093,amber)]:
            [stroke([x,0.139+h],[x+(i-1)*0.062,0.991],0.006,0.076,0.026,sage),
              disk(x+(i-1)*0.06,0.04,0.931,0.134,0.148,0.06,rose)]),
        ];
      }),
    ]};
  }
  return plant(id);
}

export function pergola(id: string): Look {
  const shed=/shed|playhouse/.test(id), clear=/greenhouse/.test(id), cloth=/sail|awning/.test(id), solid=shed||/pavilion/.test(id);
  const peak=solid||clear;
  const y=peak?0.748:0.9;
  return {parts:[
    ...[-0.46,0.46].flatMap(x=>[-0.451,0.451].map(z=>box(x,z,0.009,0.066,0.083,y,cloth?steel:wood))),
    ...[-0.454,0.454].flatMap(t=>[box(t,0,y-0.015,0.093,0.98,0.048,walnut),box(0,t,y-0.022,0.987,0.079,0.047,walnut)]),
    ...(peak?[
      ...[-0.463,0.463].flatMap(z=>[stroke([-0.471,y],[0,0.974],z,0.075,0.034,wood),stroke([0,0.974],[0.471,y],z,0.075,0.034,wood)]),
      ...[-1,1].map(s=>{
        const a:Vertex=[0,0.975,-0.485],b:Vertex=[0,0.975,0.485],c:Vertex=[s*0.497,y,0.485],d:Vertex=[s*0.497,y,-0.485];
        const triangles:Triangle[]=[[a,b,c],[a,c,d]];
        return meshSurface(triangles,clear?"#abc5bc":s>0?wood:walnut);
      }),
    ]:cloth?[meshSurface([[[-0.48,y,-0.48],[0.48,y,0.48],[-0.48,y,0.48]],[[-0.48,y,-0.48],[0.48,y,-0.48],[0.48,y,0.48]]],warm)]:
      evenly(id.includes("lamella")?13:7,-0.453,0.453,x=>box(x,0,y,0.037,0.992,0.078,oak))),
    ...(shed?[
      box(0,-0.444,0.019,0.926,0.079,y,wood),
      ...[-0.452,0.452].map(x=>box(x,0,0.022,0.076,0.897,y,wood)),
      ...[-0.349,0.349].map(x=>box(x,0.446,0.022,0.234,0.077,y,oak)),
      box(0,0.462,0.034,0.474,0.068,y-0.098,walnut),
      box(0.164,0.497,0.371,0.062,0.006,0.093,steel),
    ]:clear?[
      ...[-0.459,0.459].flatMap(x=>evenly(4,0.105,y-0.056,yy=>box(x,0,yy,0.036,0.951,0.024,steel))),
      box(0,0.015,0.101,0.947,0.929,0.027,wood),box(0,-0.271,0.321,0.859,0.357,0.04,wood),
    ]:[]),
  ]};
}

const decoNames: [RegExp,string][] = [
  [/monstera/,"Monstera"],[/fig/,"Ficus lira"],[/olive/,"Olivo"],[/palm_kentia/,"Palmera kentia"],[/palm_areca/,"Palmera areca"],
  [/snake/,"Sansevieria"],[/rubber/,"Ficus de caucho"],[/peace_lily/,"Espatifilo"],[/yucca/,"Yuca"],[/bird_of_paradise/,"Ave del paraíso"],[/bamboo/,"Bambú"],[/cactus/,"Trío de cactus"],
  [/bonsai/,"Bonsái"],[/hanging/,"Planta colgante"],[/herb/,"Jardinera de aromáticas"],[/orchid/,"Orquídea"],[/grow_shelf/,"Estante de cultivo"],[/plant_sensor/,"Sensor de planta"],
  [/rug_modern/,"Alfombra moderna"],[/rug_berber_round/,"Alfombra bereber redonda"],[/rug_berber/,"Alfombra bereber"],[/rug_orient/,"Alfombra oriental"],
  [/rug_shaggy_round/,"Alfombra redonda de pelo largo"],[/rug_shaggy/,"Alfombra de pelo largo"],[/drapes_floor_open/,"Cortinas largas abiertas"],
  [/drapes_floor_closed/,"Cortinas largas cerradas"],[/drapes_sill_open/,"Cortinas cortas abiertas"],[/drapes_sill_closed/,"Cortinas cortas cerradas"],
  [/art_frame/,"Cuadro decorativo"],[/gallery/,"Galería de cuadros"],[/mirror_round/,"Espejo redondo"],[/mirror_arch/,"Espejo arqueado"],[/mirror_rect/,"Espejo rectangular"],
  [/wall_shelf/,"Estante mural decorativo"],[/wall_clock/,"Reloj de pared"],[/vase_floor/,"Jarrón de piso con ramas"],[/vase_tulips/,"Jarrón con tulipanes"],[/candle_tray/,"Bandeja de velas"],
  [/books/,"Pila de libros"],[/basket/,"Juego de canastos"],[/pillows/,"Almohadones decorativos"],[/blanket_ladder/,"Escalera para mantas"],[/lantern_floor/,"Farol de piso"],
  [/terrarium/,"Terrario de plantas"],[/photo_frame_digital/,"Marco digital"],[/aroma/,"Difusor de aromas"],[/aquarium/,"Acuario decorativo"],
  [/fairy/,"Guirnalda de luces"],[/candles_led/,"Velas LED"],[/floor_lamp_rattan/,"Lámpara de pie de ratán"],[/floor_lamp_globe/,"Lámpara de pie con globo"],
  [/floor_lamp_paper/,"Lámpara de pie de papel"],[/mushroom/,"Lámpara de mesa tipo hongo"],[/table_lamp_globe/,"Lámpara de mesa con globo"],
  [/drum/,"Lámpara de mesa con pantalla cilíndrica"],[/banker/,"Lámpara de escritorio estilo banquero"],
];
function decoLabel(id:string,en:string):string {
  const base=decoNames.find(([rule])=>rule.test(id))?.[1]??en;
  const dims=id.match(/_(\d+(?:_\d+)?)$/)?.[1];
  return base+(dims?` de ${dims.replace("_"," × ")} ${id.includes("aquarium")?"l":"cm"}`:
    id.endsWith("_s")?" chica":id.endsWith("_m")?" mediana":id.endsWith("_l")?" grande":"");
}
export function decorCollection(reuse:Reuse) {
  return collection("decor","decoración abierta",decoRows,([id,,,,group,,,light])=>{
    if(id.startsWith("aquarium")) return reuse(id.endsWith("240")?"open_pet_aquarium_cabinet":"open_pet_aquarium");
    if(id==="terrarium_plants") return reuse("open_pet_terrarium");
    if(id==="photo_frame_digital") return screen("tablet");
    if(id==="plant_sensor"||id==="aroma_diffuser") return device(id);
    if(id==="plant_grow_shelf") return {...cabinet(1,4,"open",wood),light:"table",parts:[...cabinet(1,4,"open",wood).parts,glow(box(0,.27,.831,.84,.127,.022,"#fbd0d9"))]};
    if(light||group==="lamp") return id==="fairy_lights"?reuse("open_balcony_string_lights") : fixture(id,id.startsWith("table")||id.includes("candles")?"surface":"floor");
    return id.startsWith("plant")?plant(id):ornament(id);
  },decoLabel);
}
