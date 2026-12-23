import { rows as smartRows } from "./smarthome-rows.ts";
import { rows as officeRows } from "./office-rows.ts";
import { rows as cinemaRows } from "./cinema-rows.ts";
import { art, cabinet, desk, seat, sofa } from "./furniture.ts";
import { device, fixture, machine, screen, speaker } from "./equipment.ts";
import { collection, box, disk, topBox, evenly, stroke, go, glow, oak, wood, walnut, slate, dark, glass, steel, white, sage, blue, amber, rose, wall, ceiling, surface, activity, contact, type Look, type Reuse } from "./model.ts";

const smartNames: Record<string,string> = {
  wallbox:"Cargador mural para auto eléctrico",ev_car:"Auto eléctrico",heat_pump:"Unidad exterior de bomba de calor",home_battery:"Batería doméstica",
  inverter:"Inversor solar",balcony_solar:"Panel solar para balcón",fuse_box:"Tablero eléctrico",water_heater:"Termotanque",wall_thermostat:"Termostato de pared",
  ceiling_fan:"Ventilador de techo",ceiling_fan_light:"Ventilador de techo con luz",radiator_thermostat:"Cabezal termostático",tower_fan:"Ventilador de torre",
  robot_vacuum:"Aspiradora robot",dehumidifier:"Deshumidificador",air_purifier:"Purificador de aire",robot_vacuum_station:"Aspiradora robot con estación",
  robot_mower:"Robot cortacésped",washer_tower:"Torre de lavado y secado",network_rack:"Rack de red",nas:"Servidor NAS",siren:"Sirena",
  access_point:"Punto de acceso Wi-Fi",smoke_detector:"Detector de humo",motion_sensor:"Sensor de movimiento",presence_mmwave:"Sensor de presencia mmWave",
  door_contact:"Sensor de apertura",water_leak_sensor:"Sensor de fuga de agua",co2_sensor:"Medidor de CO₂",temp_sensor:"Sensor de temperatura",
  garage_door_sensor:"Sensor de portón",smart_plug:"Enchufe inteligente",smart_power_strip:"Zapatilla inteligente",shutter_switch:"Interruptor de persiana",
  smart_hub:"Central domótica",wall_tablet_8:"Tablet mural de 8 pulgadas",wall_tablet_10:"Tablet mural de 10 pulgadas",wall_tablet_13:"Tablet mural de 13 pulgadas",
  video_doorbell:"Videotimbre",camera_indoor:"Cámara interior",camera_outdoor:"Cámara exterior",smart_lock:"Cerradura inteligente",smart_display:"Pantalla inteligente",
  voice_speaker_s:"Parlante inteligente chico",voice_speaker_m:"Parlante inteligente mediano",voice_speaker_l:"Parlante inteligente grande",voice_satellite:"Satélite de voz",
  light_pillar:"Columna de luz",light_bars:"Barras de luz",orb_lamp:"Lámpara esférica",portable_lamp:"Lámpara portátil",
  mood_spot:"Foco ambiental",cube_lamp:"Lámpara cúbica",ceiling_panel_round:"Plafón circular",garden_spots:"Focos de jardín",wall_updown:"Aplique de luz hacia arriba y abajo",
};
function fan(withLight: boolean): Look {
  const propeller = Array.from({length:5},(_,i)=>{
    const a=2*Math.PI*i/5;
    return {
      ...topBox(Math.cos(a)*0.252,Math.sin(a)*0.252,0.426,0.436,0.145,0.045,wood,0.408,0.139),
      rot:a*180/Math.PI,bind:{slot:"activity",kind:"spin" as const,axis:"y" as const},
    };
  });
  return { ...ceiling, slots:[activity], ...(withLight?{light:"ceiling" as const}:{}), parts:[
    disk(0,0,0.893,0.284,0.284,0.105,dark),disk(0,0,0.452,0.047,0.047,0.453,steel),
    disk(0,0,0.345,0.293,0.293,0.215,slate),...propeller,
    ...(withLight?[glow(disk(0,0,0.198,0.274,0.274,0.148,"#ffdfaa"))]:[]),
  ] };
}
function smartRecipe(reuse: Reuse): (row: typeof smartRows[number]) => Look {
  const aliases: Record<string,string>={
    wallbox:"open_utility_charger_compact",ev_car:"open_vehicle_ev",heat_pump:"open_utility_heat_pump_small",home_battery:"open_utility_battery_wall",
    inverter:"open_utility_inverter_string",balcony_solar:"open_balcony_solar_rail_1",fuse_box:"open_utility_distribution",water_heater:"open_utility_heater_80",
    dehumidifier:"open_utility_dehumidifier",air_purifier:"open_kids_purifier",washer_tower:"open_utility_laundry_tower",network_rack:"open_utility_network_rack",
  };
  return ([id,,,,,rooms,,isLight])=>{
    if (aliases[id]) return reuse(aliases[id]!);
    if (id.startsWith("ceiling_fan")) return fan(isLight);
    if (id.includes("vacuum")||id.includes("mower")) return {
      slots:[activity],parts:[
        disk(0,id.includes("station")?0.147:0,0.022,0.939,0.837,0.412,dark),
        disk(0,id.includes("station")?0.147:0,0.426,0.884,0.783,0.397,id.includes("mower")?sage:slate),
        disk(0,0.094,0.805,0.284,0.248,0.132,steel),
        ...[-0.318,0.318].map(x=>disk(x,0.046,0.029,0.102,0.198,0.243,dark,"x")),
        go(0.113,0.397,0.594,0.169,0.041),
        ...(id.includes("station")?[topBox(0,-0.307,0.021,0.862,0.373,0.977,white,0.811,0.327)]:[]),
      ],
    };
    if (id.startsWith("wall_tablet")||id==="smart_display") return screen(id);
    if (id.startsWith("voice")) return speaker(id);
    if (id==="tower_fan") return { slots:[activity],parts:[
      disk(0,0,0.009,0.99,0.99,0.049,dark),disk(0,-0.056,0.053,0.658,0.63,0.923,slate),
      ...evenly(19,0.216,0.838,y=>box(0,0.288,y,0.431,0.051,0.014,dark)),go(0.043,0.276,0.888,0.132,0.022),
    ] };
    if (isLight) return fixture(id,id.includes("ceiling")?"ceiling":id.includes("wall")?"wall":/portable|cube|orb/.test(id)?"surface":"floor");
    return { ...device(id),...(rooms.includes("garage")&&id.includes("sensor")?wall:{}) };
  };
}

