import { rows as stairRows } from "./stairs-rows.ts";
import { rows as kitRows } from "./cabinet_kit-rows.ts";
import { cabinet } from "./furniture.ts";
import { collection, box, disk, outline, stroke, side, evenly, glow, oak, wood, walnut, dark, glass, steel, warm, wall, type Look, type PackPart, type Point } from "./model.ts";

function planPolygon(points: Point[], y: number, height: number, color: string): PackPart {
  const part=outline(points,0,height,color);
  return {...part,axis:"y",y,z:part.y+part.h/2,d:part.h,h:height};
}
const rect = (x0:number,x1:number,z0:number,z1:number):Point[]=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];

function stairRecipe([id,,,size]: typeof stairRows[number]): Look {
  const wooden = /wood/.test(id);
  const isGlass = /glass/.test(id);
  const outdoor = /^outdoor/.test(id);
  const metal = /steel|metal/.test(id);
  const color = isGlass?glass:metal?steel:wooden?oak:outdoor||id.includes("concrete")?"#b5b3aa":wood;
  if (/^railing|^handrail/.test(id)) {
    const isHand=id.includes("handrail");
    return { ...(isHand?{...wall,wall_y:0.88}:{}), ...(id.endsWith("_led")?{light:"strip" as const}:{}), parts:[
      box(0,0,isHand?0.36:0.93,0.996,0.91,isHand?0.629:0.07,color),
      ...evenly(isHand?3:7,-0.464,0.464,x=>box(x,-0.042,0.02,isHand?0.044:0.032,0.781,isHand?0.49:0.929,metal?dark:color)),
      ...(isGlass?[box(0,0.012,0.082,0.899,0.229,0.779,glass),stroke([-0.404,0.181],[0.393,0.719],0.139,0.014,0.022,"#b2c7cb")]:[]),
      ...(id.endsWith("_led")?[glow(box(0,0.163,0.209,0.933,0.378,0.116,"#ffdfaa"))]:[]),
      ...(id==="railing_corner"?[
        box(-0.455,-0.001,0.926,0.074,0.978,0.072,steel),
        ...evenly(6,-0.445,0.447,z=>box(-0.455,z,0.025,0.058,0.032,0.909,dark)),
      ]:[]),
    ] };
  }
  if (/^landing/.test(id)) return {surface:true,parts:[
    box(0,0,0.016,0.992,0.979,0.96,color),
    ...evenly(9,-0.433,0.432,z=>box(0,z,0.974,0.933,0.013,0.025,walnut)),
  ]};
  const stairTop = outdoor ? 0.718 : 0.989;
  const open = /open|floating|steel|attic|space_saver/.test(id);
  const spiral = /spiral|spindle_square/.test(id);
  const u = /^u_/.test(id);
  const l = /^l_|corner_bottom/.test(id);
  const sign = /right|mirror/.test(id)?-1:1;
  const winding = /winder/.test(id);
  const pieces: PackPart[]=[];
  const holes: Point[][]=[];
  const h = (p: number)=> stairTop*p;
  const place = (outline: Point[], y: number) => {
    const treadHeight=Math.min(y,open?0.045:Math.max(0.06,0.19/size[2]));
    if (!open && y>treadHeight) pieces.push(planPolygon(outline,0,y-treadHeight, id.includes("concrete")||outdoor?color:walnut));
    pieces.push(planPolygon(outline,y-treadHeight,treadHeight,color));
  };
  if (spiral) {
    const square=id.includes("square");
    const point = (angle:number,r:number):Point=>{
      const scale=square ? r/Math.max(Math.abs(Math.cos(angle)),Math.abs(Math.sin(angle))) : r;
      return [scale*Math.cos(angle),scale*Math.sin(angle)];
    };
    const n=14;
    for(let i=0;i<n;i++) {
      const a=i*Math.PI/7.8, b=(i+1)*Math.PI/7.8;
      const shape=[point(a,0.078),point(a,0.469),point((a+b)/2,0.47),point(b,0.469),point(b,0.078)];
      const y=h((i+1)/n);
      place(shape,y);
      const [x,z]=point(a,0.437);
      const height = Math.min(0.212, 0.994 - y);
      if (height > 0.042) pieces.push(disk(x,z,y-0.013,0.024,0.024,height,steel));
      const [x1,z1]=point((a+b)/2,0.437);
      if (height > 0.074) pieces.push(disk(x1,z1,y+height-0.045,0.024,0.024,0.044,walnut));
    }
    pieces.push(disk(0,0,0,0.107,0.107,0.961,dark));
    holes.push(Array.from({length:square?4:12},(_,i)=>point(i*2*Math.PI/(square?4:12)+(square?Math.PI/4:0),0.495)));
  } else {
    const segments: {x0:number;x1:number;z0:number;z1:number;dir:"x"|"z";forward:boolean;steps:number}[] =
      u ? [
        {x0:-0.488,x1:-0.055,z0:-0.16,z1:0.488,dir:"z",forward:false,steps:7},
        {x0:-0.488,x1:0.488,z0:-0.489,z1:-0.157,dir:"x",forward:true,steps:winding?3:1},
        {x0:0.055,x1:0.488,z0:-0.16,z1:0.488,dir:"z",forward:true,steps:7},
      ] : l ? [
        {x0:-0.488,x1:0.488,z0:0.138,z1:0.487,dir:"x",forward:false,steps:5},
        {x0:-0.488,x1:-0.093,z0:-0.488,z1:0.138,dir:"z",forward:false,steps:10},
      ] : [
        {x0:-0.47,x1:0.47,z0:-0.488,z1:0.488,dir:"z",forward:false,
          steps:outdoor?Math.min(11,Math.max(3,Math.round(size[2]/0.185))):id.includes("attic")?11:15},
      ];
    const total = segments.reduce((sum,s)=>sum+s.steps,0);
    let at = 0;
    for (const s of segments) {
      const span = s.dir==="x"?s.x1-s.x0:s.z1-s.z0;
      const piece = span/s.steps;
      const mirror = (ps:Point[]):Point[]=>ps.map(([x,z])=>[x*sign,z]);
      holes.push(mirror(rect(s.x0,s.x1,s.z0,s.z1)));
      for(let i=0;i<s.steps;i++) {
        const pos=s.forward?i:s.steps-1-i;
        const x0=s.x0+(s.dir==="x"?pos*piece:0), x1=s.dir==="x"?x0+piece:s.x1;
        const z0=s.z0+(s.dir==="z"?pos*piece:0), z1=s.dir==="z"?z0+piece:s.z1;
        let points=rect(x0,x1,z0,z1);
        if(id.includes("space_saver")) points=rect(i%2?-0.219:x0,i%2?x1:0.219,z0,z1);
        const y=h(++at/total);
        place(mirror(points),y);
        if (!outdoor || /rail|roofed|canopy/.test(id)) {
          const end=h(Math.min(total,at+1)/total);
          const rail=Math.min(0.24,0.982-end);
          if (rail < 0.04) continue;
          const z=(z0+z1)/2;
          const x=(s.dir==="x"?(x0+x1)/2:x1-0.019)*sign;
          if(i%2===0||i===s.steps-1) pieces.push(box(x,s.dir==="x"?z1-0.023:z,y,0.029,0.032,rail,steel));
          if(s.dir==="z") pieces.push(side([z0,(s.forward?y:end)+rail],[z1,(s.forward?end:y)+rail],x,0.042,0.022,walnut));
          else pieces.push(stroke([x0*sign,(s.forward?y:end)+rail],[x1*sign,(s.forward?end:y)+rail],z1-0.023,0.042,0.022,walnut));
        }
        if (id.includes("led")) pieces.push(glow(box(0,z1-0.007,y-0.029,0.783,0.013,0.011,"#ffe2a8")));
      }
      if(open&&s.dir==="z"&&id!=="floating") {
        const from=s.forward?s.z0:s.z1, to=s.forward?s.z1:s.z0;
        for(const x of [s.x0+0.061,s.x1-0.061]) pieces.push(side(
          [from*0.976,Math.max(0.024,h((at-s.steps)/total))],[to*0.978,h(at/total)-0.055],x*sign,0.081,0.039,dark));
      }
    }
    if(id.includes("attic")||id.includes("canopy")||id.includes("roofed")) {
      pieces.push(box(0,-0.338,0.937,0.962,0.307,0.054,wood));
      for(const x of [-0.446,0.446]) pieces.push(box(x,-0.422,0.072,0.071,0.076,0.869,dark));
    }
  }
  return {
    ...(outdoor ? {} : { hole:true, holes:holes.map(shape=>shape.map(([x,z])=>[x*size[0],z*size[1]])) }),
    ...(id.includes("led")?{light:"strip" as const}:{}),
    parts:pieces,
  };
}

