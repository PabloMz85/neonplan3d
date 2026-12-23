import { box, disk, topBox, stroke, evenly, go, glow, oak, walnut, dark, steel, slate, white, warm, glass, blue, amber, rose, wall, ceiling, surface, activity, level, type Look } from "./model.ts";

export function screen(style: string): Look {
  const laptop=style.includes("laptop"), tablet=style.includes("tablet"), wallScreen=/wall|inwall|screen_frame/.test(style), dual=style.includes("dual")||style.includes("triple");
  const count=style.includes("triple")?3:dual?2:1, span=0.947/count;
  const bottom=laptop?0.223:tablet||wallScreen?0.05:0.328;
  return {
    ...(wallScreen||tablet?wall:surface),
    parts:[
      ...(tablet||wallScreen ? [box(0,-0.325,0.252,0.75,0.233,0.545,dark)] : laptop?[
        topBox(0,0.109,0.021,0.996,0.763,0.197,steel,0.971,0.739),
        ...evenly(4,0.01,0.263,z=>evenly(9,-0.33,0.33,x=>box(x,z,0.218,0.054,0.033,0.01,dark))).flat(),
        box(0,0.376,0.22,0.32,0.148,0.013,slate),
      ]:[
        topBox(0,-0.024,0.01,0.73,0.873,0.065,dark,0.69,0.801),box(0,-0.089,0.058,0.101,0.127,0.458,steel),
      ]),
      ...evenly(count,-0.4735+span/2,0.4735-span/2,(x,i)=>{
        const z=laptop?-0.441:tablet||wallScreen?0.318:0.203;
        return [
          box(x,z,bottom,span-0.017,laptop?0.086:0.163,0.987-bottom,dark),
          { ...box(x,z+(laptop?0.045:0.086),bottom+0.036,span-0.055,0.016,0.925-bottom,glass), screen:i===0 },
          box(x+span*.269,z+(laptop?0.048:0.089),bottom+0.015,span*0.076,0.011,0.013,blue),
        ];
      }).flat(),
    ],
  };
}

export function speaker(style: string): Look {
  const round=/ball|cylinder|puck|pod|oval|portable|speaker_s\b|speaker_m\b|speaker_l\b|satellite/.test(style);
  const stack=/tower|premium|subwoofer/.test(style);
  if (round) return {
    ...surface, slots:[activity],
    parts:[
      ...evenly(8,0.021,0.864,(y,i)=>{
        const diameter=style.includes("ball")?Math.sqrt(1-((i-3.5)/4.3)**2)*0.984:0.985-Math.abs(i-3.5)*0.027;
        return disk(0,0,y,diameter,style.includes("oval")?diameter*.8:diameter,0.12,i%3?slate:dark);
      }),
      disk(0,0,0.955,0.62,0.62,0.038,style.startsWith("voice")?warm:steel),
      box(0,0,0.994,style.startsWith("voice")?0.34:0.258,0.088,0.006,blue),
      go(0,0.474,0.787,0.123,0.023),
    ],
  };
  const horizontal=/soundbar|center/.test(style);
  const drivers=horizontal?[-0.361,-0.194,0.194,0.361]:[0];
  return { ...(/wall|inwall/.test(style)?wall:/ceiling/.test(style)?ceiling:stack?{}:surface),slots:[activity],parts:[
    topBox(0,-0.029,0.021,0.992,0.926,0.971,stack?walnut:dark,0.96,0.891),
    box(0,0.446,0.073,0.887,0.093,0.848,slate),
    ...drivers.flatMap(x=>(horizontal?[0.5]:stack?[0.242,0.53,0.79]:[0.35,0.743]).flatMap(y=>{
      const w=horizontal?0.13:0.57;
      return [disk(x,0.486,y-0.115,w,0.027,0.23,dark,"z"),disk(x,0.499,y-0.077,w*0.76,0.002,0.154,steel,"z"),
        disk(x,0.499,y-0.043,w*0.38,0.002,0.086,slate,"z")];
    })),
    go(horizontal?0:0.312,0.492,0.841,0.115,0.033),
  ] };
}

export function device(style: string): Look {
  const camera=/camera|doorbell/.test(style);
  const mount=/camera_out|doorbell|contact|detector|sensor|thermostat|switch|lock|siren|wall|fuse/.test(style) ? wall : /plug|hub|nas|appliance|router/.test(style)?surface:{};
  const tone=/thermostat|sensor|detector|access|switch/.test(style)?white:dark;
  const rows=/strip/.test(style)?4:/nas|server|fuse/.test(style)?5:3;
  return { ...mount, slots:[activity], parts: [
    topBox(0,-0.055,0.071,0.989,0.814,0.913,tone,0.927,0.777),
    box(0,0,0.01,0.881,0.946,0.098,steel),
    ...(camera?[
      disk(0,0.28,0.376,0.628,0.319,0.488,dark,"z"),disk(0,0.421,0.468,0.389,0.12,0.309,slate,"z"),
      disk(0,0.487,0.546,0.193,0.024,0.147,glass,"z"),
      ...[-0.25,0.25].map(x=>disk(x,0.429,0.275,0.093,0.048,0.099,blue,"z")),
    ] : /smoke|presence|motion|leak/.test(style) ? [
      disk(0,0.376,0.329,0.699,0.179,0.436,steel,"z"),
      disk(0,0.482,0.432,0.452,0.031,0.241,white,"z"),
      ...evenly(6,-0.323,0.323,x=>box(x,0.481,0.205,0.056,0.016,0.04,slate)),
    ] : /co2|temp|thermostat|meter|lock/.test(style) ? [
      box(0,0.357,0.414,0.75,0.177,0.39,slate),
      box(0,0.455,0.474,0.598,0.033,0.245,glass),
      ...[-0.166,0,0.166].map(x=>box(x,0.478,0.507,0.09,0.013,0.109,white)),
      disk(0,0.461,0.204,0.208,0.064,0.122,steel,"z"),
    ] : [
      box(0,0.397,0.185,0.854,0.117,0.701,slate),
      ...evenly(rows,0.248,0.763,y=>[
        box(-0.115,0.465,y,0.512,0.017,0.07,dark),
        box(0.223,0.471,y,0.143,0.017,0.058,steel)
      ]).flat(),
    ]),
    go(0.308,0.484,0.234,0.092,0.048),
  ] };
}