const officeAliases: Record<string,string> = {
  server_rack:"open_utility_server_rack",mesh_router:"open_utility_router",filament_dryer:"open_homelab_filament_dryer",
  printer_3d:"printer",printer_cube:"open_garage_enclosed_printer",printer_cube_multi:"open_garage_enclosed_printer",
  printer_cube_dual:"open_garage_enclosed_printer",printer_bed_mini:"printer",pc_tower:"open_homelab_server_tower",
};
function officeRecipe(reuse: Reuse): (row: typeof officeRows[number]) => Look {
  return ([id,,,size,group,,,isLight])=>{
    if (officeAliases[id]) {
      const obj=reuse(officeAliases[id]!);
      const n=id.includes("multi")?4:id.includes("dual")?2:0;
      return n ? {...obj, parts:[...obj.parts,...evenly(n,-0.336,0.336,(x,i)=>disk(x,-0.116,0.848,0.113,0.269,0.14,[amber,rose,blue,sage][i]!,"x"))]} : obj;
    }
    if (id === "acoustic_booth") return {
      light:"ceiling", slots:[contact], parts:[
        box(0,0,0.008,0.992,0.975,0.048,dark),
        box(0,0,0.955,0.992,0.975,0.041,dark),
        box(0,-0.461,0.05,0.914,0.065,0.905,slate),
        ...[-0.465,0.465].map(x=>box(x,-0.015,0.05,0.064,0.902,0.905,slate)),
        box(0,-0.227,0.433,0.876,0.406,0.032,oak),
        ...[box(0,0.438,0.056,0.876,0.034,0.876,glass),box(0.328,0.466,0.452,0.071,0.039,0.065,steel)]
          .map(part=>({...part,bind:{slot:"contact",kind:"open" as const,hinge:"left" as const,amount:87}})),
        glow(box(0,-0.034,0.935,0.472,0.522,0.022,"#ffdfaa")),
      ],
    };
    if (/monitor|ultrawide|laptop/.test(id)) {
      const display = screen(id);
      return id === "monitor_light_bar" ? {...display,light:"table",parts:[
        ...display.parts,box(0,0.258,0.972,0.629,0.162,0.027,dark),
        glow(box(0,0.321,0.967,0.582,0.067,0.012,"#ffdfaa")),
      ]} : display;
    }
    if (isLight || /lamp/.test(id)) return fixture(id,"surface");
    if (/chair|stool/.test(id)) return {parts:seat(id,id.includes("gaming")?slate:id.includes("leather")?walnut:blue)};
    if (/desk|meeting_table/.test(id)) return { ...(id.includes("wall")?{...wall,wall_y:0}:{}),surface:true,
      parts:desk(id.includes("standing")?"standing":id.includes("corner")?"corner":id.includes("double")?"double":id.includes("wall")?"fold":"plain") };
    if (/whiteboard/.test(id)) return { ...(id.endsWith("mobile")?{}:wall),parts:[
      ...art("board",steel).slice(0,2).map(p=>({...p,y:p.y*0.658+0.288,h:p.h*0.658,color:p.y<0.02?slate:white})),
      ...[-0.402,0.401].flatMap(x=>[box(x,0,0.007,0.097,0.952,0.065,dark),box(x,0.003,0.058,0.072,0.127,0.48,steel)]),
      stroke([-0.299,0.423],[0.219,0.703],0.487,0.014,0.015,blue),
      box(0,0.431,0.296,0.89,0.113,0.04,steel),
    ] };
    if (/sim_rig/.test(id)) return {parts:[...seat("gaming",rose).map(p=>({...p,z:p.z*.44-0.243,d:p.d*.44})),
      ...[-0.381,0.381].map(x=>box(x,0.045,0.014,0.097,0.85,0.072,steel)),
      box(0,0.288,0.072,0.12,0.144,0.506,dark),disk(0,0.262,0.446,0.61,0.074,0.342,slate,"z"),
      box(0,0.411,0.071,0.578,0.134,0.116,dark),
    ]};
    if (id === "arcade_cabinet") return {...cabinet(1,2,"open",oak),parts:[
      ...cabinet(1,2,"open",oak).parts,
      ...screen("wall").parts.map(p=>({...p,y:p.y*.62+0.328,h:p.h*.62})),
    ]};
    if (group==="sofa"||/couch/.test(id)) return {parts:sofa(2,"modern",blue)};
    if (/printer_resin|printer_laser|docking/.test(id)) return machine(id);
    if (/plant/.test(id)) return reuse("open_balcony_plant_trio");
    return cabinet(id.includes("4")?4:size[0]>1?2:1, id.includes("filament")?5:3,
      /shelf|bookcase|filament/.test(id)?"open":/drawer/.test(id)?"drawers":"door",oak);
  };
}
const officeNames: Record<string,string>={
  standing_desk:"Escritorio elevable con equipamiento",standing_desk_plain:"Escritorio elevable",gaming_chair:"Silla gamer",ergonomic_chair:"Silla ergonómica",
  sim_rig:"Puesto de simulación de conducción",server_rack:"Rack de servidores",file_cabinet:"Archivador",whiteboard:"Pizarra blanca mural",triple_monitor:"Conjunto de tres monitores",
  bookcase_wall:"Biblioteca de oficina",desk_lamp:"Lámpara de escritorio",arcade_cabinet:"Gabinete arcade",office_couch:"Sofá de oficina",monitor_light_bar:"Monitor con barra de luz",
  printer_laser:"Impresora láser",desk_lamp_led:"Lámpara LED de escritorio",mesh_router:"Router de red mallada",acoustic_booth:"Cabina acústica",
  filament_dryer:"Secador de filamento",filament_rack:"Estante para bobinas",printer_3d:"Impresora 3D abierta de oficina",
  printer_cube:"Impresora 3D cerrada",printer_cube_multi:"Impresora 3D con cuatro bobinas",printer_cube_dual:"Impresora 3D con dos bobinas",
  printer_bed_mini:"Impresora 3D compacta",printer_resin:"Impresora 3D de resina",docking_station:"Estación de conexión",pc_tower:"Torre de PC",visitor_chair:"Silla de visitas",
  monitor_dual:"Conjunto de dos monitores",laptop_open:"Notebook abierta",sofa_office_2:"Sofá de oficina de dos plazas",plant_office:"Planta para oficina",
  desk_lamp_arm:"Lámpara con brazo articulado",desk_wall_fold:"Escritorio mural abatible",desk_double:"Escritorio doble",
  office_chair_mesh:"Silla de oficina de malla",office_chair_leather:"Silla de oficina de cuero",stool_saddle:"Banquito tipo silla de montar",
  whiteboard_mobile:"Pizarra móvil",pedestal_drawer:"Cajonera de escritorio",lockers_4:"Taquilla de cuatro puertas",paper_cabinet_tall:"Armario alto para papel",
};
function officeLabel(id:string,en:string):string {
  const n=id.match(/_(\d+)$/)?.[1];
  return officeNames[id]?? (id.startsWith("desk_corner")?`Escritorio esquinero de ${n} cm`:id.startsWith("standing_desk")?`Escritorio elevable de ${n} cm`:
    id.startsWith("desk")?`Escritorio de ${n} cm`:id.startsWith("office_shelf")?`Estantería de oficina de ${n} cm`:
    id.startsWith("meeting")?`Mesa de reuniones de ${n} cm`:id.startsWith("ultrawide")?`Monitor ultrapanorámico de ${n} pulgadas`:
    id.startsWith("monitor")?`Monitor de ${n} pulgadas`:en);
}

