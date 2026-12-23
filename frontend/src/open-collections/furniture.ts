import { box, disk, evenly, topBox, side, stroke, outline, wood, oak, walnut, dark, steel, slate, white, warm, glass, sage, blue, colors, wall, contact, type Look, type PackPart } from "./model.ts";

export function desk(kind = "plain", color = oak): PackPart[] {
  const metal = kind === "standing" ? steel : dark;
  return [
    ...[-0.41,0.41].flatMap(x=>[-0.39,0.39].map(z=>box(x,z,0.01,0.075,0.108,0.92,metal))),
    ...[-0.42,0.42].map(x=>box(x,0,0.008,0.108,0.923,0.052,metal)),
    box(0,-0.356,0.714,0.876,0.107,0.194,walnut),
    topBox(0,0,0.899,0.994,0.988,0.099,color,0.981,0.963),
    ...(kind==="standing"?[-0.407,0.407].flatMap(x=>[box(x,-0.361,0.19,0.11,0.135,0.423,slate),box(x,0.438,0.834,0.146,0.084,0.048,dark)]):
      kind==="corner"?[box(-0.334,0.22,0.841,0.295,0.518,0.106,color),box(-0.38,0.429,0.02,0.078,0.117,0.851,metal)]:
      kind==="double"?[box(0,0,0.765,0.052,0.894,0.16,steel)]:
      kind==="fold"?[...[-0.367,0.367].map(x=>side([-0.415,0.22],[0.439,0.89],x,0.051,0.064,steel)),box(0,-0.449,0.289,0.984,0.099,0.619,walnut)]:
      [box(0.262,0.396,0.765,0.367,0.091,0.121,wood),box(0.263,0.451,0.802,0.134,0.019,0.038,steel)]),
  ];
}

export function seat(kind: string, color = sage): PackPart[] {
  const swivel = /office|gaming|stool|swivel/.test(kind);
  const bench = /bench|stool/.test(kind);
  const arms = /office|gaming|club|arm|lounge|wing|recliner/.test(kind);
  const airy = /mesh|rattan|wood|shell|rocking|ladder|cantilever/.test(kind);
  const y = bench ? 0.716 : 0.45;
  const back = /high|gaming|wing/.test(kind) ? 0.964 : 0.889;
  return [
    ...(swivel ? [
      disk(0,0,0.04,0.19,0.19,0.452,steel),
      ...evenly(5,0,4,i=> {
        const a=i*Math.PI*2/5;
        return { ...box(Math.cos(a)*0.188,Math.sin(a)*0.188,0.065,0.373,0.076,0.042,dark),rot:a*180/Math.PI };
      }),
      ...evenly(5,0,4,i=>disk(Math.cos(i*Math.PI*2/5)*0.379,Math.sin(i*Math.PI*2/5)*0.379,0.006,0.085,0.085,0.069,dark)),
    ] : [-0.358,0.358].flatMap(x=>[-0.33,0.33].map(z=>side([z*1.14,0.025],[z,y+0.013],x,0.076,0.044,airy?wood:dark)))),
    topBox(0,0.018,y,0.856,0.773,bench?0.25:0.105,color,0.823,0.719),
    ...(!bench ? [
      ...[-0.348,0.348].map(x=>side([-0.302,y],[-0.423,back],x,0.064,0.045,airy?wood:dark)),
      ...(airy ? [
        ...evenly(5,-0.286,0.286,x=>side([-0.336,y+0.096],[-0.413,back],x,0.032,0.023,wood)),
        box(0,-0.419,back-0.037,0.773,0.081,0.055,oak),
      ] : [
        side([-0.315,y+0.044],[-0.405,back],0,0.732,0.102,color),
        side([-0.266,y+0.087],[-0.353,back-0.046],0,0.587,0.058,kind.includes("gaming")?slate:colors[2]!),
      ]),
    ] : []),
    ...(arms?[-0.438,0.438].flatMap(x=>[box(x,0.253,y-0.016,0.084,0.094,0.217,dark),side([-0.276,y+0.239],[0.289,y+0.199],x,0.095,0.049,airy?oak:color)]):[]),
  ];
}

