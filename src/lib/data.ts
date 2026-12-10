import type { AuditEvent, ExtractedField, SourceRegion } from "./domain";

export type Machine = {
  id: string; assetId: string; name: string; maker: string; model: string; year: number;
  location: string; status: "Running" | "Watch" | "Offline"; records: number; coverage: string;
  lastRepair: string; health: number; issue: string; icon: string;
};

export type Repair = {
  id: string; machineId: string; date: string; symptom: string; cause: string; action: string;
  part: string; technician: string; downtime: string; status: "Verified" | "Needs review"; source: string;
};

export const machines: Machine[] = [
  { id:"lathe-04", assetId:"LATHE-04", name:"Monarch 10EE", maker:"Monarch", model:"10EE", year:1987, location:"Bay 1", status:"Watch", records:38, coverage:"1989–today", lastRepair:"18 days ago", health:72, issue:"Recurring spindle vibration", icon:"L" },
  { id:"mill-02", assetId:"MILL-02", name:"Bridgeport Series I", maker:"Bridgeport", model:"Series I", year:1994, location:"Bay 2", status:"Running", records:27, coverage:"1998–today", lastRepair:"3 months ago", health:94, issue:"No open issues", icon:"M" },
  { id:"cnc-07", assetId:"CNC-07", name:"Haas VF-2", maker:"Haas", model:"VF-2", year:2016, location:"Bay 2", status:"Running", records:19, coverage:"2016–today", lastRepair:"5 days ago", health:88, issue:"Carousel sensor monitored", icon:"C" },
  { id:"grind-03", assetId:"GRIND-03", name:"Okamoto ACC-618", maker:"Okamoto", model:"ACC-618", year:2002, location:"Bay 1", status:"Offline", records:31, coverage:"2004–today", lastRepair:"Today", health:41, issue:"Hydraulic leak inspection", icon:"G" },
  { id:"cmm-01", assetId:"CMM-01", name:"Zeiss Contura", maker:"Zeiss", model:"Contura", year:2019, location:"Inspection", status:"Running", records:12, coverage:"2019–today", lastRepair:"7 months ago", health:98, issue:"No open issues", icon:"Z" },
];

export const repairs: Repair[] = [
  { id:"rep-2019-0318", machineId:"lathe-04", date:"Mar 18, 2019", symptom:"Intermittent spindle grinding above 1,100 RPM", cause:"Front spindle bearing wear", action:"Replaced bearing, reset preload, ran warm-up cycle", part:"6207-2RS-C3", technician:"E. Ramirez", downtime:"4h 20m", status:"Needs review", source:"Binder 2 · page 47" },
  { id:"rep-2021-1102", machineId:"lathe-04", date:"Nov 2, 2021", symptom:"Vibration above 1,200 RPM after warmup", cause:"Loose drive belt and worn isolator", action:"Adjusted belt tension; replaced left isolator", part:"MB-41 isolator", technician:"J. Park", downtime:"1h 45m", status:"Verified", source:"Binder 3 · page 18" },
  { id:"rep-2024-0514", machineId:"lathe-04", date:"May 14, 2024", symptom:"Low hum during finishing pass", cause:"Belt tension drift", action:"Aligned motor, set belt deflection to 3/8 in", part:"—", technician:"E. Ramirez", downtime:"55m", status:"Verified", source:"Digital service log" },
  { id:"rep-2018-0814", machineId:"mill-02", date:"Aug 14, 2018", symptom:"Quill would not return", cause:"Return spring failed", action:"Cleaned housing and replaced return spring", part:"BP-121 spring", technician:"M. Chen", downtime:"2h 10m", status:"Verified", source:"Binder 1 · page 92" },
  { id:"rep-2025-0107", machineId:"cnc-07", date:"Jan 7, 2025", symptom:"Tool changer fault 113", cause:"Carousel proximity sensor misaligned", action:"Realigned sensor and verified 50 tool changes", part:"—", technician:"J. Park", downtime:"1h 05m", status:"Verified", source:"Digital service log" },
  { id:"rep-2023-0923", machineId:"grind-03", date:"Sep 23, 2023", symptom:"Table drifts at idle", cause:"Traverse valve seal leak", action:"Replaced O-ring and topped hydraulic fluid", part:"V-18 seal kit", technician:"S. Young", downtime:"3h 30m", status:"Verified", source:"Binder 4 · page 11" },
];

export const regions: SourceRegion[] = [
  { id:"r-date", pageId:"page-47", bbox:[0.12,0.13,0.31,0.07] },
  { id:"r-machine", pageId:"page-47", bbox:[0.56,0.13,0.29,0.07] },
  { id:"r-symptom", pageId:"page-47", bbox:[0.11,0.29,0.73,0.1] },
  { id:"r-action", pageId:"page-47", bbox:[0.11,0.48,0.75,0.13] },
  { id:"r-part", pageId:"page-47", bbox:[0.11,0.67,0.43,0.08] },
  { id:"r-tech", pageId:"page-47", bbox:[0.55,0.78,0.28,0.07] },
];

export const reviewFields: ExtractedField[] = [
  { id:"f-machine", key:"machine", label:"Machine", raw:"Lathe #4", normalized:"LATHE-04 · Monarch 10EE", confidence:0.97, state:"needs-review", critical:true, regionId:"r-machine" },
  { id:"f-date", key:"serviceDate", label:"Service date", raw:"3/18/19", normalized:"March 18, 2019", confidence:0.95, state:"needs-review", critical:true, regionId:"r-date" },
  { id:"f-symptom", key:"symptom", label:"Symptom", raw:"grinding int. over 1100 rpm", normalized:"Intermittent spindle grinding above 1,100 RPM", confidence:0.91, state:"machine-accepted", critical:false, regionId:"r-symptom" },
  { id:"f-action", key:"action", label:"Work performed", raw:"repl front brg, reset preload; warmup OK", normalized:"Replaced front spindle bearing, reset preload, completed warm-up cycle", confidence:0.86, state:"needs-review", critical:false, regionId:"r-action" },
  { id:"f-part", key:"partNumber", label:"Part number", raw:"6207-2R?-C3", normalized:"6207-2RS-C3", confidence:0.61, state:"required", critical:true, regionId:"r-part" },
  { id:"f-tech", key:"technician", label:"Technician", raw:"E. Ramir??", normalized:"E. Ramirez", confidence:0.78, state:"needs-review", critical:true, regionId:"r-tech" },
];

export const initialAudit: AuditEvent[] = [
  { id:"a1", actor:"Extraction demo", action:"Created draft from known fixture", timestamp:"Today · 9:41 AM" },
  { id:"a2", actor:"Maya Torres", action:"Opened review", timestamp:"Today · 9:44 AM" },
];

export const navItems = ["Overview","Machines","Inbox","Search"] as const;
