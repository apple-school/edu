"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { applyDraftSettings } from "@/lib/draft-preview";
import { safeBrandColor } from "@/lib/branding";

const fonts:Record<string,string>={modern:"Arial, Helvetica, sans-serif",elegant:"Georgia, 'Times New Roman', serif",rounded:"'Trebuchet MS', Arial, sans-serif"};
const radii:Record<string,string>={rounded:"10px",square:"2px",pill:"999px"};
export default function SiteTheme(){
 useEffect(()=>{
  const sb=createClient();if(!sb)return;
  const apply=(s:any)=>{
   const root=document.documentElement;const colors=s?.brand_colors??{};
   root.style.setProperty("--apple-red",safeBrandColor(s?.primary_color??colors.primary,"#C00000"));
   root.style.setProperty("--apple-green",safeBrandColor(s?.secondary_color??colors.secondary,"#307030"));
   root.style.setProperty("--apple-burgundy",safeBrandColor(s?.accent_color??colors.accent,"#600000"));
   root.style.setProperty("--site-font",fonts[s?.font_family]??fonts.modern);
   root.style.setProperty("--site-radius",radii[s?.button_style]??radii.rounded);
   root.dataset.theme=s?.theme_mode==="dark"?"dark":s?.theme_mode==="system"?"system":"light";
   root.dataset.headerStyle=["minimal","bold"].includes(s?.header_style)?s.header_style:"classic";
   if(s?.favicon_url){let link=document.querySelector("link[rel~='icon']") as HTMLLinkElement|null;if(!link){link=document.createElement("link");link.rel="icon";document.head.appendChild(link);}link.href=s.favicon_url;}
  };
  void sb.from("site_settings").select("brand_colors,primary_color,secondary_color,accent_color,theme_mode,font_family,button_style,header_style,favicon_url").eq("id",true).maybeSingle().then(({data})=>{if(data)apply(applyDraftSettings(data));});
  let channel:ReturnType<typeof sb.channel>|null=null;try{channel=sb.channel("public-site-theme-"+Math.random().toString(36).slice(2)).on("postgres_changes",{event:"*",schema:"public",table:"site_settings"},payload=>apply(applyDraftSettings(payload.new))).subscribe();}catch{channel=null;}
  return()=>{if(channel)try{void sb.removeChannel(channel);}catch{}};
 },[]);
 return null;
}
