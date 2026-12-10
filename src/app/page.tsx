"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, AlertTriangle, ArrowLeft, ArrowRight, BookOpen, Box, Camera, Check,
  ChevronRight, CircleHelp, Clock3, FileCheck2, FileText, History,
  Inbox, Layers3, LockKeyhole, Menu, MoreHorizontal, Plus, RotateCw, Search,
  Settings, ShieldCheck, Sparkles, Upload, UserRound, Wrench, X, ZoomIn, ZoomOut
} from "lucide-react";
import { canPublish, confidenceLabel, createManualDraft, isPublished, markPublished, publicationTarget, type AuditEvent, type ExtractedField } from "@/lib/domain";
import { initialAudit, machines, navItems, regions, repairs, reviewFields, type Machine, type Repair } from "@/lib/data";

type View = "Overview" | "Machines" | "Inbox" | "Search" | "Machine" | "Scan" | "Review";
type Persona = "Manager" | "Technician" | "Auditor";
type ScanStage = "choose" | "processing" | "unknown";

const icons = { Overview: Activity, Machines: Box, Inbox, Search };
const demoFacts = [
  { value: "5", label: "machines indexed", icon: Box },
  { value: "5", label: "confirmed repairs", icon: FileCheck2 },
  { value: "4", label: "fields need eyes", icon: CircleHelp, accent: true },
  { value: "27 yrs", label: "shop memory rescued", icon: History },
];

function StatusChip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "dark" }) {
  return <span className={`chip chip-${tone}`}>{tone === "green" && <Check size={12}/>} {tone === "amber" && <CircleHelp size={12}/>} {tone === "red" && <AlertTriangle size={12}/>} {children}</span>;
}

function Brand() {
  return <div className="brand"><div className="brand-mark"><span/><span/><span/></div><div><strong>Foundry Log</strong><small>Every machine remembers.</small></div></div>;
}

function AppShell({ view, persona, setPersona, navigate, children, reviewCount }: {
  view: View; persona: Persona; setPersona: (p: Persona) => void; navigate: (v: View) => void; children: React.ReactNode; reviewCount: number;
}) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const title = view === "Review" ? "Review extraction" : view === "Machine" ? "Machine memory" : view;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
      <Brand/>
      <nav aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = icons[item];
          const active = view === item || (item === "Machines" && view === "Machine") || (item === "Inbox" && view === "Review");
          return <button key={item} className={active ? "nav-active" : ""} onClick={() => { navigate(item); setMobileMenu(false); }}>
            <Icon size={18}/><span>{item}</span>{item === "Inbox" && <b>{reviewCount}</b>}
          </button>;
        })}
      </nav>
      <button className="scan-side" onClick={() => navigate("Scan")}><Camera size={18}/> Scan records <ArrowRight size={16}/></button>
      <div className="sidebar-foot">
        <div className="shop-badge"><div>NT</div><span><strong>Northstar Tooling</strong><small>Fictional demo shop</small></span></div>
        <label className="persona-label">Viewing as
          <select value={persona} onChange={(e) => setPersona(e.target.value as Persona)}>
            <option>Manager</option><option>Technician</option><option>Auditor</option>
          </select>
        </label>
      </div>
    </aside>
    <div className="main-wrap">
      <div className="demo-banner"><Sparkles size={14}/><span>Fictional sample data · Extraction is simulated</span><span className="demo-separator">•</span><span>No shop records leave this demo</span></div>
      <header className="topbar">
        <button className="mobile-menu" aria-label="Open menu" aria-expanded={mobileMenu} onClick={() => setMobileMenu(true)}><Menu/></button>
        <div><small>NORTHSTAR TOOLING CO.</small><h1>{title}</h1></div>
        <button className="global-search" onClick={() => navigate("Search")}><Search size={17}/><span>Search machine memory</span><kbd>⌘ K</kbd></button>
        <button className="icon-btn inbox-button" aria-label={`${reviewCount} items need review`} onClick={() => navigate("Inbox")}><Inbox size={19}/><i>{reviewCount}</i></button>
        <button className="primary top-scan" onClick={() => navigate("Scan")}><Camera size={17}/> Scan records</button>
      </header>
      <main>{children}</main>
      <footer><span>Foundry Log prototype</span><span>All people, shops, and records are fictional.</span><button onClick={() => window.location.reload()}>Reset demo</button></footer>
    </div>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <button className={view === "Overview" ? "active" : ""} onClick={() => navigate("Overview")}><Activity/><span>Home</span></button>
      <button className={view === "Machines" || view === "Machine" ? "active" : ""} onClick={() => navigate("Machines")}><Box/><span>Machines</span></button>
      <button className="mobile-scan" onClick={() => navigate("Scan")}><span><Camera/></span><b>Scan</b></button>
      <button className={view === "Search" ? "active" : ""} onClick={() => navigate("Search")}><Search/><span>Search</span></button>
      <button className={view === "Inbox" || view === "Review" ? "active" : ""} onClick={() => navigate("Inbox")}><Inbox/><span>Inbox</span></button>
    </nav>
  </div>;
}