function cinemaRecipe(reuse:Reuse): (row: typeof cinemaRows[number])=>Look {
  return ([id,,,size,group,,,isLight])=>{
    if (isLight) return fixture(id,id.includes("ceiling")?"ceiling":id.includes("profile")?"wall":"floor");
    if (/^screen/.test(id)) return { ...wall, parts: [
      ...screen("wall").parts.filter(p=>p.y<0.1||p.screen).map(p=>({...p,color:p.screen?white:dark})),
      ...(id.includes("roll")||id.includes("motor")?[disk(0,0,0.922,0.996,0.641,0.073,dark,"x")]:
        [box(0,0.405,0.014,0.992,0.096,0.034,dark),box(0,0.405,0.954,0.992,0.096,0.043,dark)]),
    ]};
    if (id.includes("display")) return screen(id);
    if (/projector/.test(id)) return {...device(id),...(id.includes("ceiling")?ceiling:surface),parts:[
      topBox(0,-0.051,0.133,0.98,0.873,0.835,white,0.942,0.827),
      disk(0.202,0.351,0.299,0.384,0.193,0.514,dark,"z"),disk(0.202,0.464,0.391,0.254,0.062,0.327,glass,"z"),
      ...evenly(6,0.216,0.735,y=>box(-0.219,0.393,y,0.32,0.024,0.032,steel)),go(-0.212,0.411,0.801,0.165,0.032),
    ]};
    if (/speaker|subwoofer|soundbar|^smart_/.test(id)) return speaker(id);
    if (/recliner_row|cinema_seat|cinema_row|sofa|gaming_chair/.test(id)) {
      const n=Number(id.match(/_(\d)$/)?.[1]??(id.includes("row")?3:1));
      return {parts:n===1?seat(id.includes("gaming")?"gaming":"recliner",rose):sofa(n,"cinema",id.includes("curved")?slate:rose)};
    }
    if (/acoustic|bass_trap/.test(id)) return {...wall,parts:[
      box(0,-0.019,0.015,0.984,0.917,0.976,slate),...evenly(12,-0.431,0.431,(x,i)=>
        topBox(x,0.298,0.058,0.049,0.383,0.904,i%2?dark:slate,0.038,0.341)),
    ]};
    if (/^riser/.test(id)) return {surface:true,parts:[
      box(0,0,0.008,0.99,0.981,0.861,dark),box(0,0,0.871,0.996,0.991,0.126,rose),box(0,0.472,0.493,0.93,0.046,0.023,amber),
    ]};
    if (/record_shelf|media_rack|av_rack|console_shelf/.test(id)) return cabinet(2,id.includes("rack")?5:3,"open",walnut);
    if (id==="bar_fridge") return reuse("open_dining_wine_under");
    if (id==="turntable") return {...surface,slots:[activity],parts:[
      box(0,0,0.017,0.989,0.992,0.566,walnut),disk(-0.157,0.013,0.581,0.634,0.701,0.123,dark),
      disk(-0.157,0.013,0.704,0.18,0.202,0.049,rose),box(0.292,0.009,0.593,0.052,0.7,0.058,steel),go(0.34,0.484,0.249,0.091,0.086),
    ]};
    if (id==="speaker_stand") return {parts:[box(0,0,0,0.98,0.98,0.071,dark),box(0,0,0.066,0.187,0.198,0.858,steel),box(0,0,0.934,0.83,0.82,0.064,walnut)]};
    if (id==="popcorn") return machine(id);
    if (group==="media"||size[2]<0.3) return device(id);
    return cabinet(1,3,"open",walnut);
  };
}

