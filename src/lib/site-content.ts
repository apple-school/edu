"use client";
import {useCallback,useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
type ContentRow={content_key:string;value:string;link_url?:string|null};
export function useSiteContent(){
 const [rows,setRows]=useState<Record<string,ContentRow>>({});
 useEffect(()=>{
  const sb=createClient();if(!sb)return;
  const load=async()=>{const {data}=await sb.from("site_content").select("content_key,value,link_url").eq("is_active",true);if(data)setRows(Object.fromEntries((data as ContentRow[]).map(row=>[row.content_key,row])));};
  void load();
  const channel=sb.channel("site-content-live").on("postgres_changes",{event:"*",schema:"public",table:"site_content"},()=>{void load();}).subscribe();
  return()=>{void sb.removeChannel(channel);};
 },[]);
 const text=useCallback((key:string,fallback:string)=>rows[key]?.value||fallback,[rows]);
 const href=useCallback((key:string,fallback:string)=>rows[key]?.link_url||fallback,[rows]);
 return {text,href};
}