function Overview({ navigate }: { navigate: (v: View) => void }) {
  return <div className="page dashboard">
    <section className="hero-row">
      <div><p className="eyebrow">WEDNESDAY · DECEMBER 9</p><h2>Good morning, Maya.</h2><p>Your shop&apos;s memory is getting sharper. Four decisions are waiting for a second set of eyes.</p></div>
      <button className="secondary" onClick={() => navigate("Scan")}><Upload size={17}/> Import a binder</button>
    </section>
    <section className="metric-grid">
      {demoFacts.map(({ value, label, icon: Icon, accent }) => <button key={label} className={`metric-card ${accent ? "metric-accent" : ""}`} onClick={() => accent && navigate("Inbox")}>
        <span className="metric-icon"><Icon/></span><div><strong>{value}</strong><small>{label}</small></div><ChevronRight/>
      </button>)}
    </section>
    <div className="dashboard-grid">
      <section className="panel attention-panel">
        <div className="panel-head"><div><p className="eyebrow">REVIEW QUEUE</p><h3>Needs attention</h3></div><button onClick={() => navigate("Inbox")}>View all <ArrowRight size={15}/></button></div>
        <button className="attention-row" onClick={() => navigate("Review")}>
          <div className="doc-thumb mini-paper"><span>3/18/19</span><i>Lathe #4</i><em>6207-2R?-C3</em></div>
          <div className="attention-copy"><span className="row-title"><strong>Confirm a bearing part number</strong><StatusChip tone="amber">Required</StatusChip></span><p>LATHE-04 · Binder 2, page 47</p><small>“6207-2R?-C3” needs a human decision before publishing.</small></div>
          <div className="queue-time"><span>2 min</span><ChevronRight/></div>
        </button>
        <button className="attention-row" onClick={() => navigate("Review")}>
          <div className="asset-avatar">G</div><div className="attention-copy"><span className="row-title"><strong>Match a record to a machine</strong><StatusChip tone="amber">Review</StatusChip></span><p>Grinding binder · page 11</p><small>Likely GRIND-03, based on “ACC-618” in the margin.</small></div><div className="queue-time"><span>1 min</span><ChevronRight/></div>
        </button>
        <button className="attention-row" onClick={() => navigate("Review")}>
          <div className="asset-avatar">M</div><div className="attention-copy"><span className="row-title"><strong>Missing service date</strong><StatusChip tone="amber">Required</StatusChip></span><p>MILL-02 · Binder 1, page 93</p><small>The year is clear; month and day are not present.</small></div><div className="queue-time"><span>1 min</span><ChevronRight/></div>
        </button>
      </section>
      <aside className="panel rescued-panel">
        <div className="panel-head"><div><p className="eyebrow">THIS WEEK</p><h3>Knowledge rescued</h3></div><BookOpen/></div>
        <div className="rescue-number"><strong>146</strong><span>pages digitized</span></div>
        <div className="ledger-bar"><span style={{width:"72%"}}/></div>
        <div className="rescue-stats"><div><strong>27</strong><small>repair records</small></div><div><strong>11 yrs</strong><small>new coverage</small></div></div>
        <div className="batch-card"><span className="stack-icon"><Layers3/></span><div><strong>Lathe binder · 2008–2019</strong><small>48 pages · finished 34 min ago</small></div><StatusChip tone="green">Ready</StatusChip></div>
        <button className="text-button" onClick={() => navigate("Machines")}>See coverage by machine <ArrowRight size={15}/></button>
      </aside>
    </div>
    <div className="lower-grid">
      <section className="panel">
        <div className="panel-head"><div><p className="eyebrow">SHOP ACTIVITY</p><h3>Recent memory</h3></div><MoreHorizontal/></div>
        <div className="activity-list">
          <div><span className="activity-icon green"><FileCheck2/></span><p><strong>12 records published</strong><small>Maya finished the Lathe binder review</small></p><time>34m</time></div>
          <div><span className="activity-icon"><Upload/></span><p><strong>Binder batch uploaded</strong><small>Eli added 48 pages for LATHE-04</small></p><time>1h</time></div>
          <div><span className="activity-icon"><Wrench/></span><p><strong>Repair logged on CNC-07</strong><small>Carousel proximity sensor realigned</small></p><time>5d</time></div>
        </div>
      </section>
      <section className="panel insight-card">
        <span className="insight-kicker"><Sparkles/> PATTERN FOUND</span><h3>LATHE-04 has a familiar vibration.</h3><p>Three related repairs mention belt tension or spindle bearings. The 2021 fix may help today&apos;s diagnosis.</p>
        <div className="evidence"><ShieldCheck/><span><strong>Evidence, not advice</strong><small>Based on 2 verified records and 1 draft</small></span></div>
        <button onClick={() => navigate("Machine")}>Open machine memory <ArrowRight size={15}/></button>
      </section>
    </div>
  </div>;
}

