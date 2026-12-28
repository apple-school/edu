"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Plus, X, Pencil, Trash2, Settings2, ArrowUp, ArrowDown } from "lucide-react";
import { NepaliDate } from "nepdate-core";
import { createClient } from "@/lib/supabase/client";
import { useSiteContent } from "@/lib/site-content";
import {
  CALENDAR_TYPES_KEY, CalendarEntryType, normalizeTypeId, parseCalendarTypes,
  resolveCalendarType, serializeCalendarTypes, slugifyTypeId,
} from "@/lib/calendarTypes";

type EntrySource = "holiday" | "event";
type CalendarEntry = {
  id: string;
  day: string;
  title: string;
  description: string | null;
  day_type: string;
  is_holiday: boolean;
  color: string;
  source: EntrySource;
  location?: string | null;
  is_published?: boolean;
};
const months = ["वैशाख / Baisakh","जेठ / Jestha","असार / Ashadh","साउन / Shrawan","भदौ / Bhadra","असोज / Ashwin","कार्तिक / Kartik","मंसिर / Mangsir","पुष / Poush","माघ / Magh","फागुन / Falgun","चैत / Chaitra"];
const weekdays = ["आइत","सोम","मंगल","बुध","बिही","शुक्र","शनि"];
const colourPresets = [
  { name: "Apple Red", value: "#dc2626" }, { name: "Leaf Green", value: "#16a34a" },
  { name: "Amber", value: "#d97706" }, { name: "Blue", value: "#2563eb" },
  { name: "Teal", value: "#0891b2" }, { name: "Purple", value: "#9333ea" },
  { name: "Indigo", value: "#4f46e5" }, { name: "Grey", value: "#64748b" },
  { name: "Pink", value: "#db2777" }, { name: "Brown", value: "#92400e" },
];
const iso = (date:NepaliDate) => {
  const g=date.toGregorian();
  return new Date(Date.UTC(g.year,g.month-1,g.day)).toISOString().slice(0,10);
};
const bsToday = () => iso(NepaliDate.today("Asia/Kathmandu"));
const kathmanduDay = (value:string) => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kathmandu",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));
/** Stored title is one column, conventionally "Nepali / English". Split for editing, recombine on save. */
function splitTitle(title:string):{ne:string;en:string} {
  const parts = title.split(" / ");
  if (parts.length >= 2) return { ne: parts[0].trim(), en: parts.slice(1).join(" / ").trim() };
  return /[\u0900-\u097F]/.test(title) ? { ne: title.trim(), en: "" } : { ne: "", en: title.trim() };
}