export function sofa(n: number, type: string, color = sage): PackPart[] {
  const corner = /corner|chaise|u_sofa|recamiere/.test(type);
  const left = /left|u_sofa/.test(type) ? -1 : 1;
  const armless = /armless|module_seat|ottoman|pouf/.test(type);
  const ottoman = /ottoman|pouf/.test(type);
  const z = corner ? -0.216 : 0;
  const depth = corner?0.54:0.93;
  const lean = /scandi|modern/.test(type);
  const ends = type.includes("u_sofa")?[-1,1]:[left];
  return [
    ...[-0.412,0.412].flatMap(x=>[z-depth*0.405,z+depth*0.399].map(t=>box(x,t,0,0.077,0.083,0.114,lean?oak:dark))),
    topBox(0,z,0.101,0.989,depth,ottoman?0.733:0.267,color,0.962,depth*0.978),
    ...(!ottoman ? [
      box(0,z-depth*0.398,0.313,0.984,depth*0.198,0.655,color),
      ...evenly(n,-0.435+0.435/n,0.435-0.435/n,(x,i)=>[
        topBox(x,z+depth*0.053,0.362,0.842/n,depth*0.803,0.172,color,0.803/n,depth*0.738),
        topBox(x,z-depth*0.32,0.512,0.854/n,depth*0.24,0.438,color,0.805/n,depth*0.213),
        ...(type.includes("cord")?evenly(7, x-0.337/n,x+0.337/n,t=>box(t,z-depth*0.195,0.557,0.011,0.011,0.35,colors[(i+2)%colors.length]!)):[]),
      ]).flat(),
      ...(!armless?[-0.45,0.45].map(x=>topBox(x,z+depth*0.015,0.331,0.095,depth*0.946,/chester/.test(type)?0.479:0.356,color,0.084,depth*0.9)):[]),
      ...ends.flatMap(s=>corner ? [
        box(s*0.27,0.233,0.105,0.45,0.478,0.263,color),
        topBox(s*0.275,0.23,0.357,0.426,0.458,0.17,color,0.389,0.42),
        box(s*0.444,0.221,0.391,0.103,0.461,0.284,color),
        box(s*0.397,0.388,0.01,0.11,0.121,0.11,dark),
      ] : []),
      ...(!/chester|cord/.test(type)?[topBox(-0.3,z-depth*0.205,0.526,0.173,depth*0.153,0.225,warm,0.153,depth*0.136)]:[]),
    ] : [topBox(0,0,0.79,0.942,0.892,0.186,color,0.869,0.82)]),
  ];
}

export function cabinet(
  cols: number, rows: number, front: "open" | "door" | "glass" | "drawers" | "rail" | "flaps" | "mixed",
  color = oak, live = false,
): Look {
  const width = 0.901/cols;
  const rail = front === "rail";
  const open = front === "open" || rail || front === "glass";
  const levels = rail ? [0.114,0.771] : evenly(rows+1,0.108,0.924,y=>y);
  const opening = { slot: "contact", kind: "open", hinge: "left", amount: 87 } as const;
  return {
    ...(live?{ slots:[contact] }:{}),
    parts: [
      box(0,-0.432,0.054,0.979,0.117,0.903,walnut),
      ...evenly(cols+1,-0.465,0.465,x=>box(x,-0.02,0.066,cols>3?0.026:0.058,0.919,0.884,color)),
      ...[0.042,0.942].map(y=>box(0,0.004,y,0.993,0.975,0.056,color)),
      box(0,-0.014,0.005,0.949,0.891,0.063,dark),
      ...levels.map(y=>box(0,-0.042,y,0.928,0.863,0.026,color)),
      ...evenly(cols,-0.4505+width/2,0.4505-width/2,(x,i) => {
        if (open) return [
          ...(rail ? [disk(x,-0.071,0.736,width*0.91,0.045,0.026,steel,"x"),
            ...evenly(3,-0.237,0.249,(z,j)=>stroke([x-width*0.353,0.628-j*0.036],[x+width*0.248,0.693],z,0.043,0.02,wood))] :
            [box(x,-0.019,0.147,width*0.66,0.575,0.151,i%2?blue:sage),
             ...levels.slice(1,-1).flatMap((y,j)=>[-1,1].map(s=>box(x+s*width*0.138,0.024,y+0.026,width*0.21,0.286,Math.min(0.112,0.55/rows),colors[(i+j+s+8)%8]!)))]),
          ...(front==="glass"?[
            ...[-1,1].map(s=>box(x+s*width*.449,0.465,0.11,width*0.051,0.037,0.804,dark)),
            stroke([x-width*.34,0.224],[x+width*.316,0.74],0.471,0.012,0.009,glass),
            box(x+width*.394,0.493,0.49,width*.092,0.013,0.126,steel),
          ]:[]),
        ];
        const drawer = front==="drawers" || front==="flaps";
        const panels=drawer?rows:1;
        return evenly(panels,0,panels-1,j=>{
          const h=0.799/panels;
          const y=0.119+j*h;
          const parts=[
            box(x,0.461,y,width-0.015,0.067,h-0.017,i%2?warm:color),
            box(x+(drawer?0:width*0.319),0.495,y+h*0.54,drawer?width*0.36:width*0.098,0.009,drawer?0.033:0.119,steel),
          ];
          return live && !drawer ? parts.map(p=>({...p,bind:opening})) : parts;
        }).flat();
      }).flat(),
    ],
  };
}