function MachinesView({ openMachine }: { openMachine: (id: string) => void }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const shown = machines.filter(m => {
    const q = query.toLowerCase();
    const matches = m.name.toLowerCase().includes(q) || m.assetId.toLowerCase().includes(q) || m.location.toLowerCase().includes(q);
    if (filter === "Needs attention") return matches && m.status !== "Running";
    if (filter === "Running") return matches && m.status === "Running";
    if (filter === "Offline") return matches && m.status === "Offline";
    return matches;
  });
  return <div className="page machines-page">
    <section className="section-intro"><div><p className="eyebrow">MACHINE REGISTRY</p><h2>Five machines. One shared memory.</h2><p>Search maintenance history by asset, problem, part, or technician.</p></div><button className="primary"><Plus/> Add machine</button></section>
    <section className="panel machine-table-panel">
      <div className="table-tools"><label className="search-field"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a machine or asset ID"/><kbd>⌘ F</kbd></label><div className="filter-tabs">{["All","Needs attention","Running","Offline"].map(f=><button className={filter===f?"active":""} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><button className="icon-btn" aria-label="Machine table settings"><Settings/></button></div>
      <div className="table-head"><span>Asset / machine</span><span>Location</span><span>History coverage</span><span>Last repair</span><span>Status</span><span/></div>
      <div className="machine-rows">{shown.map(machine => <button className="machine-row" key={machine.id} onClick={()=>openMachine(machine.id)}>
        <span className="machine-identity"><i>{machine.icon}</i><span><b>{machine.assetId}</b><strong>{machine.name}</strong><small>{machine.maker} · {machine.model} · {machine.year}</small></span></span>
        <span data-label="Location">{machine.location}</span>
        <span data-label="Coverage"><b>{machine.records} records</b><small>{machine.coverage}</small></span>
        <span data-label="Last repair">{machine.lastRepair}</span>
        <span data-label="Status"><StatusChip tone={machine.status==="Running"?"green":machine.status==="Watch"?"amber":"red"}>{machine.status}</StatusChip><small>{machine.issue}</small></span>
        <ChevronRight/>
      </button>)}</div>
      <div className="table-foot"><span>Showing {shown.length} of {machines.length} machines</span><span>6 repair records indexed</span></div>
    </section>
  </div>;
}

function MachineView({ machine, goBack, openReview, published }: { machine: Machine; goBack:()=>void; openReview:()=>void; published:boolean }) {
  const machineRepairs = repairs.filter(r=>r.machineId===machine.id).map(r=>published&&r.id==="rep-2019-0318"?{...r,status:"Verified" as const}:r);
  return <div className="page machine-page">
    <button className="back-link" onClick={goBack}><ArrowLeft/> All machines</button>
    <section className="machine-hero">
      <div className="large-avatar">{machine.icon}</div><div className="machine-hero-copy"><p className="asset-code">{machine.assetId}</p><h2>{machine.name}</h2><p>{machine.maker} {machine.model} · {machine.year} · {machine.location}</p><div><StatusChip tone={machine.status==="Running"?"green":machine.status==="Watch"?"amber":"red"}>{machine.status}</StatusChip><span>{machine.records} service records</span><span>{machine.coverage}</span></div></div>
      <div className="machine-actions"><button className="secondary"><FileText/> View QR</button><button className="primary"><Plus/> Add repair</button></div>
    </section>
    <div className="machine-tabs"><button className="active">Timeline</button><button>Documents <b>9</b></button><button>Patterns <b>3</b></button><button>Details</button></div>
    <div className="machine-layout">
      <section className="timeline">
        <div className="timeline-head"><div><p className="eyebrow">COMPLETE HISTORY</p><h3>Repair timeline</h3></div><button><Settings/> Filters</button></div>
        {machineRepairs.length ? machineRepairs.map((r, i)=><RepairEvent key={r.id} repair={r} last={i===machineRepairs.length-1} openReview={openReview}/>) : <div className="empty-state"><BookOpen/><h3>No repair history in this demo</h3><p>Scan a binder page to add the first source-backed record.</p></div>}
      </section>
      <aside className="memory-panel">
        <div className="memory-head"><Sparkles/><div><p className="eyebrow">MACHINE MEMORY</p><h3>What the shop knows</h3></div></div>
        <div className="memory-item"><small>COMMON FAILURE</small><strong>{machine.id==="lathe-04"?"Spindle vibration after warmup":"No recurring failure verified"}</strong><p>{machine.id==="lathe-04"?"Appears in 3 records across 5 years.":"More verified history will reveal patterns."}</p></div>
        <div className="memory-item"><small>KNOWN CHECK</small><strong>{machine.id==="lathe-04"?"Inspect belt deflection first":"Follow manufacturer procedure"}</strong><p>Confirm against the current service manual before work.</p></div>
        <div className="memory-item"><small>COMMON PARTS</small><div className="part-tags"><span>6207-2RS-C3 · unverified</span><span>MB-41</span></div></div>
        <div className="safety-note"><ShieldCheck/><p><strong>Shop memory is evidence—not a procedure.</strong><small>Follow current safety documentation and lockout/tagout rules.</small></p></div>
      </aside>
    </div>
  </div>;
}