export default function BsCalendar({ canManage=false }:{canManage?:boolean}) {
  const { text } = useSiteContent();
  const entryTypes = useMemo(() => parseCalendarTypes(text(CALENDAR_TYPES_KEY, "")), [text]);
  const today = NepaliDate.today("Asia/Kathmandu");
  const [year,setYear] = useState(today.year);
  const [month,setMonth] = useState(today.month);
  const [entries,setEntries] = useState<CalendarEntry[]>([]);
  const [selected,setSelected] = useState(bsToday());
  const [showForm,setShowForm] = useState(false);
  const [showTypes,setShowTypes] = useState(false);
  const [editingEntry,setEditingEntry] = useState<CalendarEntry|null>(null);
  const [titleNe,setTitleNe] = useState("");
  const [titleEn,setTitleEn] = useState("");
  const [description,setDescription] = useState("");
  const [kind,setKind] = useState("holiday");
  const [color,setColor] = useState("#dc2626");
  const [location,setLocation] = useState("");
  const [published,setPublished] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [loadError,setLoadError] = useState("");
  const [typesNotice,setTypesNotice] = useState("");
  const [draftTypes,setDraftTypes] = useState<CalendarEntryType[]>([]);
  const [newType,setNewType] = useState({ label_en:"", label_ne:"", colour:"#16a34a" });
  const [typesError,setTypesError] = useState("");
  const [actionError,setActionError] = useState("");
  const loadSeq = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const typesRef = useRef<HTMLDivElement>(null);
  const recordType:EntrySource = kind === "holiday" ? "holiday" : "event";
  const combinedTitle = [titleNe.trim(), titleEn.trim()].filter(Boolean).join(" / ");
  const activeType = resolveCalendarType(entryTypes, kind);
  /** Chips include the entry's own type even if an admin later deleted it from the list. */
  const chipTypes = entryTypes.some(t=>t.id===kind) ? entryTypes : [...entryTypes, activeType];

  const first = NepaliDate.of(year,month,1);
  const cells = useMemo(() => {
    const start = NepaliDate.of(year,month,1);
    return [...Array(start.weekday).fill(null), ...Array.from({length:start.monthLength},(_,i)=>i+1)];
  },[year,month]);
  const dateForDay = (d:number) => iso(NepaliDate.of(year,month,d));
  const byDay = useMemo(() => {
    const result = new Map<string,CalendarEntry[]>();
    entries.forEach(entry => result.set(entry.day,[...(result.get(entry.day)??[]),entry]));
    return result;
  },[entries]);
  const selectedEntries = byDay.get(selected) ?? [];
  const selectedBS = useMemo(() => {
    const [y,m,d] = selected.split("-").map(Number);
    try { return NepaliDate.fromGregorian({year:y,month:m,day:d}).long({weekday:true}); }
    catch { return ""; }
  },[selected]);

  async function load() {
    const seq=++loadSeq.current;
    const sb=createClient();
    if(!sb) return;
    setLoadError("");
    const start=iso(NepaliDate.of(year,month,1));
    const end=iso(NepaliDate.of(year,month,1).addMonths(1).addDays(-1));
    let eventQuery = sb.from("events").select("id,title,description,category,starts_at,location,color,is_published")
      .gte("starts_at",start+"T00:00:00+05:45").lte("starts_at",end+"T23:59:59+05:45");
    if (!canManage) eventQuery = eventQuery.eq("is_published",true);
    const [calendarRows,eventRows]=await Promise.all([
      sb.from("school_calendar_days").select("day,title,description,day_type,is_holiday,is_published,color").gte("day",start).lte("day",end).order("day"),
      eventQuery
    ]);
    if(seq!==loadSeq.current) return; // a newer month load superseded this one
    if(calendarRows.error||eventRows.error) setLoadError("Some calendar entries could not be loaded. Please refresh the page.");
    type HolidayRow={day:string;title:string;description:string|null;day_type:string;is_holiday:boolean;is_published?:boolean;color:string|null};
    type EventRow={id:string;title:string;description:string|null;category:string|null;starts_at:string;location:string|null;color:string|null;is_published?:boolean};
    const holidayEntries=((calendarRows.data??[]) as HolidayRow[]).filter(e=>canManage||e.is_published!==false).map(e=>({
      id:String(e.day),day:String(e.day),title:e.title,description:e.description,
      day_type:normalizeTypeId(e.day_type)||"holiday",is_holiday:e.is_holiday,
      color:e.color||resolveCalendarType(entryTypes,e.day_type).colour,source:"holiday" as EntrySource,
      is_published:e.is_published!==false
    }));
    const eventEntries=((eventRows.data??[]) as EventRow[]).filter(e=>canManage||e.is_published!==false).map(e=>({
      id:e.id,day:kathmanduDay(e.starts_at),title:e.title,description:e.description,
      day_type:normalizeTypeId(e.category)||"event",is_holiday:false,
      color:e.color||resolveCalendarType(entryTypes,e.category).colour,
      source:"event" as EntrySource,location:e.location,is_published:e.is_published!==false
    }));
    setEntries([...holidayEntries,...eventEntries]);
  }
  useEffect(()=>{void load();},[year,month]);
  function shift(delta:number) {
    const next=first.addMonths(delta);
    setYear(next.year); setMonth(next.month);
  }
  function goToday() {
    const now=NepaliDate.today("Asia/Kathmandu");
    setYear(now.year); setMonth(now.month); setSelected(bsToday());
  }
  const monthEntries = useMemo(() => [...entries].sort((a,b)=>a.day.localeCompare(b.day)), [entries]);

  /* Modal keyboard basics: Escape closes, Tab stays inside, first field focused. */
  useEffect(() => {
    if (!showForm && !showTypes) return;
    const root = showForm ? formRef.current : typesRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusables = () => Array.from(root?.querySelectorAll<HTMLElement>(
      'button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') ?? [])
      .filter(el => el.offsetParent !== null);
    const firstField = root?.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0];
    firstField?.focus();
    const onKey = (e:KeyboardEvent) => {
      if (e.key === "Escape") { setShowForm(false); setShowTypes(false); }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const firstEl = items[0], lastEl = items[items.length-1];
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [showForm, showTypes]);

  function openNew() {
    const def = entryTypes[0] ?? resolveCalendarType(entryTypes,"holiday");
    setEditingEntry(null);setTitleNe("");setTitleEn("");setDescription("");
    setKind(def.id);setColor(def.colour);setLocation("");setPublished(true);setError("");setShowForm(true);
  }
  function openEdit(entry:CalendarEntry) {
    const parts = splitTitle(entry.title);
    setEditingEntry(entry);setTitleNe(parts.ne);setTitleEn(parts.en);setDescription(entry.description??"");
    setKind(normalizeTypeId(entry.day_type)||"event");setColor(entry.color);
    setLocation(entry.location??"");setPublished(entry.is_published!==false);setError("");setShowForm(true);
  }
  function changeKind(value:string) {
    setKind(value);
    setColor(resolveCalendarType(entryTypes,value).colour);
  }
  async function saveEntry(e:React.FormEvent) {
    e.preventDefault();setError("");
    if(!canManage){setError("Only Owners and Admins can change the calendar.");return;}
    if(!combinedTitle){setError("Please add a title in Nepali, English, or both.");return;}
    setBusy(true);
    const sb=createClient();
    if(!sb){setError("Supabase settings are not available.");setBusy(false);return;}
    const [y,m,d]=selected.split("-").map(Number);
    const bs=NepaliDate.fromGregorian({year:y,month:m,day:d});
    let err:{message:string}|null=null;
    try {
    if(recordType==="holiday") {
      /* Snapshot any holiday already on this day so a failed move can be rolled back. */
      const priorHoliday=entries.find(en=>en.source==="holiday"&&en.day===selected&&!(editingEntry?.source==="holiday"&&editingEntry.day===selected));
      const result=await sb.from("school_calendar_days").upsert({
        day:selected,bs_year:bs.year,bs_month:bs.month,bs_day:bs.day,
        bs_month_name:months[bs.month-1],title:combinedTitle,description,day_type:"holiday",
        is_holiday:true,color,is_published:published
      });
      err=result.error;
      /* Type changed from event → holiday: only now remove the old event row. */
      if(!err&&editingEntry?.source==="event") {
        const del=await sb.from("events").delete().eq("id",editingEntry.id);
        if(del.error) {
          /* Roll back the new holiday so the entry is not duplicated. */
          if(priorHoliday) await sb.from("school_calendar_days").upsert({day:priorHoliday.day,title:priorHoliday.title,description:priorHoliday.description,day_type:"holiday",is_holiday:true,color:priorHoliday.color,is_published:priorHoliday.is_published!==false});
          else await sb.from("school_calendar_days").delete().eq("day",selected);
          err={message:`Could not move this entry (${del.error.message}). Nothing was changed — please try again.`};
        }
      }
    } else {
      const payload={title:combinedTitle,description,category:kind,starts_at:selected+"T00:00:00+05:45",location:location||null,color,is_published:published};
      const movingFromHoliday=editingEntry?.source==="holiday";
      const result=editingEntry?.source==="event"&&editingEntry.id
        ? await sb.from("events").update(payload).eq("id",editingEntry.id)
        : await sb.from("events").insert(payload).select("id").single();
      err=result.error;
      if(!err&&movingFromHoliday&&editingEntry) {
        const del=await sb.from("school_calendar_days").delete().eq("day",editingEntry.day);
        if(del.error) {
          const newId=(result.data as {id?:string}|null)?.id;
          if(newId) await sb.from("events").delete().eq("id",newId);
          err={message:`Could not move this entry (${del.error.message}). Nothing was changed — please try again.`};
        }
      }
    }
    } catch (e) { err={message:e instanceof Error?e.message:"Could not save this entry. Please try again."}; }
    if(err) setError(err.message);
    else {setShowForm(false);setEditingEntry(null);await load();}
    setBusy(false);
  }
  async function removeEntry(entry:CalendarEntry) {
    const sb=createClient();if(!sb||!canManage)return;
    if(!window.confirm("Remove this calendar entry?"))return;
    const result=entry.source==="holiday"
      ? await sb.from("school_calendar_days").delete().eq("day",entry.day)
      : await sb.from("events").delete().eq("id",entry.id);
    if(result.error)setActionError(`Could not remove this entry: ${result.error.message}`);else{setActionError("");await load();}
  }

  const unpublished = entries.filter(e=>e.is_published===false);
  async function publishEntries(list:CalendarEntry[]) {
    const sb=createClient();if(!sb||!canManage||!list.length)return;
    setBusy(true);setError("");
    const holidays=list.filter(e=>e.source==="holiday"), events=list.filter(e=>e.source==="event");
    /* Sequential so a partial failure can be reported precisely (no silent half-publish). */
    let publishedCount=0; let err:{message:string}|null=null;
    try {
      if(holidays.length){const r=await sb.from("school_calendar_days").update({is_published:true}).in("day",holidays.map(e=>e.day)).select("day");if(r.error)err=r.error;else publishedCount+=r.data?.length??holidays.length;}
      if(!err&&events.length){const r=await sb.from("events").update({is_published:true}).in("id",events.map(e=>e.id)).select("id");if(r.error)err=r.error;else publishedCount+=r.data?.length??events.length;}
    } catch (e) { err={message:e instanceof Error?e.message:"Publish failed."}; }
    if(err)setActionError(publishedCount>0
      ? `Published ${publishedCount} of ${list.length} entries, then stopped: ${err.message}. The rest are still drafts — press Publish again to retry.`
      : `Could not publish: ${err.message}. Nothing was published.`);
    else setActionError("");
    await load();
    setBusy(false);
  }

  /* ---- Manage Entry Types (Owner/Admin) ---- */
  const typeUsage = useMemo(() => {
    const counts:Record<string,number> = {};
    entries.forEach(e=>{ const id=normalizeTypeId(e.day_type); counts[id]=(counts[id]??0)+1; });
    return counts;
  },[entries]);
  function openTypes() {
    setDraftTypes(entryTypes.map(t=>({...t})));
    setNewType({label_en:"",label_ne:"",colour:"#16a34a"});
    setTypesError("");setShowTypes(true);
  }
  function addDraftType() {
    const label_en=newType.label_en.trim();
    if(!label_en){setTypesError("Give the new entry type an English name first, for example “Field Trip”.");return;}
    let id=slugifyTypeId(label_en), n=2;
    while(draftTypes.some(t=>t.id===id)) id=`${slugifyTypeId(label_en)}_${n++}`;
    setDraftTypes([...draftTypes,{id,label_en,label_ne:newType.label_ne.trim(),colour:newType.colour}]);
    setNewType({label_en:"",label_ne:"",colour:"#16a34a"});setTypesError("");
  }
  function moveDraftType(index:number,delta:number) {
    const next=[...draftTypes], target=index+delta;
    if(target<0||target>=next.length)return;
    [next[index],next[target]]=[next[target],next[index]];
    setDraftTypes(next);
  }
  function deleteDraftType(type:CalendarEntryType) {
    if(type.id==="holiday"){setTypesError("The Public / School Holiday type cannot be deleted — holiday entries depend on it. You can rename it or change its colour.");return;}
    const used=typeUsage[type.id]??0;
    if(used>0){setTypesError(`“${type.label_en}” is used by ${used} ${used===1?"entry":"entries"} in this month, so it cannot be deleted yet. Change those entries to another type first.`);return;}
    setDraftTypes(draftTypes.filter(t=>t.id!==type.id));setTypesError("");
  }
  async function saveTypes() {
    const cleaned=draftTypes.map(t=>({...t,label_en:t.label_en.trim(),label_ne:t.label_ne.trim()}));
    if(!cleaned.length||cleaned.some(t=>!t.label_en)){setTypesError("Every entry type needs an English name.");return;}
    const sb=createClient();if(!sb){setTypesError("Supabase settings are not available.");return;}
    setBusy(true);setTypesError("");
    const {error:err}=await sb.from("site_content").upsert({
      content_key:CALENDAR_TYPES_KEY,page:"calendar",label:"Calendar Entry Types",
      value:serializeCalendarTypes(cleaned),link_url:null,sort_order:0,is_active:true,
    },{onConflict:"content_key"});
    setBusy(false);
    if(err){setTypesError(err.message);return;}
    setShowTypes(false);
    setTypesNotice("Entry types saved. The legend, filters and Add Entry choices now use your list.");
  }

  return <section className="bs-calendar">
    <div className="calendar-head">
      <div className="calendar-title"><span className="eyebrow">Apple International School · School Year</span><h2>{`Apple Calendar ${year}`}</h2><p>National festivals, public holidays, school events, examinations and parent meetings.</p></div>
      <div className="bs-controls"><button onClick={()=>shift(-1)} aria-label="Previous Month"><ChevronLeft/></button><b aria-live="polite">{`${months[month-1]} ${year}`}</b><button onClick={()=>shift(1)} aria-label="Next Month"><ChevronRight/></button><button type="button" className="today-btn" onClick={goToday}>Today</button></div>
    </div>
    <div className="calendar-legend" aria-label="Calendar Legend">
      {entryTypes.map(t=><span key={t.id}><i className="dot" style={{background:t.colour}}/> {t.label_en}</span>)}
      <span><i className="dot weekend"/> Saturday</span>
    </div>
    {typesNotice&&<p className="calendar-types-notice" role="status">{typesNotice}</p>}
    {loadError&&<p className="calendar-error" role="alert">{loadError}</p>}
    {actionError&&<p className="calendar-error" role="alert">{actionError}</p>}
    {canManage&&unpublished.length>0&&<div className="calendar-publish-note" role="status">
      <span>{`${unpublished.length} ${unpublished.length===1?"entry in this month is":"entries in this month are"} not published yet, so visitors cannot see ${unpublished.length===1?"it":"them"} on the public calendar.`}</span>
      <button type="button" className="primary-btn" disabled={busy} onClick={()=>void publishEntries(unpublished)}>Publish All This Month</button>
    </div>}
    <div className="calendar-layout">
      <aside className="calendar-detail">
        <span className="eyebrow">Selected Date</span><h3>{selectedBS}</h3><p className="ad-date">{selected}</p>
        {selectedEntries.length?selectedEntries.map(entry=><article className="calendar-entry" key={entry.source+entry.id}>
          <span className="event-pill" style={{backgroundColor:entry.color,color:"#fff"}}>{resolveCalendarType(entryTypes,entry.day_type).label_en}</span>
          <h4>{entry.title}</h4>{entry.description&&<p>{entry.description}</p>}{entry.location&&<p>{`📍 ${entry.location}`}</p>}
          {canManage&&entry.is_published===false&&<p className="unpublished-note">Not Published — Visitors Cannot See This Yet.</p>}
          {canManage&&<div className="entry-actions">{entry.is_published===false&&<button disabled={busy} onClick={()=>void publishEntries([entry])}>Publish</button>}<button onClick={()=>openEdit(entry)}><Pencil size={13}/> Edit Entry</button><button onClick={()=>void removeEntry(entry)}><Trash2 size={13}/> Remove</button></div>}
        </article>):<p className="muted">No school event or holiday has been scheduled for this day.</p>}
        {new Date(selected+"T12:00:00Z").getUTCDay()===6&&<p className="saturday-note">शनिबार — नियमित साप्ताहिक बिदा / Weekly Holiday</p>}
        {canManage&&<><button className="primary-btn calendar-add" onClick={openNew}><Plus size={16}/> Add Event / Holiday</button>
        <button type="button" className="calendar-manage-types" onClick={openTypes}><Settings2 size={15}/> Manage Entry Types</button>
        <p className="calendar-types-help">Need a new choice such as “Field Trip” or “Result Day”? Open Manage Entry Types, add its name and colour, then Save — it appears here, in the legend and in Add Entry straight away.</p></>}
        <div className="calendar-month-summary"><h4>{`${months[month-1]} ${year} — At A Glance`}</h4>{monthEntries.length?<ul>{monthEntries.map(entry=><li key={entry.source+entry.id}><button type="button" className={selected===entry.day?"active":""} onClick={()=>setSelected(entry.day)}><span className="summary-day">{(()=>{const [yy,mm,dd]=entry.day.split("-").map(Number);try{return NepaliDate.fromGregorian({year:yy,month:mm,day:dd}).day;}catch{return dd;}})()}</span><span className="summary-dot" style={{backgroundColor:entry.color}}/><span className="summary-title">{entry.title}{canManage&&entry.is_published===false?<small className="summary-unpublished">Not Published</small>:null}</span></button></li>)}</ul>:<p className="muted">No holidays or events listed for this month yet.</p>}</div>
      </aside>
      <div className="calendar-grid" role="grid" aria-label={`${months[month-1]} ${year}`}>
        {weekdays.map((d,i)=><div className={"weekday "+(i===6?"saturday":"")} key={d}>{d}</div>)}
        {cells.map((d,i)=>d===null?<div className="calendar-empty" key={"e"+i}/>:(()=>{
          const date=dateForDay(d);const dayEntries=byDay.get(date)??[];const isSaturday=new Date(date+"T12:00:00Z").getUTCDay()===6;
          return <button key={d} type="button" aria-pressed={selected===date} aria-label={`${months[month-1]} ${d}, ${year}${date===bsToday()?" (today)":""}${dayEntries.length?`: ${dayEntries.map(e=>e.title).join(", ")}`:""}`} className={"calendar-day "+(selected===date?"selected ":"")+(date===bsToday()?"today ":"")+(isSaturday?"weekend ":"")+(dayEntries.some(e=>e.is_holiday)?"holiday ":"")+(dayEntries.length?"has-entries":"")} onClick={()=>setSelected(date)}>
            <span className="day-top"><strong>{d}</strong>{date===bsToday()&&<span className="today-tag">Today</span>}</span><small>{new Date(date+"T12:00:00Z").getUTCDate()}</small>
            {isSaturday&&<span className="weekend-tag">शनिबार</span>}
            {dayEntries.slice(0,2).map(entry=><span key={entry.source+entry.id} className="day-marker" style={{backgroundColor:entry.color,color:"#fff"}}>{entry.title}</span>)}
            {dayEntries.length>2&&<span className="more-events">{`+${dayEntries.length-2} More`}</span>}
          </button>;
        })())}
      </div>
    </div>

    {showForm&&createPortal(<div className="modal-backdrop calendar-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false);}}>
      <form ref={formRef} className="calendar-form calendar-modal" onSubmit={saveEntry} role="dialog" aria-modal="true" aria-labelledby="calendar-form-title">
        <div className="calendar-modal-head">
          <div>
            <h3 id="calendar-form-title">{editingEntry?"Edit Calendar Entry":"Add To School Calendar"}</h3>
            <span className="calendar-date-chip">{`${selectedBS} BS · ${selected}`}</span>
          </div>
          <button type="button" className="modal-close" aria-label="Close" onClick={()=>setShowForm(false)}><X/></button>
        </div>
        <div className="calendar-modal-body">
          <fieldset className="calendar-type-field">
            <legend>Entry Type</legend>
            <div className="calendar-type-chips" role="radiogroup" aria-label="Entry Type">
              {chipTypes.map(t=><button type="button" key={t.id} role="radio" aria-checked={kind===t.id}
                className={"calendar-type-chip"+(kind===t.id?" selected":"")}
                style={kind===t.id?{borderColor:t.colour,background:`${t.colour}14`}:undefined}
                onClick={()=>changeKind(t.id)}>
                <i style={{background:t.colour}}/><span>{t.label_en}{t.label_ne?<small>{t.label_ne}</small>:null}</span>
              </button>)}
            </div>
            <p className="field-hint">Missing a choice? Close this, open <b>Manage Entry Types</b> under the calendar, and add it — no developer needed.</p>
          </fieldset>
          <div className="calendar-title-grid">
            <label>Title In Nepali<input data-autofocus value={titleNe} onChange={e=>setTitleNe(e.target.value)} placeholder="e.g. दशैँ बिदा"/></label>
            <label>Title In English<input value={titleEn} onChange={e=>setTitleEn(e.target.value)} placeholder="e.g. Dashain Holiday"/></label>
          </div>
          <p className="field-hint">Fill either or both. Together they show as “दशैँ बिदा / Dashain Holiday”.</p>
          <label>Description<textarea rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add details in Nepali and/or English"/></label>
          {recordType==="event"&&<label>Location<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="School premises"/></label>}
          <fieldset className="calendar-colour-field">
            <legend>Calendar Colour</legend>
            <div className="color-presets">
              {colourPresets.map(p=><button type="button" key={p.value} title={p.name} aria-label={`Choose ${p.name}`}
                aria-pressed={color.toLowerCase()===p.value}
                className={color.toLowerCase()===p.value?"selected":""}
                style={{backgroundColor:p.value}} onClick={()=>setColor(p.value)}/>)}
            </div>
            <details className="calendar-colour-custom">
              <summary>Custom Colour</summary>
              <label className="color-field"><span><input type="color" value={color} onChange={e=>setColor(e.target.value)}/><code>{color}</code></span></label>
            </details>
          </fieldset>
          <div className="calendar-publish-row">
            <div><b>{published?"Published":"Draft"}</b><small>{published?"Visitors can see this on the public calendar.":"Only Owners and Admins can see this until it is published."}</small></div>
            <button type="button" role="switch" aria-checked={published} aria-label="Published"
              className={"calendar-switch"+(published?" on":"")} onClick={()=>setPublished(!published)}><i/></button>
          </div>
          <div className="calendar-preview" aria-label="Preview">
            <span>Preview On Calendar</span>
            <div>
              <span className="event-pill" style={{backgroundColor:color,color:"#fff"}}>{activeType.label_en}</span>
              <span className="day-marker calendar-preview-marker" style={{backgroundColor:color,color:"#fff"}}>{combinedTitle||"Your Entry Title"}</span>
            </div>
          </div>
          {error&&<p className="form-error" role="alert">{error}</p>}
        </div>
        <div className="calendar-modal-footer">
          <button type="button" className="outline-btn" onClick={()=>setShowForm(false)}>Cancel</button>
          <button className="primary-btn" disabled={busy}>{busy?"Saving…":editingEntry?"Save Changes":"Save Calendar Entry"}</button>
        </div>
      </form>
    </div>,document.body)}

    {showTypes&&createPortal(<div className="modal-backdrop calendar-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowTypes(false);}}>
      <div ref={typesRef} className="calendar-form calendar-modal calendar-types-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-types-title">
        <div className="calendar-modal-head">
          <div>
            <h3 id="calendar-types-title">Manage Entry Types</h3>
            <span className="calendar-date-chip">Choices Shown In Add Entry And The Legend</span>
          </div>
          <button type="button" className="modal-close" aria-label="Close" onClick={()=>setShowTypes(false)}><X/></button>
        </div>
        <div className="calendar-modal-body">
          <p className="field-hint">To add an option, write its name and colour under <b>Add A New Entry Type</b>, press <b>Add Type</b>, then <b>Save Entry Types</b>. Rename, recolour or reorder existing types below. A type used by entries this month cannot be deleted until those entries are changed.</p>
          <div className="calendar-types-list">
            {draftTypes.map((t,i)=><div className="calendar-type-row" key={t.id}>
              <input type="color" aria-label={`Colour For ${t.label_en}`} value={t.colour}
                onChange={e=>setDraftTypes(draftTypes.map((x,j)=>j===i?{...x,colour:e.target.value}:x))}/>
              <input aria-label="Name In English" title={t.label_en} value={t.label_en} placeholder="Name In English"
                onChange={e=>setDraftTypes(draftTypes.map((x,j)=>j===i?{...x,label_en:e.target.value}:x))}/>
              <input aria-label="Name In Nepali" title={t.label_ne} value={t.label_ne} placeholder="नेपाली नाम"
                onChange={e=>setDraftTypes(draftTypes.map((x,j)=>j===i?{...x,label_ne:e.target.value}:x))}/>
              <span className="calendar-type-count">{`${typeUsage[t.id]??0} This Month`}</span>
              <span className="calendar-type-row-actions">
                <button type="button" aria-label={`Move ${t.label_en} Up`} disabled={i===0} onClick={()=>moveDraftType(i,-1)}><ArrowUp size={14}/></button>
                <button type="button" aria-label={`Move ${t.label_en} Down`} disabled={i===draftTypes.length-1} onClick={()=>moveDraftType(i,1)}><ArrowDown size={14}/></button>
                <button type="button" aria-label={`Delete ${t.label_en}`} onClick={()=>deleteDraftType(t)}><Trash2 size={14}/></button>
              </span>
            </div>)}
          </div>
          <fieldset className="calendar-new-type">
            <legend>Add A New Entry Type</legend>
            <div className="calendar-type-row">
              <input type="color" aria-label="New Type Colour" value={newType.colour} onChange={e=>setNewType({...newType,colour:e.target.value})}/>
              <input data-autofocus aria-label="New Type Name In English" value={newType.label_en} placeholder="e.g. Field Trip"
                onChange={e=>setNewType({...newType,label_en:e.target.value})}/>
              <input aria-label="New Type Name In Nepali" value={newType.label_ne} placeholder="e.g. शैक्षिक भ्रमण"
                onChange={e=>setNewType({...newType,label_ne:e.target.value})}/>
              <button type="button" className="outline-btn" onClick={addDraftType}><Plus size={15}/> Add Type</button>
            </div>
          </fieldset>
          {typesError&&<p className="form-error" role="alert">{typesError}</p>}
        </div>
        <div className="calendar-modal-footer">
          <button type="button" className="outline-btn" onClick={()=>setShowTypes(false)}>Cancel</button>
          <button type="button" className="primary-btn" disabled={busy} onClick={()=>void saveTypes()}>{busy?"Saving…":"Save Entry Types"}</button>
        </div>
      </div>
    </div>,document.body)}
  </section>;
}