const cinemaTerms: [RegExp,string][] = [
  [/^smart_display/,"Pantalla inteligente"],[/^screen_frame/,"Pantalla de proyección con marco"],[/^screen_motor/,"Pantalla motorizada"],[/^screen_roll/,"Pantalla enrollable"],
  [/^screen_wall/,"Pantalla de proyección mural"],[/^projector_ceiling/,"Proyector de techo"],[/^projector_ust/,"Proyector de tiro ultracorto"],[/^projector_table/,"Proyector de mesa"],
  [/^projector/,"Proyector"],[/^tower_speaker_large/,"Parlante de torre grande"],[/^tower_speaker/,"Parlante de torre"],[/^bookshelf_speaker/,"Parlante de estantería"],
  [/^center_speaker/,"Parlante central"],[/^subwoofer_large/,"Subwoofer grande"],[/^subwoofer/,"Subwoofer"],[/^soundbar_premium/,"Barra de sonido premium"],[/^soundbar/,"Barra de sonido"],
  [/^inwall_speaker/,"Parlante empotrado"],[/^wall_speaker/,"Parlante de pared"],[/^ceiling_speaker/,"Parlante de techo"],[/^av_receiver/,"Receptor audiovisual"],
  [/^turntable/,"Tocadiscos"],[/^console_shelf/,"Estante para consola"],[/^console/,"Consola multimedia"],[/^smart_ball/,"Parlante esférico inteligente"],
  [/^smart_cylinder/,"Parlante cilíndrico inteligente"],[/^smart_puck/,"Parlante inteligente plano"],[/^smart_pod/,"Parlante inteligente tipo cápsula"],
  [/^smart_tall/,"Parlante inteligente alto"],[/^smart_oval/,"Parlante inteligente ovalado"],[/^smart_compact/,"Parlante inteligente compacto"],[/^smart_portable/,"Parlante inteligente portátil"],
  [/^speaker_stand/,"Soporte de parlante"],[/^record_shelf/,"Estante para discos"],[/^media_rack/,"Rack multimedia"],[/^av_rack/,"Rack audiovisual"],[/^cinema_seat/,"Butaca de cine"],
  [/^cinema_row/,"Fila de butacas"],[/^recliner_row_curved/,"Fila curva de butacas reclinables"],[/^recliner_row/,"Fila recta de butacas reclinables"],
  [/^gaming_chair/,"Silla gamer"],[/^acoustic_panel/,"Panel acústico"],[/^bass_trap/,"Trampa acústica de graves"],[/^acoustic_fabric/,"Panel acústico de tela"],
  [/^popcorn/,"Máquina de pochoclos"],[/^bar_fridge/,"Heladera de bar"],[/^star_ceiling/,"Techo estrellado"],[/^led_profile/,"Perfil LED"],[/^cinema_sofa_2_console/,"Sofá de cine con consola central"],
  [/^cinema_sofa/,"Sofá de cine"],[/^riser/,"Tarima para sala de cine"],
];
export function smartCollection(reuse:Reuse) {
  return collection("smart","domótica abierta",smartRows,smartRecipe(reuse),(id,en)=>smartNames[id]??en);
}
export function officeCollection(reuse:Reuse) {
  return collection("office","oficina abierta",officeRows,officeRecipe(reuse),officeLabel);
}
export function cinemaCollection(reuse:Reuse) {
  return collection("cinema","cine abierto",cinemaRows,cinemaRecipe(reuse),(id,en)=>{
    const label=cinemaTerms.find(([match])=>match.test(id))?.[1];
    const n=id.match(/_(\d+)$/)?.[1];
    return label ? (n?`${label} de ${n}`:label):en;
  });
}