function RepairEvent({repair, last, openReview}:{repair:Repair;last:boolean;openReview:()=>void}) {
  return <article className={`timeline-event ${last?"last":""}`}><div className="timeline-dot"><Wrench/></div><div className="event-card">
    <div className="event-top"><div><time>{repair.date}</time><StatusChip tone={repair.status==="Verified"?"green":"amber"}>{repair.status}</StatusChip></div><button onClick={openReview}>{repair.source} <ChevronRight/></button></div>
    <h4>{repair.symptom}</h4>
    <div className="event-flow"><div><small>FOUND</small><p>{repair.cause}</p></div><ArrowRight/><div><small>FIXED</small><p>{repair.action}</p></div></div>
    <div className="event-meta"><span><Wrench/> {repair.part}</span><span><UserRound/> {repair.technician}</span><span><Clock3/> {repair.downtime}</span></div>
  </div></article>;
}

function InboxView({ openReview }:{openReview:()=>void}) {
  const items = [
    ["Required","Confirm bearing part number","LATHE-04 · Binder 2, page 47","The final character is ambiguous.","2 min"],
    ["Review","Match record to machine","Grinding binder · page 11","Likely GRIND-03 from the model note.","1 min"],
    ["Required","Service date not present","MILL-02 · Binder 1, page 93","Choose not present or add from context.","1 min"],
    ["Review","Technician surname unclear","LATHE-04 · Binder 2, page 47","Possible match: E. Ramirez.","1 min"],
  ];
  return <div className="page inbox-page"><section className="section-intro"><div><p className="eyebrow">HUMAN REVIEW</p><h2>Four decisions stand between paper and history.</h2><p>Nothing becomes an official machine record until someone at Northstar confirms it.</p></div><div className="progress-ring"><strong>78%</strong><span>batch reviewed</span></div></section>
    <section className="panel queue-panel"><div className="queue-toolbar"><div className="filter-tabs"><button className="active">All <b>4</b></button><button>Required <b>2</b></button><button>Recommended <b>2</b></button></div><button className="secondary">Assign reviewer</button></div>
      {items.map((it,i)=><button className="queue-item" key={it[1]} onClick={openReview}><span className="queue-number">{String(i+1).padStart(2,"0")}</span><span><StatusChip tone="amber">{it[0]}</StatusChip><strong>{it[1]}</strong><small>{it[2]}</small></span><p>{it[3]}</p><time>{it[4]}</time><ChevronRight/></button>)}
    </section>
    <div className="trust-strip"><ShieldCheck/><div><strong>Human decisions stay attached to the record.</strong><p>Every correction logs who changed what, when, and why. Original page evidence never changes.</p></div><button onClick={openReview}>Review the next item <ArrowRight/></button></div>
  </div>;
}

