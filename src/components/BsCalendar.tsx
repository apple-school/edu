"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, X } from "lucide-react";
import { NepaliDate } from "nepdate-core";
import { createClient } from "@/lib/supabase/client";

type CalendarEntry = { day:string; title:string; description:string|null; day_type:string; is_holiday:boolean; wing_id:string|null; is_published:boolean };
const months = ["Baisakh","Jestha","Ashadh","Shrawan","Bhadra","Ashwin","Kartik","Mangsir","Poush","Magh","Falgun","Chaitra"];
const weekdays = ["आइत","सोम","मंगल","बुध","बिही","शुक्र","शनि"];
const iso = (date:NepaliDate) => { const g=date.toGregorian(); return new Date(Date.UTC(g.year,g.month-1,g.day)).toISOString().slice(0,10); };

export default function BsCalendar({ canManage=false }:{canManage?:boolean}) {
  const today = NepaliDate.today("Asia/Kathmandu");
  const [year,setYear] = useState(today.year);
  const [month,setMonth] = useState(today.month);
  const [entries,setEntries] = useState<CalendarEntry[]>([]);
  const [selected,setSelected] = useState(iso(today));
  const [showForm,setShowForm] = useState(false);
  const [title,setTitle] = useState("");
  const [kind,setKind] = useState("holiday");
  const [description,setDescription] = useState("");
  const [isHoliday,setIsHoliday] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");

  const first = NepaliDate.of(year,month,1);
  const cells = useMemo(() => {
    const start = NepaliDate.of(year,month,1);
    return [...Array(start.weekday).fill(null), ...Array.from({length:start.monthLength},(_,i)=>i+1)];
  },[year,month]);
  const dateForDay = (d:number) => iso(NepaliDate.of(year,month,d));
  const map = useMemo(()=>new Map(entries.map(e=>[e.day,e])),[entries]);
  const selectedEntry = map.get(selected);
  const selectedBS = useMemo(()=> {
    const [y,m,d] = selected.split("-").map(Number);
    try { const n = NepaliDate.fromGregorian({year:y,month:m,day:d}); return n.long({weekday:true}); } catch { return ""; }
  },[selected]);

  async function load() {
    const sb=createClient(); if(!sb) return;
    const start=iso(NepaliDate.of(year,month,1));
    const end=iso(NepaliDate.of(year,month,1).addMonths(1).addDays(-1));
    const [calendarRows,eventRows]=await Promise.all([
      sb.from("school_calendar_days").select("day,title,description,day_type,is_holiday,wing_id,is_published").gte("day",start).lte("day",end).order("day"),
      sb.from("events").select("title,description,category,starts_at,wing_id,is_published").eq("is_published",true).gte("starts_at",start+"T00:00:00").lte("starts_at",end+"T23:59:59")
    ]);
    const eventEntries=(eventRows.data??[]).map((e:any)=>({day:String(e.starts_at).slice(0,10),title:e.title,description:e.description,day_type:String(e.category??"event").toLowerCase().includes("exam")?"exam":String(e.category??"").toLowerCase().includes("holiday")?"holiday":String(e.category??"").toLowerCase().includes("ptm")?"ptm":"event",is_holiday:String(e.category??"").toLowerCase().includes("holiday"),wing_id:e.wing_id,is_published:true}));
    if(calendarRows.data) setEntries([...eventEntries,...calendarRows.data] as CalendarEntry[]);
  }
  useEffect(()=>{void load();},[year,month]);
  function shift(delta:number) {
    const next=first.addMonths(delta);
    setYear(next.year); setMonth(next.month);
  }
  async function saveDay(e:React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const sb=createClient(); if(!sb){setError("Add Supabase settings in the GitHub repository environment.");setBusy(false);return;}
    const [y,m,d]=selected.split("-").map(Number);
    const bs=NepaliDate.fromGregorian({year:y,month:m,day:d});
    const {error:err}=await sb.from("school_calendar_days").upsert({
      day:selected,bs_year:bs.year,bs_month:bs.month,bs_day:bs.day,bs_month_name:months[bs.month-1],
      title,description,day_type:kind,is_holiday:isHoliday,is_published:true
    });
    if(err) setError(err.message); else {setTitle("");setDescription("");setShowForm(false);await load();}
    setBusy(false);
  }
  async function removeDay() {
    const sb=createClient(); if(!sb||!canManage) return;
    const {error:err}=await sb.from("school_calendar_days").delete().eq("day",selected);
    if(err) setError(err.message); else await load();
  }

  return <section className="bs-calendar">
    <div className="calendar-head"><div><span className="eyebrow">APPLE INTERNATIONAL SCHOOL · SCHOOL YEAR</span><h2>Apple Calendar {year}</h2><p>Events, examinations, parent meetings and school holidays in Bikram Sambat.</p></div><div className="bs-controls"><button onClick={()=>shift(-1)} aria-label="Previous month"><ChevronLeft/></button><b>{months[month-1]} {year}</b><button onClick={()=>shift(1)} aria-label="Next month"><ChevronRight/></button></div></div>
    <div className="calendar-legend"><span><i className="dot holiday"/> Holiday</span><span><i className="dot exam"/> Exam</span><span><i className="dot event"/> Event</span><span><i className="dot ptm"/> PTM / Meeting</span></div>
    <div className="calendar-layout">
      <div className="calendar-grid">
        {weekdays.map(d=><div className="weekday" key={d}>{d}</div>)}
        {cells.map((d,i)=>d===null?<div className="calendar-empty" key={"e"+i}/>:<button key={d} className={`calendar-day ${selected===dateForDay(d)?"selected":""} ${dateForDay(d)===iso(today)?"today":""} ${map.get(dateForDay(d))?.is_holiday?"holiday":""}`} onClick={()=>setSelected(dateForDay(d))}>
          <strong>{d.toLocaleString("ne-NP")}</strong><small>{new Date(dateForDay(d)+"T12:00:00").getDate()}</small>
          {map.get(dateForDay(d))&&<span className={`day-marker ${map.get(dateForDay(d))?.day_type}`}>{map.get(dateForDay(d))?.title}</span>}
        </button>)}
      </div>
      <aside className="calendar-detail">
        <span className="eyebrow">SELECTED DATE</span><h3>{selectedBS}</h3><p className="ad-date">{selected}</p>
        {selectedEntry?<><span className={`event-pill ${selectedEntry.is_holiday?"holiday":selectedEntry.day_type}`}>{selectedEntry.is_holiday?"School Holiday":selectedEntry.day_type}</span><h4>{selectedEntry.title}</h4><p>{selectedEntry.description}</p>{canManage&&<button className="danger-link" onClick={()=>void removeDay()}>Remove calendar entry</button>}</>:<p className="muted">No school event or holiday has been scheduled for this day.</p>}
        {canManage&&<button className="primary-btn calendar-add" onClick={()=>setShowForm(true)}><Plus size={16}/> Add event / holiday</button>}
      </aside>
    </div>
    {showForm&&<div className="modal-backdrop"><form className="calendar-form" onSubmit={saveDay}><button type="button" className="modal-close" onClick={()=>setShowForm(false)}><X/></button><h3>Add to school calendar</h3><p>{selected} · {selectedBS} BS</p><label>Title<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Dashain Holiday"/></label><label>Category<select value={kind} onChange={e=>setKind(e.target.value)}><option value="holiday">Holiday</option><option value="event">School event</option><option value="exam">Examination</option><option value="ptm">Parent–Teacher Meeting</option><option value="sports">Sports</option><option value="cultural">Cultural programme</option><option value="meeting">Meeting</option><option value="working_day">Working day</option></select></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)}/></label><label className="check-row"><input type="checkbox" checked={isHoliday} onChange={e=>setIsHoliday(e.target.checked)}/> Mark this day as a school holiday</label>{error&&<p className="form-error">{error}</p>}<button className="primary-btn" disabled={busy}>{busy?"Saving…":"Save calendar entry"}</button></form></div>}
  </section>;
}