export function fixture(style: string, mount: "wall" | "ceiling" | "surface" | "floor" = "floor"): Look {
  const hanging=mount==="ceiling";
  const flat=/bar|profile|strip|panel|lightbar|spot/.test(style);
  const table=mount==="surface";
  const y=hanging?0.176:mount==="wall"?0.355:flat?0.057:0.699;
  const lamp=hanging?(flat?"panel":"pendant"):mount==="wall"?"wall":table?"table":"floor";
  return {
    ...(mount==="wall"?wall:mount==="ceiling"?ceiling:mount==="surface"?surface:{}), light:lamp,
    parts: [
      ...(hanging ? [disk(0,0,0.946,0.295,0.291,0.053,dark),disk(0,0,y+0.242,0.041,0.054,Math.max(0.02,0.951-y-0.242),steel)] :
        mount==="wall" ? [box(0,-0.353,0.121,0.812,0.283,0.731,slate)] :
        [disk(0,0,0.011,0.72,0.734,0.079,dark),disk(0,0,0.081,0.078,0.081,Math.max(0.024,y-0.071),steel)]),
      ...(flat ? [
        box(0,0,y+0.151,0.994,0.957,0.281,slate),
        glow(box(0,0.064,y+0.075,0.919,0.803,0.088,"#ffe7ae")),
      ] : [
        ...evenly(5,y+0.073,y+0.237,(yy,i)=>disk(0,0,yy,0.951-i*0.073,0.951-i*0.073,0.055,i%2?warm:oak)),
        glow(disk(0,0,y+0.024,0.831,0.829,0.091,"#ffe5ae")),
      ]),
    ],
  };
}

export function machine(kind: string): Look {
  const small=/airfryer|coffee|blender|espresso|rice|kettle|toaster|mixer|steam|popcorn|microwave|water_dispenser/.test(kind);
  const cook=/oven|range|airfryer|microwave|cooker/.test(kind);
  const frosty=/fridge|freezer|wine/.test(kind);
  const laundry=/washer|dryer/.test(kind);
  const ovenDoor = (z: number, y: number, h: number, w: number) => [
    box(0,z,y,w,0.069,h,dark),box(0,z+0.036,y+0.082*h,w*0.82,0.023,h*0.72,glass),box(0,z+0.051,y+h*0.824,w*.72,0.022,h*.073,steel),
  ];
  return {
    ...(small?surface:{}), slots:[activity], parts:[
      topBox(0,-0.045,0.042,0.991,0.887,0.954,frosty?white:kind.includes("retro")?rose:slate,0.966,0.839),
      box(0,0.011,0.009,0.952,0.945,0.072,dark),
      ...(laundry?[
        disk(0,0.399,0.186,0.769,0.142,0.551,dark,"z"),disk(0,0.478,0.249,0.614,0.04,0.428,glass,"z"),
        stroke([-0.191,0.301],[0.172,0.586],0.499,0.002,0.02,blue),
      ]:frosty?[
        ...(kind.includes("freezer") ? [
          box(0,0.428,0.103,0.937,0.116,0.701,white),
          box(0.348,0.493,0.352,0.069,0.014,0.287,steel),
        ] : kind.includes("side_by_side") || kind.includes("french") ? [-0.236,0.236].flatMap(x=>[
          box(x,0.429,0.109,0.451,0.114,0.704,white),
          box(x*0.37,0.493,0.412,0.041,0.013,0.238,steel),
        ]) : [
          ...[0.102,0.552].map(y=>box(0,0.428,y,0.938,0.117,0.402,kind.includes("retro")?rose:white)),
          ...[0.365,0.64].map(y=>box(0.354,0.493,y,0.069,0.014,0.102,steel)),
        ]),
      ]:cook?ovenDoor(0.441,0.126,0.587,0.933):[
        box(0,0.401,0.19,0.838,0.122,0.577,dark),
        ...evenly(6,0.276,0.672,y=>box(0,0.482,y,0.75,0.018,0.025,steel)),
      ]),
      box(0,0.423,0.807,0.92,0.104,0.122,dark),
      disk(-0.279,0.48,0.823,0.131,0.036,0.082,steel,"z"),
      go(0.204,0.479,0.852,0.175,0.033),
    ],
  };
}

export function monitorGauge(): Look {
  return { ...surface, slots:[activity,level], parts:[
    ...device("meter").parts,
    { ...box(0,0.498,0.464,0.147,0.004,0.237,amber),bind:{slot:"level",kind:"level"}},
  ]};
}