function SearchView({ openMachine, openReview }:{openMachine:(id:string)=>void;openReview:()=>void}) {
  const [query,setQuery]=useState("");
  const [includeDrafts,setIncludeDrafts]=useState(false);
  const q=query.toLowerCase().trim();
  const results=useMemo(()=>repairs.filter(r=>(includeDrafts||r.status==="Verified")&&(!q || [r.symptom,r.cause,r.action,r.part,r.technician,machines.find(m=>m.id===r.machineId)?.assetId].join(" ").toLowerCase().includes(q))),[q,includeDrafts]);
  return <div className="page search-page"><section className="search-hero"><p className="eyebrow">SEARCH MACHINE MEMORY</p><h2>Ask the shop what happened before.</h2><label className="big-search"><Search/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={'Try “grinding noise” or “6207-2RS-C3”'}/>{query&&<button onClick={()=>setQuery("")} aria-label="Clear search"><X/></button>}<kbd>↵</kbd></label><div className="suggestions"><span>Try:</span>{["grinding noise","belt tension","tool changer 113","E. Ramirez"].map(s=><button key={s} onClick={()=>setQuery(s)}>{s}</button>)}</div></section>
    <section className="search-results"><div className="result-tools"><div><strong>{results.length} repair records</strong><span>{q?<> matching “{query}”</>:<> across all verified history</>}</span></div><div className="filter-tabs"><button className="active">All machines</button><button>Any date</button><button>Verified</button></div><label className="toggle"><input type="checkbox" checked={includeDrafts} onChange={e=>setIncludeDrafts(e.target.checked)}/><span/> Include unverified</label></div>
      <div className="results-layout"><div className="result-list">{results.length?results.map(r=>{const m=machines.find(m=>m.id===r.machineId)!;return <article className="result-card" key={r.id}><div className="result-source"><span className="source-thumb"><FileText/></span><button onClick={openReview}>{r.source}</button></div><div className="result-main"><div><button className="asset-link" onClick={()=>openMachine(m.id)}>{m.assetId}</button><span>{r.date}</span><StatusChip tone={r.status==="Verified"?"green":"amber"}>{r.status}</StatusChip></div><h3>{r.symptom}</h3><p><strong>Resolution:</strong> {r.action}</p><div><span><Wrench/> {r.part}</span><span><UserRound/> {r.technician}</span></div></div><button className="open-result" onClick={()=>openMachine(m.id)} aria-label="Open machine record"><ChevronRight/></button></article>}) : <div className="empty-state"><Search/><h3>No shop memory matches that yet.</h3><p>Try a machine ID, symptom, part number, or technician.</p><button onClick={()=>setQuery("")}>Clear search</button></div>}</div>
      <aside className="search-help"><Sparkles/><h3>Search sees both the record and the handwriting.</h3><p>Foundry Log indexes normalized repair details alongside the untouched transcription.</p><div><span>grindng</span><ArrowRight/><span>grinding</span></div><small>Original misspellings remain traceable.</small></aside></div>
    </section></div>;
}

function ScanView({ startSample, openUnknown, stage }:{startSample:()=>void;openUnknown:(name:string)=>void;stage:ScanStage}) {
  const inputRef=useRef<HTMLInputElement>(null);
  if(stage==="processing") return <div className="page processing-page"><div className="processing-card"><div className="scan-preview mini-paper large"><span>3/18/19</span><i>LATHE #4</i><em>repl. front brg...</em><b/></div><div className="processing-copy"><p className="eyebrow">KNOWN DEMO FIXTURE</p><h2>Reading page 47…</h2><p>This deterministic sample maps each field to a known source region. No external AI service is being called.</p><ol><li className="done"><Check/>Uploaded</li><li className="done"><Check/>Page prepared</li><li className="active"><span/>Reading handwriting</li><li><span/>Matching machine</li><li><span/>Preparing review</li></ol><div className="processing-note"><ShieldCheck/><span><strong>Trust boundary</strong><small>Only this known sample receives fixture extraction.</small></span></div></div></div></div>;
  return <div className="page scan-page"><section className="section-intro"><div><p className="eyebrow">DIGITIZE MACHINE MEMORY</p><h2>Turn a binder page into a repair record.</h2><p>Start with the known sample or upload your own page to see the honest manual-review fallback.</p></div><StatusChip tone="dark"><LockKeyhole/> Demo mode</StatusChip></section>
    <div className="scan-grid"><section className="drop-panel"><div className="camera-illustration"><div className="paper-stack"><span/><span/><div><i>MAINTENANCE LOG</i><b>LATHE #4</b><em>replaced bearing</em></div></div><span className="camera-ring"><Camera/></span></div><h3>Bring an old record back to life.</h3><p>JPG, PNG, or PDF · up to 10 pages · 15 MB max</p><button className="primary large-button" onClick={startSample}><Sparkles/> Try the sample binder page</button><button className="secondary large-button" onClick={()=>inputRef.current?.click()}><Upload/> Choose your own file</button><input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.pdf" hidden onChange={e=>e.target.files?.[0]&&openUnknown(e.target.files[0].name)}/><small>Your upload stays in this browser demo.</small></section>
      <aside className="scan-guide"><p className="eyebrow">WHAT HAPPENS NEXT</p>{[["1","Prepare the page","A clean, source-preserving copy is created."],["2","Structure the history","Known samples use deterministic demo extraction."],["3","Put a person in charge","Every field waits for human confirmation."],["4","Make it searchable","Approved records join the machine timeline."]].map(x=><div key={x[0]}><span>{x[0]}</span><p><strong>{x[1]}</strong><small>{x[2]}</small></p></div>)}<div className="honesty-card"><ShieldCheck/><p><strong>Unknown files are never “read” by the demo.</strong><small>They open as an unscored manual draft with every field unresolved.</small></p></div></aside>
    </div></div>;
}