function stairLabel(id: string): string {
  const material=id.includes("wood")?" de madera":id.includes("steel")?" de acero":id.includes("concrete")?" de hormigón":id.includes("glass")?" de vidrio":id.includes("metal")?" metálica":"";
  const size=id.match(/_(\d+(?:x\d+)?)$/)?.[1]?.replace("x"," × ");
  const direction=id.includes("left")?" izquierda":id.includes("right")||id.includes("mirror")?" derecha":"";
  const extra=id.includes("open")?" abierta":id.includes("closed")?" cerrada":"";
  const feature=id.includes("winder")?" con peldaños compensados":id.includes("landing")?" con descanso":id.includes("led")?" con LED":id.includes("canopy")||id.includes("roofed")?" con techo":id.includes("rail")&&id.startsWith("outdoor")?" con baranda":"";
  if(id.startsWith("landing"))return "Descanso de escalera"+(size?` de ${size} cm`:"");
  if(id.startsWith("railing")||id.startsWith("handrail"))return (id.startsWith("railing")?"Baranda":"Pasamanos")+material+(id.includes("corner")?" de esquina":"")+feature+(size?` de ${size} cm`:"");
  const kind=id.startsWith("outdoor")?" exterior":id.startsWith("attic")?" de altillo":id.startsWith("basement")?" de sótano":id.startsWith("spiral")?" caracol":id.startsWith("spindle")?" caracol cuadrada":id.startsWith("space")?" de paso alternado":id.startsWith("l_")?" en L":id.startsWith("u_")?" en U":id==="floating"?" flotante":id.includes("corner")?" de esquina":" recta";
  return "Escalera"+kind+material+feature+extra+direction+(size?` de ${size} cm`:"")+(id.includes("ladder")?" abatible":id.includes("scissor")?" de tijera":"");
}

