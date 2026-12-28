"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, CalendarDays, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";

type AlertItem = { id:string; title:string; detail:string; href:string; type:"notice"|"event"; created:string };

export default function NotificationCenter() {
  const [items,setItems] = useState<AlertItem[]>([]);
  const [open,setOpen] = useState(false);
  const [permission,setPermission] = useState("unsupported");
  const [message,setMessage] = useState("");

  useEffect(() => {
    if(typeof window!=="undefined" && "Notification" in window) setPermission(Notification.permission);
    const sb=createClient();
    if(!sb) return;
    let active=true;
    const load=async()=>{
      const [notices,events]=await Promise.all([
        sb.from("notices").select("id,title,category,slug,created_at").eq("is_published",true).order("created_at",{ascending:false}).limit(5),
        sb.from("events").select("id,title,category,starts_at").eq("is_published",true).gte("starts_at",new Date().toISOString()).order("starts_at").limit(5)
      ]);
      if(!active)return;
      const next:AlertItem[]=[
        ...(notices.data??[]).map((x:any)=>({id:"n-"+x.id,title:x.title,detail:x.category||"School notice",href:x.slug?"/notices/"+x.slug:"/notices",type:"notice" as const,created:x.created_at})),
        ...(events.data??[]).map((x:any)=>({id:"e-"+x.id,title:x.title,detail:x.category||"Upcoming school event",href:"/calendar",type:"event" as const,created:x.starts_at}))
      ].sort((a,b)=>new Date(b.created).getTime()-new Date(a.created).getTime()).slice(0,8);
      setItems(next);
    };
    void load();
    const announce=(title:string,body:string,url:string)=>{
      setItems(current=>[{id:"live-"+Date.now(),title,detail:body,href:url,type:url==="/calendar"?"event":"notice",created:new Date().toISOString()},...current].slice(0,8));
      if("Notification" in window && Notification.permission==="granted") new Notification(title,{body});
    };
    const channel=sb.channel("apple-school-live-alerts")
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"notices"},payload=>{
        const row=payload.new as any;if(row?.is_published)announce(row.title||"New school notice",row.category||"A new notice has been published.","/notices"+(row.slug?"/"+row.slug:""));
      })
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"events"},payload=>{
        const row=payload.new as any;if(row?.is_published)announce(row.title||"New school event",row.category||"A new event has been added.","/calendar");
      }).subscribe();
    return()=>{active=false;void sb.removeChannel(channel);};
  },[]);

  async function enable() {
    if(!("Notification" in window)){setMessage("This browser does not support notifications.");return;}
    const result=await Notification.requestPermission();
    setPermission(result);
    setMessage(result==="granted"?"Browser alerts are enabled while the school portal is open.": "Notifications were not allowed. You can change this in your browser settings.");
  }

  return <div className="notification-center">
    <button type="button" className="notification-trigger" aria-label="School notifications" aria-expanded={open} onClick={()=>setOpen(!open)}>
      {items.length?<BellRing size={17}/>:<Bell size={17}/>}<span>Updates</span>{items.length>0&&<i>{items.length}</i>}
    </button>
    {open&&<div className="notification-panel">
      <div className="notification-panel-head"><div><b>School updates</b><small>Notices and upcoming events</small></div><button type="button" onClick={()=>setOpen(false)}>×</button></div>
      {permission!=="granted"&&<div className="notification-enable"><span>Get browser alerts for new notices and events.</span><button type="button" onClick={()=>void enable()}>Enable alerts</button></div>}
      {message&&<p className="notification-message">{message}</p>}
      <div className="notification-list">{items.map(item=><a href={sitePath(item.href)} key={item.id} onClick={()=>setOpen(false)}>
        <span className={"notification-icon "+item.type}>{item.type==="notice"?<FileText size={15}/>:<CalendarDays size={15}/>}</span>
        <span className="notification-copy"><b>{item.title}</b><small>{item.detail}</small></span>
      </a>)}
      {!items.length&&<p className="notification-empty">No recent updates yet.</p>}</div>
      <a className="notification-all" href={sitePath("/notices")} onClick={()=>setOpen(false)}>View all school notices →</a>
    </div>}
  </div>;
}