function UnknownUpload({ fileName, startManual, back }:{fileName:string;startManual:()=>void;back:()=>void}) {
  return <div className="page unknown-page"><div className="unknown-card"><span className="unknown-icon"><ShieldCheck/></span><p className="eyebrow">HONEST DEMO FALLBACK</p><h2>We did not read this page.</h2><p><strong>{fileName}</strong> is not a known demo fixture. No extracted values, confidence scores, or machine matches have been generated.</p><div className="unknown-explain"><div><Check/><span><strong>Your file was accepted locally</strong><small>It has not been sent to an OCR or AI service.</small></span></div><div><X/><span><strong>No claims were invented</strong><small>Every field will begin empty and require a person.</small></span></div></div><button className="primary" onClick={startManual}>Start an unscored manual draft <ArrowRight/></button><button className="text-button" onClick={back}>Choose a different file</button></div></div>;
}

function SourceDocument({activeRegion,unknown}:{activeRegion:string|null;unknown:boolean}) {
  return <div className="source-canvas"><div className="viewer-toolbar"><span>{unknown?"Uploaded page":"Page 47 of 48"}</span><div><button aria-label="Zoom out"><ZoomOut/></button><b>100%</b><button aria-label="Zoom in"><ZoomIn/></button><button aria-label="Rotate"><RotateCw/></button></div></div>
    <div className="paper-stage"><div className="binder-page">
      <div className="page-holes"><i/><i/><i/></div><p className="page-title">{unknown?"UPLOADED DOCUMENT · MANUAL DRAFT":"NORTHSTAR TOOLING CO. · MAINTENANCE LOG"}</p>
      {unknown ? <div className="unknown-paper"><FileText/><strong>Uploaded page</strong><span>Content intentionally not interpreted in demo mode.</span></div> : <>
        <div className="paper-field date"><small>DATE</small><span>3 / 18 / 19</span></div><div className="paper-field asset"><small>MACHINE</small><span>Lathe #4</span></div>
        <div className="ruled-copy"><p>Noise / issue:</p><strong>grinding int. over 1100 rpm</strong><p>Work done:</p><strong>repl front brg, reset preload;<br/>ran warm-up — OK</strong><p>Part:</p><strong className="ambiguous">6207-2R<span>?</span>-C3</strong><em>check suffix!</em></div>
        <div className="signature">E. Ramir<span>??</span></div><div className="grease"/>
        {regions.map(r=><span aria-hidden="true" key={r.id} className={`source-region ${activeRegion===r.id?"active":""}`} style={{left:`${r.bbox[0]*100}%`,top:`${r.bbox[1]*100}%`,width:`${r.bbox[2]*100}%`,height:`${r.bbox[3]*100}%`}}/>)}
      </>}
      <div className="page-foot">{unknown?"UNSCORED · NOT INTERPRETED":"BINDER 2 · LATHE MAINTENANCE · PAGE 47"}</div>
    </div></div></div>;
}

