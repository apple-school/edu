"use client";
import PublicShell from "@/components/PublicShell";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import PageBlocksRenderer,{PageBlock} from "@/components/PageBlocksRenderer";

export default function DynamicSchoolPage(){
 const [page,setPage]=useState<any>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{
  const sb=createClient();if(!sb){setError("Website service is unavailable.");setLoading(false);return;}
  const slug=new URLSearchParams(window.location.search).get("slug")||"";
  if(!slug){setError("No page was selected.");setLoading(false);return;}
  const load=async()=>{const {data,error}=await sb.from("site_pages").select("title,slug,blocks,is_published").eq("slug",slug).eq("is_published",true).maybeSingle();if(error)setError(error.message);else if(data)setPage(data);else setError("This page is not available or has not been published.");setLoading(false);};
  void load();
  let channel:ReturnType<typeof sb.channel>|null=null;try{channel=sb.channel("public-page-"+slug+"-"+Math.random().toString(36).slice(2)).on("postgres_changes",{event:"*",schema:"public",table:"site_pages",filter:"slug=eq."+slug},()=>{void load();}).subscribe();}catch{channel=null;}
  return()=>{if(channel)try{void sb.removeChannel(channel);}catch{}};
 },[]);
 useEffect(()=>{if(page?.title)document.title=page.title+" | Apple International School";},[page?.title]);
 return <PublicShell crumb={page?.title??"Page"}><main id="main-content" tabIndex={-1} className="dynamic-school-page">{loading?<p className="dynamic-page-message">Loading page…</p>:page?<><PageBlocksRenderer blocks={(page.blocks??[]) as PageBlock[]}/></>:<section className="dynamic-page-message"><h1>Page Unavailable</h1><p>{error}</p></section>}</main></PublicShell>;
}
