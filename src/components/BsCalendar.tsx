"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, X, Pencil, Trash2 } from "lucide-react";
import { NepaliDate } from "nepdate-core";
import { createClient } from "@/lib/supabase/client";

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
const palette: Record<string,string> = {
  holiday:"#dc2626", event:"#16a34a", exam:"#d97706", ptm:"#2563eb",
  sports:"#0891b2", cultural:"#9333ea", meeting:"#4f46e5", working_day:"#64748b"
};
const iso = (date:NepaliDate) => {
  const g=date.toGregorian();
  return new Date(Date.UTC(g.year,g.month-1,g.day)).toISOString().slice(0,10);
};
const bsToday = () => iso(NepaliDate.today("Asia/Kathmandu"));
const kathmanduDay = (value:string) => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kathmandu",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));

export default function BsCalendar({ canManage=false }:{canManage?:boolean}) {
  const today = NepaliDate.today("Asia/Kathmandu");
  const [year,setYear] = useState(today.year);
  const [month,setMonth] = useState(today.month);
  const [entries,setEntries] = useState<CalendarEntry[]>([]);
  const [selected,setSelected] = useState(bsToday());
  const [showForm,setShowForm] = useState(false);
  const [editingEntry,setEditingEntry] = useState<CalendarEntry|null>(null);
  const [title,setTitle] = useState("");
  const [description,setDescription] = useState("");
  const [kind,setKind] = useState("holiday");
  const [recordType,setRecordType] = useState<EntrySource>("holiday");
  const [color,setColor] = useState(palette.holiday);
  const [location,setLocation] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [loadError,setLoadError] = useState("");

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
    const sb=createClient();
    if(!sb) return;
    setLoadError("");
    const start=iso(NepaliDate.of(year,month,1));
    const end=iso(NepaliDate.of(year,month,1).addMonths(1).addDays(-1));
    const [calendarRows,eventRows]=await Promise.all([
      sb.from("school_calendar_days").select("day,title,description,day_type,is_holiday,is_published,color").gte("day",start).lte("day",end).order("day"),
      sb.from("events").select("id,title,description,category,starts_at,location,color,is_published").eq("is_published",true).gte("starts_at",start+"T00:00:00+05:45").lte("starts_at",end+"T23:59:59+05:45")
    ]);
    if(calendarRows.error||eventRows.error) setLoadError("Some calendar entries could not be loaded. Please refresh the page.");
    const holidayEntries=(calendarRows.data??[]).filter((e:{is_published?:boolean})=>canManage||e.is_published!==false).map((e:any)=>({
      id:String(e.day),day:String(e.day),title:e.title,description:e.description,
      day_type:e.day_type,is_holiday:e.is_holiday,color:e.color||palette.holiday,source:"holiday" as EntrySource,
      is_published:e.is_published!==false
    }));
    const eventEntries=(eventRows.data??[]).map((e:any)=>({
      id:e.id,day:kathmanduDay(e.starts_at),title:e.title,description:e.description,
      day_type:String(e.category??"event").toLowerCase(),is_holiday:false,
      color:e.color||palette[String(e.category??"event").toLowerCase()]||palette.event,
      source:"event" as EntrySource,location:e.location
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
  function openNew() {
    setEditingEntry(null);setTitle("");setDescription("");setKind("holiday");
    setRecordType("holiday");setColor(palette.holiday);setLocation("");setError("");setShowForm(true);
  }
  function openEdit(entry:CalendarEntry) {
    setEditingEntry(entry);setTitle(entry.title);setDescription(entry.description??"");
    setKind(entry.day_type);setRecordType(entry.source);setColor(entry.color);
    setLocation(entry.location??"");setError("");setShowForm(true);
  }
  function changeKind(value:string) {
    setKind(value);
    setRecordType(value==="holiday"?"holiday":"event");
    setColor(palette[value]||palette.event);
  }
  async function saveEntry(e:React.FormEvent) {
    e.preventDefault();setError("");if(!canManage){setError("Only Owners and Admins can change the calendar.");return;}setBusy(true);
    const sb=createClient();
    if(!sb){setError("Supabase settings are not available.");setBusy(false);return;}
    const [y,m,d]=selected.split("-").map(Number);
    const bs=NepaliDate.fromGregorian({year:y,month:m,day:d});
    let err:any=null;
    if(recordType==="holiday") {
      const result=await sb.from("school_calendar_days").upsert({
        day:selected,bs_year:bs.year,bs_month:bs.month,bs_day:bs.day,
        bs_month_name:months[bs.month-1],title,description,day_type:"holiday",
        is_holiday:true,color,is_published:true
      });
      err=result.error;
    } else {
      const payload={title,description,category:kind,starts_at:selected+"T00:00:00+05:45",location:location||null,color,is_published:true};
      const result=editingEntry?.source==="event"&&editingEntry.id
        ? await sb.from("events").update(payload).eq("id",editingEntry.id)
        : await sb.from("events").insert(payload);
      err=result.error;
    }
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
    if(result.error)setError(result.error.message);else await load();
  }

  const unpublished = entries.filter(e=>e.source==="holiday"&&e.is_published===false);
  async function publishEntries(list:CalendarEntry[]) {
    const sb=createClient();if(!sb||!canManage||!list.length)return;
    setBusy(true);setError("");
    const {error:err}=await sb.from("school_calendar_days")
      .update({is_published:true}).in("day",list.map(e=>e.day));
    if(err)setError(err.message);else await load();
    setBusy(false);
  }

  return <section className="bs-calendar">
    <div className="calendar-head">
      <div className="calendar-title"><span className="eyebrow">Apple International School · School Year</span><h2>{`Apple Calendar ${year}`}</h2><p>National festivals, public holidays, school events, examinations and parent meetings.</p></div>
      <div className="bs-controls"><button onClick={()=>shift(-1)} aria-label="Previous Month"><ChevronLeft/></button><b aria-live="polite">{`${months[month-1]} ${year}`}</b><button onClick={()=>shift(1)} aria-label="Next Month"><ChevronRight/></button><button type="button" className="today-btn" onClick={goToday}>Today</button></div>
    </div>
    <div className="calendar-legend" aria-label="Calendar Legend">
      <span><i className="dot holiday"/> Public Holiday</span><span><i className="dot event"/> School Event</span>
      <span><i className="dot exam"/> Examination</span><span><i className="dot ptm"/> Meeting</span>
      <span><i className="dot cultural"/> Cultural / Festival</span><span><i className="dot weekend"/> Saturday</span>
    </div>
    {loadError&&<p className="calendar-error">{loadError}</p>}
    {canManage&&unpublished.length>0&&<div className="calendar-publish-note" role="status">
      <span>{`${unpublished.length} ${unpublished.length===1?"entry in this month is":"entries in this month are"} not published yet, so visitors cannot see ${unpublished.length===1?"it":"them"} on the public calendar.`}</span>
      <button type="button" className="primary-btn" disabled={busy} onClick={()=>void publishEntries(unpublished)}>Publish All This Month</button>
    </div>}
    <div className="calendar-layout">
      <aside className="calendar-detail">
        <span className="eyebrow">Selected Date</span><h3>{selectedBS}</h3><p className="ad-date">{selected}</p>
        {selectedEntries.length?selectedEntries.map(entry=><article className="calendar-entry" key={entry.source+entry.id}>
          <span className="event-pill" style={{backgroundColor:entry.color,color:"#fff"}}>{entry.is_holiday?"Public Holiday":entry.day_type.replace(/_/g," ")}</span>
          <h4>{entry.title}</h4>{entry.description&&<p>{entry.description}</p>}{entry.location&&<p>{`📍 ${entry.location}`}</p>}
          {canManage&&entry.is_published===false&&<p className="unpublished-note">Not Published — Visitors Cannot See This Yet.</p>}
          {canManage&&<div className="entry-actions">{entry.source==="holiday"&&entry.is_published===false&&<button disabled={busy} onClick={()=>void publishEntries([entry])}>Publish</button>}<button onClick={()=>openEdit(entry)}><Pencil size={13}/> Edit / Colour</button><button onClick={()=>void removeEntry(entry)}><Trash2 size={13}/> Remove</button></div>}
        </article>):<p className="muted">No school event or holiday has been scheduled for this day.</p>}
        {new Date(selected+"T12:00:00Z").getUTCDay()===6&&<p className="saturday-note">शनिबार — नियमित साप्ताहिक बिदा / Weekly Holiday</p>}
        {canManage&&<button className="primary-btn calendar-add" onClick={openNew}><Plus size={16}/> Add Event / Holiday</button>}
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
    {showForm&&<div className="modal-backdrop"><form className="calendar-form" onSubmit={saveEntry}>
      <button type="button" className="modal-close" onClick={()=>setShowForm(false)}><X/></button>
      <h3>{editingEntry?"Edit calendar entry":"Add to school calendar"}</h3><p>{`${selected} · ${selectedBS} BS`}</p>
      <label>Entry type<select value={kind} onChange={e=>changeKind(e.target.value)}><option value="holiday">Public / school holiday</option><option value="event">School event</option><option value="exam">Examination</option><option value="ptm">Parent–Teacher Meeting</option><option value="sports">Sports</option><option value="cultural">Cultural programme</option><option value="meeting">Meeting</option><option value="working_day">Working day</option></select></label>
      <label>Title (Nepali / English)<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. दशैँ बिदा / Dashain Holiday"/></label>
      <label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add details in Nepali and/or English"/></label>
      {recordType==="event"&&<label>Location<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="School premises"/></label>}
      <label className="color-field">Calendar colour <span><input type="color" value={color} onChange={e=>setColor(e.target.value)}/><code>{color}</code></span></label>
      <div className="color-presets">{Object.entries(palette).map(([name,value])=><button type="button" key={name} title={name} style={{backgroundColor:value}} onClick={()=>setColor(value)} aria-label={"Choose "+name+" colour"}/>)}</div>
      {error&&<p className="form-error">{error}</p>}<button className="primary-btn" disabled={busy}>{busy?"Saving…":"Save calendar entry"}</button>
    </form></div>}
  </section>;
}