function ReviewView({ fields, setFields, audit, setAudit, unknown, persona, publish, back, alreadyPublished }:{
  fields:ExtractedField[];setFields:React.Dispatch<React.SetStateAction<ExtractedField[]>>;audit:AuditEvent[];setAudit:React.Dispatch<React.SetStateAction<AuditEvent[]>>;
  unknown:boolean;persona:Persona;publish:()=>void;back:()=>void;alreadyPublished:boolean;
}) {
  const [active,setActive]=useState(fields[0]?.id||"");
  const [mobileMode,setMobileMode]=useState<"source"|"fields">("fields");
  const activeField=fields.find(f=>f.id===active);
  const resolved=fields.filter(f=>["human-verified","illegible","not-present"].includes(f.state)).length;
  const readonly=persona==="Auditor" || alreadyPublished;
  const updateField=(id:string, patch:Partial<ExtractedField>, action:string)=>{
    const current=fields.find(f=>f.id===id);
    if(!current || readonly) return;
    const next={...current,...patch};
    setFields(prev=>prev.map(f=>f.id===id?next:f));
    setAudit(a=>[...a,{id:crypto.randomUUID(),actor:persona==="Manager"?"Maya Torres":"Eli Santos",action:`${action} · ${current.label}`,before:current.normalized,after:next.normalized,reason:action,timestamp:"Just now"}]);
  };
  const resolve=(id:string,state:"human-verified"|"illegible"|"not-present")=>{
    const target=fields.find(f=>f.id===id);
    if(!target || readonly || (state==="human-verified" && unknown && !target.normalized.trim())) return;
    updateField(id,{state},state==="human-verified"?"Confirmed field":state==="illegible"?"Marked illegible":"Marked not present");
  };
  useEffect(()=>{
    const onKey=(e:KeyboardEvent)=>{
      if(["INPUT","TEXTAREA","SELECT"].includes((e.target as HTMLElement).tagName))return;
      const i=fields.findIndex(f=>f.id===active);
      if(e.key.toLowerCase()==="j")setActive(fields[(i+1)%fields.length].id);
      if(e.key.toLowerCase()==="k")setActive(fields[(i-1+fields.length)%fields.length].id);
      if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
      if(e.key.toLowerCase()==="a")resolve(active,"human-verified");
      if(e.key.toLowerCase()==="i")resolve(active,"illegible");
    };window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);
  });
  return <div className="review-page">
    <div className="review-top"><button className="back-link" onClick={back}><ArrowLeft/> Review queue</button><div><span className="autosave"><Check/> Session changes only</span><StatusChip tone={unknown?"amber":"dark"}>{unknown?"Manual draft · unscored":"Known demo fixture"}</StatusChip></div></div>
    {unknown&&<div className="manual-banner"><ShieldCheck/><div><strong>This file was not read by the demo.</strong><span>All values are manual, unscored, and unresolved until you enter and confirm them.</span></div></div>}
    <div className="mobile-review-toggle"><button className={mobileMode==="source"?"active":""} onClick={()=>setMobileMode("source")}>Read page</button><button className={mobileMode==="fields"?"active":""} onClick={()=>setMobileMode("fields")}>Check fields <b>{fields.length-resolved}</b></button></div>
    <div className="review-workspace">
      <section className={`source-pane ${mobileMode==="source"?"mobile-show":""}`}><SourceDocument activeRegion={activeField?.regionId||null} unknown={unknown}/><div className="source-caption"><ShieldCheck/><p><strong>Original evidence stays untouched.</strong><span>Highlights point to normalized 0–1 source regions.</span></p></div></section>
      <section className={`fields-pane ${mobileMode==="fields"?"mobile-show":""}`}>
        <div className="fields-head"><div><p className="eyebrow">REPAIR RECORD · DRAFT</p><h2>{unknown?"Manual repair record":"March 18, 2019 repair"}</h2><span>{unknown?"Uploaded page":"LATHE-04 · Monarch 10EE"} · {resolved} of {fields.length} fields resolved</span></div><div className="review-progress"><span style={{width:`${resolved/fields.length*100}%`}}/></div></div>
        <div className="field-list">{fields.map((field,index)=>{
          const isResolved=["human-verified","illegible","not-present"].includes(field.state);
          return <article key={field.id} onClick={()=>setActive(field.id)} className={`field-card ${active===field.id?"active":""} ${isResolved?"resolved":""}`}>
            <div className="field-label"><span>{String(index+1).padStart(2,"0")}</span><div><strong>{field.label}</strong><small>{confidenceLabel(field)}</small></div>{isResolved?<StatusChip tone="green">{field.state==="human-verified"?"Verified":field.state==="illegible"?"Illegible":"Not present"}</StatusChip>:<StatusChip tone="amber">{field.critical?"Required":"Review"}</StatusChip>}</div>
            <label><span className="sr-only">{field.label}</span><input disabled={readonly||field.state==="illegible"||field.state==="not-present"} value={field.normalized} placeholder={unknown?"Enter value manually":""} onFocus={()=>setActive(field.id)} onChange={e=>updateField(field.id,{normalized:e.target.value,state:field.critical?"required":"needs-review"},"Edited field")}/></label>
            {!isResolved&&<div className="field-actions"><button disabled={readonly||(!field.normalized&&unknown)} className="accept" onClick={e=>{e.stopPropagation();setActive(field.id);resolve(field.id,"human-verified");}}><Check/> Confirm</button><button disabled={readonly} onClick={e=>{e.stopPropagation();resolve(field.id,"illegible");}}><CircleHelp/> Illegible</button><button disabled={readonly} onClick={e=>{e.stopPropagation();resolve(field.id,"not-present");}}><X/> Not present</button></div>}
          </article>;
        })}</div>
        <div className="keyboard-legend"><span><kbd>J</kbd><kbd>K</kbd> move</span><span><kbd>A</kbd> confirm</span><span><kbd>I</kbd> illegible</span></div>
        <div className="audit-peek"><div className="panel-head"><h3>Decision trail</h3><span>{audit.length} events</span></div>{audit.slice(-3).reverse().map(a=><div key={a.id}><History/><p><strong>{a.action}</strong><small>{a.actor} · {a.timestamp}</small></p></div>)}</div>
        <div className="publish-bar"><div>{alreadyPublished?<><Check/><p><strong>Published and locked</strong><small>This record is already in machine history.</small></p></>:canPublish(fields)?<><Check/><p><strong>Ready to publish</strong><small>Every field has a human decision.</small></p></>:<><LockKeyhole/><p><strong>{fields.length-resolved} decisions remaining</strong><small>Resolve every field before publishing.</small></p></>}</div><button className="primary" disabled={!canPublish(fields)||readonly||alreadyPublished} onClick={publish}>{alreadyPublished?"Already published":readonly?"Auditor is read-only":"Publish to machine history"} <ArrowRight/></button></div>
      </section>
    </div>
  </div>;
}