export function bed(style: string, color = blue): PackPart[] {
  const tall = /canopy|bunk/.test(style);
  const metal = style.includes("metal");
  const storage = /storage|boxspring/.test(style);
  const upholstered = /upholst|boxspring|ambient/.test(style);
  const base = upholstered ? 0.305 : 0.273;
  return [
    ...[-0.418,0.418].flatMap(x=>[-0.426,0.426].map(z=>box(x,z,0.01,0.086,0.106,tall?0.958:base+0.075,metal?dark:wood))),
    topBox(0,0,storage?0.067:0.162,0.967,0.968,storage?base:0.163,upholstered?color:wood,0.954,0.947),
    ...(storage?[-0.46,0.46].flatMap(x=>[-0.22,0.22].map(z=>box(x,z,0.111,0.055,0.399,0.161,wood))):[]),
    topBox(0,0.01,base+0.047,0.913,0.891,0.168,white,0.893,0.878),
    box(0,0.143,base+0.201,0.906,0.661,0.058,color),
    box(0,-0.147,base+0.201,0.908,0.071,0.071,warm),
    ...[-0.198,0.198].map(x=>topBox(x,-0.305,base+0.213,0.354,0.181,0.103,white,0.307,0.147)),
    ...(metal?[
      ...evenly(9,-0.418,0.418,x=>disk(x,-0.439,0.34,0.034,0.043,0.58,dark)),
      box(0,-0.436,0.912,0.97,0.07,0.059,steel),
    ]:[
      topBox(0,-0.429,0.202,0.989,0.128,0.779,upholstered?color:oak,0.948,0.102),
      ...evenly(6,-0.409,0.409,x=>box(x,-0.354,0.448,0.011,0.011,0.427,upholstered?warm:wood)),
    ]),
    ...(tall ? [...[-0.434,0.434].map(x=>box(x,0,0.946,0.075,0.918,0.049,wood)), ...[-0.431,0.431].map(z=>box(0,z,0.947,0.939,0.071,0.048,wood))] : []),
  ];
}

export function hangingVanity(cols: number, mounted: boolean): Look {
  return {
    ...cabinet(cols,2,"drawers",mounted?white:oak),
    ...(mounted?{...wall,wall_y:0.47}:{}),
    parts: [
      ...cabinet(cols,2,"drawers",mounted?white:oak).parts.map(p=>({...p,y:p.y*0.81,h:p.h*0.81})),
      topBox(0,0.005,0.798,0.997,0.992,0.07,white,0.985,0.978),
      ...evenly(cols>2?2:1,-0.244,0.244,x=>[
        box(x,0.037,0.864,cols>2?0.373:0.717,0.651,0.033,steel),
        box(x,0.055,0.896,cols>2?0.26:0.58,0.478,0.012,glass),
        disk(x,-0.284,0.87,0.083,0.136,0.107,steel),
        box(x,-0.158,0.972,0.056,0.262,0.026,steel),
      ]).flat(),
    ],
  };
}

export function partition(kind: string): PackPart[] {
  const clear = /glass|shower/.test(kind);
  return [
    ...[-0.468,0.468].map(x=>box(x,0,0.027,0.061,0.85,0.969,dark)),
    ...[0.016,0.946].map(y=>box(0,0,y,0.992,0.902,0.05,wood)),
    ...(clear ? [
      box(0,0.022,0.061,0.918,0.217,0.883,glass),
      box(0,0.187,0.384,0.918,0.32,0.039,steel),
      stroke([-0.359,0.174],[0.347,0.786],0.142,0.035,0.02,"#b2ccd0"),
      box(0.372,0.235,0.476,0.064,0.391,0.115,dark),
    ] : evenly(16,-0.438,0.438,(x,i)=>box(x,0,0.052,0.04,0.65,0.892,i%2?oak:wood))),
  ];
}

export function art(kind: string, color = oak): PackPart[] {
  const mirror=kind.includes("mirror"), arch=kind.includes("arch");
  if (arch) return [
    outline([[-0.48,0.01],[0.48,0.01],[0.48,0.773],[0.357,0.931],[0.162,0.993],[-0.162,0.993],[-0.357,0.931],[-0.48,0.773]],0,0.966,color),
    outline([[-0.425,0.051],[0.425,0.051],[0.425,0.756],[0.312,0.895],[0.142,0.954],[-0.142,0.954],[-0.312,0.895],[-0.425,0.756]],0.484,0.029,glass),
  ];
  if (kind.includes("round")) return [disk(0,-0.022,0.016,0.984,0.874,0.968,color,"z"),disk(0,0.441,0.072,0.873,0.103,0.857,glass,"z"),
    stroke([-0.261,0.281],[0.237,0.774],0.494,0.01,0.035,"#a4bac4")];
  return [
    box(0,0,0.008,0.992,0.93,0.984,color),box(0,0.465,0.058,0.903,0.061,0.885,mirror?glass:warm),
    ...(mirror?[stroke([-0.378,0.183],[0.343,0.809],0.493,0.013,0.022,"#a4bac4")]:[
      disk(0.186,0.494,0.606,0.195,0.008,0.15,"#ca835d","z"),
      outline([[-0.443,0.078],[0.443,0.078],[0.443,0.25],[0.154,0.469],[-0.081,0.296],[-0.254,0.426],[-0.443,0.252]],0.494,0.011,sage),
      outline([[-0.437,0.087],[0.438,0.087],[0.438,0.154],[0.134,0.253],[-0.171,0.163],[-0.437,0.283]],0.498,0.004,slate),
    ]),
  ];
}