function kitRecipe([id,,,size]: typeof kitRows[number]): Look {
  if (/kit_(top|plinth|side|crown)/.test(id)) {
    const trim:PackPart[]=[box(0,0,0.008,0.997,0.991,0.985,oak),box(0,0.483,0.136,0.979,0.034,0.746,wood)];
    return {parts:trim};
  }
  const front=id.includes("glass")?"glass":id.includes("rail")?"rail":id.includes("drawers")?"drawers":id.includes("flaps")?"flaps":
    /door|contact/.test(id)?"door":"open";
  const cols=/door2|glass2|contact2/.test(id)?2:1;
  const rows=Number(id.match(/drawers(\d)/)?.[1]??(size[2]>1.8?5:3));
  const result=cabinet(cols,rows,front,size[1]<0.4?warm:oak,id.includes("contact"));
  if(id.includes("light")) return {...result, light:"table", parts:[...result.parts,
    ...evenly(4,0.252,0.886,y=>glow(box(0,0.271,y,0.807,0.137,0.019,"#ffe7b0")))]};
  if(id.includes("corner")) return {...result, parts:[
    ...result.parts.map(p=>({...p,x:p.x*.58-0.183,w:p.w*.58})),
    box(0.256,-0.318,0.029,0.459,0.333,0.961,wood),
    ...[0.112,0.363,0.614,0.903].map(y=>box(0.254,-0.189,y,0.45,0.592,0.05,oak)),
    ...(id.includes("out")?[box(0.267,0.141,0.098,0.432,0.068,0.825,warm)]:[]),
  ]};
  if(id.includes("shoes")) return {...result,parts:[...result.parts,...[0.165,0.336,0.606,0.773].flatMap(y=>
    [-0.223,0.223].map(x=>box(x,0.247,y,0.171,0.341,0.079,walnut)))]};
  if(id.includes("drawers_rail")) return {...result,parts:[...result.parts,...[0.122,0.247].flatMap(y=>[
    box(0,0.419,y,0.883,0.128,0.108,warm),box(0,0.489,y+0.047,0.289,0.02,0.027,steel),
  ])]};
  if(id.includes("drawer_doors")) return {...result,parts:[...result.parts,box(0,0.461,0.781,0.871,0.078,0.129,warm),box(0,0.497,0.829,0.233,0.006,0.03,steel)]};
  return result;
}

function kitLabel(id:string):string {
  const size=id.match(/\d+x\d+(?:x\d+)?/)?.[0]?.replaceAll("x"," × ");
  if(id.includes("corner")) return `Módulo de esquina ${id.includes("in_")?"interior":"exterior"} de ${id.split("_").at(-1)} cm`;
  const trim=id.startsWith("kit_top")?"Tapa":id.startsWith("kit_plinth")?"Zócalo":id.startsWith("kit_side")?"Faldón lateral":id.startsWith("kit_crown")?"Cornisa":null;
  if(trim) return `${trim} de armario de ${size??id.split("_").at(-1)} cm`;
  const detail=id.includes("drawer_doors")?" con cajón y puertas":id.includes("drawers_rail")?" con cajones y barra":id.includes("drawers")?` con ${id.slice(-1)} cajones`:
    id.includes("glass")?" con frente vidriado":id.includes("contact")?" con contacto de puerta":id.includes("rail")?" con barra":id.includes("shoes")?" zapatero":
    id.includes("light")?" iluminado":id.includes("flaps")?" con frentes abatibles":id.includes("door")?` con ${id.slice(-1)} puerta${id.endsWith("2")?"s":""}`:" abierto";
  return `Módulo de armario ${size ?? ""}${detail}`;
}

export function structureCollections() {
  return [
    ...collection("stairs","escaleras abiertas",stairRows,stairRecipe,stairLabel),
    ...collection("kit","armarios modulares abiertos",kitRows,kitRecipe,kitLabel),
  ];
}