export default function FoundryLogApp() {
  const [view,setView]=useState<View>("Overview");
  const [persona,setPersona]=useState<Persona>("Manager");
  const [selectedMachine,setSelectedMachine]=useState("lathe-04");
  const [scanStage,setScanStage]=useState<ScanStage>("choose");
  const [unknownFile,setUnknownFile]=useState<string|null>(null);
  const [fields,setFields]=useState<ExtractedField[]>(reviewFields.map(f=>({...f})));
  const [audit,setAudit]=useState<AuditEvent[]>(initialAudit);
  const [publication,setPublication]=useState({fixture:false,manual:false});
  const [fixtureSnapshot,setFixtureSnapshot]=useState<ExtractedField[]|null>(null);
  const [toast,setToast]=useState("");
  const navigate=(next:View)=>{setView(next);window.scrollTo({top:0,behavior:"smooth"});};
  const openMachine=(id:string)=>{setUnknownFile(null);setSelectedMachine(id);navigate("Machine");};
  const denyAuditor=()=>{setToast("Auditor mode is read-only. Switch persona to create or edit records.");setTimeout(()=>setToast(""),4000);};
  const openFixtureReview=()=>{setUnknownFile(null);setFields((publication.fixture&&fixtureSnapshot?fixtureSnapshot:reviewFields).map(f=>({...f})));navigate("Review");};
  const startSample=()=>{if(persona==="Auditor"){denyAuditor();return;}setUnknownFile(null);setScanStage("processing");setFields((publication.fixture&&fixtureSnapshot?fixtureSnapshot:reviewFields).map(f=>({...f})));setTimeout(()=>{setScanStage("choose");navigate("Review");},1800);};
  const openUnknown=(name:string)=>{if(persona==="Auditor"){denyAuditor();return;}setUnknownFile(name);setScanStage("unknown");};
  const startManual=()=>{if(persona==="Auditor"){denyAuditor();return;}setPublication(state=>({...state,manual:false}));setFields(createManualDraft(reviewFields));navigate("Review");};
  const publish=()=>{const target=publicationTarget(Boolean(unknownFile));if(isPublished(publication,Boolean(unknownFile))||persona==="Auditor")return;setPublication(state=>markPublished(state,target));if(target==="fixture")setFixtureSnapshot(fields.map(f=>({...f})));setAudit(a=>[...a,{id:crypto.randomUUID(),actor:persona==="Manager"?"Maya Torres":"Eli Santos",action:"Published repair record",reason:"All fields human-resolved",timestamp:"Just now"}]);if(unknownFile){setToast("Manual repair published without an automatic machine match.");navigate("Machines");}else{setSelectedMachine("lathe-04");setToast("Repair published to LATHE-04 machine history.");navigate("Machine");}setTimeout(()=>setToast(""),4500);};
  useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();navigate("Search");}};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[]);
  const content=()=>{
    if(view==="Overview")return <Overview navigate={navigate}/>;
    if(view==="Machines")return <MachinesView openMachine={openMachine}/>;
    if(view==="Machine")return <MachineView machine={machines.find(m=>m.id===selectedMachine)!} goBack={()=>navigate("Machines")} openReview={openFixtureReview} published={publication.fixture}/>;
    if(view==="Inbox")return <InboxView openReview={openFixtureReview}/>;
    if(view==="Search")return <SearchView openMachine={openMachine} openReview={openFixtureReview}/>;
    if(view==="Scan"&&scanStage==="unknown"&&unknownFile)return <UnknownUpload fileName={unknownFile} startManual={startManual} back={()=>setScanStage("choose")}/>;
    if(view==="Scan")return <ScanView startSample={startSample} openUnknown={openUnknown} stage={scanStage}/>;
    if(view==="Review")return <ReviewView fields={fields} setFields={setFields} audit={audit} setAudit={setAudit} unknown={!!unknownFile} persona={persona} publish={publish} back={()=>navigate("Inbox")} alreadyPublished={isPublished(publication,Boolean(unknownFile))}/>;
    return null;
  };
  return <AppShell view={view} persona={persona} setPersona={setPersona} navigate={navigate} reviewCount={publication.fixture?3:4}>{content()}{toast&&<div className="toast" role="status" aria-live="polite"><Check/><span>{toast}</span><button aria-label="Dismiss notification" onClick={()=>setToast("")}><X/></button></div>}</AppShell>;
}
