"use client";

import NotificationCenter from "@/components/NotificationCenter";
import PageBlocksRenderer from "@/components/PageBlocksRenderer";
import EcaSection from "@/components/EcaSection";
import HostelSection from "@/components/HostelSection";
import WhatsAppButton from "@/components/WhatsAppButton";
import SeatAvailability from "@/components/SeatAvailability";
import ResultsSection from "@/components/ResultsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import { useAutoHideHeader } from "@/components/useAutoHideHeader";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import "./home.css";
import { ArrowRight, BedDouble, BookOpen, Home as HomeIcon, ChevronRight, Facebook, GraduationCap, HeartHandshake, Menu, Phone, Sparkles, Trophy } from "lucide-react";
import { brand, wings } from "@/lib/branding";
import { createClient } from "@/lib/supabase/client";
import { sitePath } from "@/lib/paths";

type Notice = { id: string; title: string; category: string; published_at: string | null };
type Slide = { id: string; title: string; subtitle: string | null; media_url: string; media_type: string; cta_label: string | null; cta_url: string | null };

export default function Home() {
  const [wing, setWing] = useState("montessori");
  const [wingRecords, setWingRecords] = useState<any[]>(wings.map(item=>({slug:item.id,name:item.name,grades:item.grades})));
  const [notices, setNotices] = useState<Notice[]>([]);
  const [listsLoaded, setListsLoaded] = useState(false);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { hidden: headerHidden, headerProps } = useAutoHideHeader(menuOpen);
  useEffect(() => {
    const closePopups = (event: PointerEvent) => {
      if ((event.target as HTMLElement | null)?.closest(".nav-group, .mobile-menu")) return;
      document.querySelectorAll("details.nav-group[open]").forEach((node) => node.removeAttribute("open"));
      setMenuOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      document.querySelectorAll("details.nav-group[open]").forEach((node) => node.removeAttribute("open"));
      setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closePopups);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("pointerdown", closePopups); document.removeEventListener("keydown", closeEscape); };
  }, []);
  const [settings, setSettings] = useState<any>(null);
  const [homeSections, setHomeSections] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [siteContent, setSiteContent] = useState<Record<string,string>>({});
  const [siteLinks, setSiteLinks] = useState<Record<string,string>>({});
  const [customHome,setCustomHome] = useState<any>(null);
  const [customNavPages,setCustomNavPages] = useState<any[]>([]);
  const copy = (key:string, fallback:string) => siteContent[key] || fallback;
  const hostelTotal = Math.max(0, parseInt(copy("hostel.total","40"),10) || 40);
  const hostelLeft = hostelTotal - Math.min(hostelTotal, Math.max(0, parseInt(copy("hostel.settled","35"),10) || 35));
  const hostelBadge = hostelLeft > 0 ? `${hostelLeft} Seats Left` : "Hostel Full";
  const safeHref = (value:string) => value.startsWith("/")&&!value.startsWith("//")?sitePath(value):/^(https?:|mailto:|tel:|#)/i.test(value)?value:"#";
  const contentHref = (key:string, fallback:string) => safeHref(siteLinks[key]||fallback);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) { setListsLoaded(true); return; }
    void supabase.from("wings").select("id,slug,name,description,sort_order").eq("is_active",true).order("sort_order").then(async ({data})=>{if(data){const {data:gradeRows}=await supabase.from("grades").select("name,wing_id,sort_order").order("sort_order");setWingRecords(data.map((w:any)=>({slug:w.slug,name:w.name,description:w.description,grades:(gradeRows??[]).filter((g:any)=>g.wing_id===w.id).map((g:any)=>g.name)})));}});
    void supabase.from("notices").select("id,title,category,published_at").eq("is_published", true).order("published_at", { ascending: false }).limit(4)
      .then(({ data }) => { if (data) setNotices(data as Notice[]); setListsLoaded(true); }, () => setListsLoaded(true));
    void supabase.from("hero_slides").select("id,title,subtitle,media_url,media_type,cta_label,cta_url").eq("is_published", true).order("sort_order")
      .then(({ data }) => { if (data) setSlides(data as Slide[]); });
    void supabase.from("site_settings").select("*").eq("id",true).maybeSingle().then(({data})=>{if(data)setSettings(data);});
    void supabase.from("site_pages").select("blocks,replace_home_content").eq("slug","home").eq("is_published",true).maybeSingle().then(({data})=>{if(data)setCustomHome(data);});
    const loadNavPages=()=>supabase.from("site_pages").select("slug,title").eq("is_published",true).eq("show_in_navigation",true).neq("slug","home").order("sort_order").then(({data})=>{if(data)setCustomNavPages(data);});
    void loadNavPages();
    void supabase.from("homepage_sections").select("*").order("sort_order").then(({data})=>{if(data)setHomeSections(data);});
    void supabase.from("site_content").select("content_key,value,link_url").eq("is_active",true).then(({data})=>{if(data){setSiteContent(Object.fromEntries(data.map((item:any)=>[item.content_key,item.value])));setSiteLinks(Object.fromEntries(data.filter((item:any)=>item.link_url).map((item:any)=>[item.content_key,item.link_url])));}});
    void supabase.from("events").select("id,title,category,starts_at").eq("is_published",true).gte("starts_at",new Date().toISOString()).order("starts_at").limit(3).then(({data})=>{if(data)setEvents(data);});
    let contentChannel:ReturnType<typeof supabase.channel>|null=null,pageChannel:ReturnType<typeof supabase.channel>|null=null,navPageChannel:ReturnType<typeof supabase.channel>|null=null;try{contentChannel=supabase.channel("homepage-content-live-"+Math.random().toString(36).slice(2)).on("postgres_changes",{event:"*",schema:"public",table:"site_content"},()=>{void supabase.from("site_content").select("content_key,value,link_url").eq("is_active",true).then(({data})=>{if(data){setSiteContent(Object.fromEntries(data.map((item:any)=>[item.content_key,item.value])));setSiteLinks(Object.fromEntries(data.filter((item:any)=>item.link_url).map((item:any)=>[item.content_key,item.link_url])));}});}).subscribe();
    pageChannel=supabase.channel("homepage-builder-live-"+Math.random().toString(36).slice(2)).on("postgres_changes",{event:"*",schema:"public",table:"site_pages",filter:"slug=eq.home"},()=>{void supabase.from("site_pages").select("blocks,replace_home_content").eq("slug","home").eq("is_published",true).maybeSingle().then(({data})=>setCustomHome(data));}).subscribe();
    navPageChannel=supabase.channel("site-pages-nav-live-"+Math.random().toString(36).slice(2)).on("postgres_changes",{event:"*",schema:"public",table:"site_pages"},()=>{void loadNavPages();}).subscribe();
    }catch{/* realtime is optional; never crash the homepage */}return()=>{[contentChannel,pageChannel,navPageChannel].forEach(c=>{if(c)try{void supabase.removeChannel(c);}catch{}});};
  }, []);

  useEffect(() => { if (slides.length < 2) return; if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const timer = window.setInterval(() => { if (!document.hidden) setSlideIndex(i => (i + 1) % slides.length); }, 6000); return () => window.clearInterval(timer); }, [slides.length]);

  const selected = wingRecords.find(item => item.slug === wing) ?? wingRecords[0] ?? {name:"Apple Montessori School",grades:[]};
  const activeSlide = slides[slideIndex];
  useEffect(()=>{if(!settings?.favicon_url)return;let link=document.querySelector("link[rel~='icon']") as HTMLLinkElement|null;if(!link){link=document.createElement("link");link.rel="icon";document.head.appendChild(link);}link.href=settings.favicon_url;},[settings?.favicon_url]);
  const section = (key:string) => homeSections.find(s=>s.section_key===key);
  const sectionEnabled = (key:string) => section(key)?.is_enabled !== false;
  const palette = settings?.brand_colors ?? {};
  const themeStyle = {"--apple-red":settings?.primary_color??palette.primary??"#C00000","--apple-green":settings?.secondary_color??palette.secondary??"#307030","--apple-burgundy":settings?.accent_color??palette.accent??"#600000"} as CSSProperties;
  return <main id="main-content" tabIndex={-1} className={settings?.theme_mode==="dark"?"home-main site-dark":"home-main"} style={themeStyle}>
    {settings?.urgent_ticker_enabled&&settings?.urgent_ticker_text&&<div className="urgent-ticker">{settings.urgent_ticker_text}</div>}
    <div className="topline"><span>{settings?.address??brand.location}</span><a href={`tel:${String(settings?.phone_secondary??brand.phones[1]).replace(/[^+\d]/g,"")}`}><Phone size={13}/> {settings?.phone_secondary??brand.phones[1]}</a><a href={`mailto:${settings?.email??brand.email}`}>{settings?.email??brand.email}</a></div>
    <header className={headerHidden ? "header header--hidden" : "header"} {...headerProps}>
      <a className="brand" href={sitePath("/")}><img className="brand-logo" src={settings?.logo_url||sitePath("/images/apple-logo.webp")} alt="Apple International School logo" width={512} height={512}/><span><b>{(settings?.school_name??"Apple International School").replace(/ International School$/i,"").toUpperCase()}</b><small>International School</small></span></a>
      <button type="button" className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="main-navigation"><Menu/></button><NotificationCenter/>
      <nav id="main-navigation" aria-label="Main navigation" className={menuOpen ? "nav open" : "nav"}><a className="nav-home" onClick={()=>setMenuOpen(false)} href={sitePath("/")}><HomeIcon size={15} aria-hidden="true"/> {copy("home.nav.home","Home")}</a><details className="nav-group"><summary>{copy("home.nav.our_school","Our School")}</summary><div className="nav-dropdown"><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.about","/about")}>{copy("home.nav.about","About")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.wings","#wings")}>{copy("home.nav.wings","Our Wings")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.staff","/staff")}>{copy("home.nav.staff","Staff")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.facilities","/facilities")}>{copy("home.nav.facilities","Facilities")}</a><a className="nav-hostel" onClick={()=>setMenuOpen(false)} href={sitePath("/hostel")}>{`${copy("home.nav.hostel","Apple Hostel")} `}<span className="nav-badge">{hostelBadge}</span></a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.campus","#campus")}>{copy("home.nav.campus","Campus Life")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/#eca")}>{copy("home.nav.eca","ECA Clubs")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.stories","/testimonials")}>{copy("home.nav.stories","Stories")}</a></div></details><details className="nav-group"><summary>{copy("home.nav.admissions","Admissions")}</summary><div className="nav-dropdown"><a onClick={()=>setMenuOpen(false)} href={contentHref("home.admission.button","/admissions")}>{copy("home.admission.button","Apply For Admission")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/track-admission")}>{copy("home.nav.track_admission","Track Admission")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/contact#visit")}>{copy("home.nav.book_visit","Book A Visit")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.fees","/fees")}>{copy("home.nav.fees","Fees")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/admissions#seats")}>{copy("home.nav.seat_availability","Seat Availability")}</a></div></details><details className="nav-group"><summary>{copy("home.nav.news_events","News & Events")}</summary><div className="nav-dropdown"><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.notices","#notices")}>{copy("home.nav.notices","Notices")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.calendar","/calendar")}>{copy("home.nav.calendar","BS Calendar")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.gallery","/gallery")}>{copy("home.nav.gallery","Gallery")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/#results")}>{copy("home.nav.results","Results")}</a></div></details><details className="nav-group"><summary>{copy("home.nav.resources","Resources")}</summary><div className="nav-dropdown"><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.downloads","/downloads")}>{copy("home.nav.downloads","Downloads")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/parent-corner")}>{copy("home.nav.parent_corner","Parent Corner")}</a><a onClick={()=>setMenuOpen(false)} href={sitePath("/track-admission")}>{copy("home.nav.track_admission","Track Admission")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.careers","/careers")}>{copy("home.nav.careers","Careers")}</a><a onClick={()=>setMenuOpen(false)} href={contentHref("home.nav.contact","#contact")}>{copy("home.nav.contact","Contact")}</a>{customNavPages.map((p:any)=><a key={p.slug} onClick={()=>setMenuOpen(false)} href={sitePath("/pages/?slug="+encodeURIComponent(p.slug))}>{p.title}</a>)}</div></details><a className="nav-cta" onClick={()=>setMenuOpen(false)} href={contentHref("home.admission.button","/admissions")}>{copy("home.admission.button","Apply For Admission")} <ArrowRight size={15}/></a></nav>
    </header>

    {customHome?.replace_home_content?<PageBlocksRenderer blocks={customHome.blocks??[]}/>:<>
    <section className={activeSlide ? "hero hero--slide" : "hero hero--banner"}>
      <div className="hero-copy">
        <span className="eyebrow"><Sparkles size={14}/> {copy("home.hero.eyebrow","Learn • Grow • Discover")}</span>
        <h1>{copy("home.hero.title",section("welcome")?.title??"A Brighter Future Begins At Apple.")}</h1>
        <p>{copy("home.hero.description",section("welcome")?.content?.description??"Where curiosity is nurtured, confidence grows, and every learner finds room to shine.")}</p>
        <div className="hero-actions"><a className="primary-btn" href={contentHref("home.hero.primary_button","/admissions")}>{copy("home.hero.primary_button","Apply For Admission")} <ArrowRight size={17}/></a><a className="text-btn" href={contentHref("home.hero.secondary_button","#wings")}>{copy("home.hero.secondary_button","Explore Our Wings")} <ChevronRight size={17}/></a></div>
        <a className="hostel-chip" href={sitePath("/hostel")}><BedDouble size={15} aria-hidden="true"/><span>{hostelLeft > 0 ? `Apple Hostel — Only ${hostelLeft} Seats Left` : "Apple Hostel — Seats Full"}</span><ArrowRight size={14} aria-hidden="true"/></a>
        <div className="hero-proof"><span><b>Two</b><small>Learning Pathways</small></span><span><b>PG–10</b><small>Learning Journey</small></span><span><b>One</b><small>Apple Family</small></span></div>{activeSlide ? <ul className="grade-pills" aria-label="Grades from Playgroup to Ten">{["Playgroup","Nursery","L.K.G","U.K.G","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"].map((grade,index)=><li key={grade} className={`grade-pill tone-${index%5}`}>{grade}</li>)}</ul> : <p className="sr-only">Grades from Playgroup to Ten.</p>}
      </div>
      <div className="hero-art">
        <div className="hero-image">{activeSlide?.media_type === "video" ? <video src={activeSlide.media_url} autoPlay muted loop playsInline preload="metadata" aria-label={activeSlide.title}/> : activeSlide?.media_url ? <img src={activeSlide.media_url} alt={activeSlide.title} fetchPriority="high" decoding="async"/> : <img src={sitePath("/images/welcome-banner.webp")} alt="Welcome to Apple — apple mascots in school uniform with grades from Playgroup to Ten" fetchPriority="high" decoding="async" width={1920} height={480}/>}{activeSlide&&<div className="hero-slide-caption"><><b>{activeSlide.title}</b><span>{activeSlide.subtitle}</span>{activeSlide.cta_label&&activeSlide.cta_url&&<a href={safeHref(activeSlide.cta_url)}>{`${activeSlide.cta_label} →`}</a>}</></div>}{slides.length>1&&<div className="hero-slide-controls"><button onClick={()=>setSlideIndex((slideIndex-1+slides.length)%slides.length)} aria-label="Previous banner">‹</button><span>{`${slideIndex+1} / ${slides.length}`}</span><button onClick={()=>setSlideIndex((slideIndex+1)%slides.length)} aria-label="Next banner">›</button></div>}</div>
        <div className="floating-note"><span className="note-icon"><HeartHandshake size={19}/></span><span><b>Learning With Care</b><small>Every Child Matters</small></span></div>
        <a className="hero-eca-chip" href={sitePath("/#eca")}><Sparkles size={15}/> 7 ECA Pathways — Sports, Arts, Coding, Dance &amp; More <ArrowRight size={15}/></a>
        <div className="leaf-orb orb-one"/><div className="leaf-orb orb-two"/>
      </div>
      
    </section>

    {sectionEnabled("wings")&&<section className="wing-section" id="wings">
      <div className="section-heading"><span className="eyebrow">{copy("home.wings.eyebrow","Our Learning Pathways")}</span><h2>{copy("home.wings.title",section("wings")?.title??"One Family. Two Unique Wings.")}</h2><p>{copy("home.wings.description",section("wings")?.content?.description??"Choose the learning environment that matches your child’s stage of growth.")}</p></div>
      <div className="wing-tabs" role="tablist" aria-label="School wings">
        <button role="tab" aria-selected={wing === "montessori"} className={wing === "montessori" ? "active montessori" : ""} onClick={() => setWing("montessori")}><span>🌱</span> Apple Montessori</button>
        <button role="tab" aria-selected={wing === "international"} className={wing === "international" ? "active international" : ""} onClick={() => setWing("international")}><span>🎓</span> Apple International</button>
      </div>
      <div className={`wing-panel ${wing}`} role="tabpanel" aria-label={selected.name}>
        <div><span className="wing-kicker">{wing === "montessori" ? "A Gentle Start. A Strong Foundation." : "Think Big. Learn Deeply. Lead Forward."}</span><h3>{selected.name}</h3><p>{selected.description??(wing === "montessori" ? "A warm, playful and nurturing environment where young children build confidence through exploration, purposeful play and hands-on discovery." : "A structured, inspiring academic environment that develops knowledge, critical thinking, creativity, leadership and future-ready skills.")}</p><a href={sitePath(`/wings/${selected.slug??wing}`)} className="panel-link">Discover This Wing <ArrowRight size={16}/></a></div>
        <div className="grade-list"><span>Our Grades</span>{selected.grades.map((grade:string) => <b key={grade}>{grade}</b>)}</div>
      </div>
    </section>}

    {sectionEnabled("learning")&&<section className="values" id="about"><div><BookOpen/><h3>{copy("home.values.learning_title","Meaningful Learning")}</h3><p>{copy("home.values.learning_description","Strong foundations and learning that connects with life.")}</p></div><div><Trophy/><h3>{copy("home.values.activities_title","Beyond Academics")}</h3><p>{copy("home.values.activities_description","Sports, arts, culture and practical life skills.")}</p></div><div><HeartHandshake/><h3>{copy("home.values.care_title","Care & Belonging")}</h3><p>{copy("home.values.care_description","A supportive school community where every learner matters.")}</p></div><div><GraduationCap/><h3>{copy("home.values.future_title","Future Ready")}</h3><p>{copy("home.values.future_description","Confidence, character and curiosity for tomorrow.")}</p></div></section>}

    <HostelSection/>

    {sectionEnabled("notices")&&<section className={`notices notices-count-${Math.min(notices.length,4)}`} id="notices"><div className="section-heading left"><span className="eyebrow">{copy("home.notices.eyebrow","Stay Connected")}</span><h2>{section("notices")?.title??"School Notices"}</h2><p>{section("notices")?.content?.description??"Important updates and announcements from our school."}</p></div><div className="notice-list">{notices.length ? notices.map(n => <a className="notice" key={n.id} href={contentHref("home.notices.button","/notices")}><span className="notice-tag">{n.category}</span><b>{n.title}</b><ArrowRight size={17}/></a>) : listsLoaded ? <div className="empty-notice">New announcements will appear here. Please check back soon.</div> : <div className="empty-notice" role="status">Loading Notices…</div>}<a className="all-link" href={sitePath("/notices")}>{copy("home.notices.button","View All Notices")} <ArrowRight size={16}/></a></div></section>}

    {sectionEnabled("facilities")&&<section className="campus" id="campus"><div><span className="eyebrow">{copy("home.campus.eyebrow","Life At Apple")}</span><h2>{section("facilities")?.title??"Learning Happens Everywhere."}</h2><p>{section("facilities")?.content?.description??"From creative expression and sports to science, technology and cultural activities, students discover their strengths through meaningful experiences."}</p><a href={contentHref("home.campus.button","/campus-life")} className="primary-btn">{copy("home.campus.button","Explore Campus Life")} <ArrowRight size={16}/></a></div><div className="campus-poster">{settings?.seasonal_banner_url?<img src={settings.seasonal_banner_url} alt="Apple School Campus And Activities" loading="lazy" decoding="async"/>:<div className="campus-visual"><img src={sitePath("/images/apple-logo.webp")} alt="" width={512} height={512} loading="lazy" decoding="async"/><h3>{copy("home.campus.visual_title","One Campus, Every Opportunity")}</h3><ul className="campus-chips"><li><a href={sitePath("/#eca")}>7 ECA Pathways</a></li><li><a href={sitePath("/hostel")}>Apple Hostel</a></li><li><a href={sitePath("/wings/montessori")}>Apple Montessori</a></li><li><a href={sitePath("/wings/international")}>Apple International</a></li><li><a href={sitePath("/calendar")}>BS Calendar</a></li><li><a href={sitePath("/gallery")}>Gallery</a></li></ul><p>{copy("home.campus.visual_text","Sports, arts, science, technology and culture — all on one welcoming campus in Gairigaun, Tinkune.")}</p></div>}</div></section>}

    <EcaSection/>

    <div id="results"><ResultsSection/></div>

    <TestimonialsSection/>

    {sectionEnabled("events")&&<section className="home-events"><div className="section-heading"><span className="eyebrow">{copy("home.events.eyebrow","What’s Happening")}</span><h2>{section("events")?.title??"Upcoming School Events"}</h2><p>{section("events")?.content?.description??"Keep up with important dates and school activities."}</p></div><div className="home-event-list">{events.map(event=><article key={event.id}><span>{new Date(event.starts_at).toLocaleDateString("en-GB",{day:"2-digit",month:"short"})}</span><div><b>{event.title}</b><small>{event.category}</small></div></article>)}{events.length===0&&<p className="empty-events">{listsLoaded?"School events will be announced here.":"Loading Events…"}</p>}<a href={contentHref("home.events.button","/calendar")}>{copy("home.events.button","View Full BS Calendar →")}</a></div></section>}

    </>}
    <div id="seats"><SeatAvailability/></div>
    <section className="admissions-cta" aria-labelledby="admissions-cta-heading"><img src={settings?.logo_url||sitePath("/images/apple-logo.webp")} alt="" width={512} height={512} loading="lazy" decoding="async"/><div><span className="eyebrow">{copy("home.cta.eyebrow","Admissions Open — Session 2084")}</span><h2 id="admissions-cta-heading">{copy("home.cta.title","Ready To Join The Apple Family?")}</h2><p>{copy("home.cta.description","Session 2084 admissions are open — 36 seats per class, some classes already closed and only a few seats left in others. Visit us at Gairigaun, Tinkune, or start your admission inquiry online.")}</p></div><div className="admissions-cta-actions"><a className="primary-btn" href={contentHref("home.admission.button","/admissions")}>{copy("home.admission.button","Apply For Admission")} <ArrowRight size={16}/></a><a className="cta-call" href={`tel:${String(settings?.phone_secondary??brand.phones[1]).replace(/[^+\d]/g,"")}`}><Phone size={15}/> {settings?.phone_secondary??brand.phones[1]}</a></div></section>
    <footer id="contact"><div className="footer-main"><div><a className="brand footer-brand" href={sitePath("/")}><img className="brand-logo" src={settings?.logo_url||sitePath("/images/apple-logo.webp")} alt="Apple International School logo" width={512} height={512}/><span><b>{(settings?.school_name??"Apple International School").replace(/ International School$/i,"").toUpperCase()}</b><small>International School</small></span></a><p>{settings?.footer_text??"A joyful place to learn, grow and discover."}</p></div><div><b>{copy("home.footer.visit","Visit Us")}</b><p>{settings?.address??brand.location}</p><p><a href={`tel:${String(settings?.phone_primary??brand.phones[0]).replace(/[^+\d]/g,"")}`}>{settings?.phone_primary??brand.phones[0]}</a><br/><a href={`tel:${String(settings?.phone_secondary??brand.phones[1]).replace(/[^+\d]/g,"")}`}>{settings?.phone_secondary??brand.phones[1]}</a></p><p className="footer-hours"><span>{`${copy("school.hours_label","School Hours")} `}</span><br/>{copy("school.hours","Monday–Friday · 9:20 AM – 3:20 PM")}</p></div><div><b>{copy("home.footer.explore","Explore")}</b><p><a href={sitePath("/")}>{copy("home.nav.home","Home")}</a></p><p><a href={sitePath("/about")}>{copy("home.nav.about","About")}</a></p><p><a href={sitePath("/wings/montessori")}>Apple Montessori</a></p><p><a href={sitePath("/wings/international")}>Apple International</a></p><p><a href={sitePath("/staff")}>{copy("home.nav.staff","Staff")}</a></p><p><a href={sitePath("/facilities")}>{copy("home.nav.facilities","Facilities")}</a></p><p><a href={sitePath("/hostel")}>{copy("home.nav.hostel","Apple Hostel")}</a></p><p><a href={sitePath("/campus-life")}>{copy("home.nav.campus","Campus Life")}</a></p></div><div><b>{copy("home.footer.admissions_resources","Admissions & Resources")}</b><p><a href={sitePath("/admissions")}>{copy("home.admission.button","Apply For Admission")}</a></p><p><a href={sitePath("/track-admission")}>{copy("home.nav.track_admission","Track Admission")}</a></p><p><a href={sitePath("/contact#visit")}>{copy("home.nav.book_visit","Book A Visit")}</a></p><p><a href={sitePath("/admissions#seats")}>{copy("home.nav.seat_availability","Seat Availability")}</a></p><p><a href={sitePath("/fees")}>{copy("home.nav.fees","Fees")}</a></p><p><a href={sitePath("/downloads")}>{copy("home.nav.downloads","Downloads")}</a></p><p><a href={sitePath("/parent-corner")}>{copy("home.nav.parent_corner","Parent Corner")}</a></p><p><a href={sitePath("/notices")}>{copy("home.nav.notices","Notices")}</a></p><p><a href={`mailto:${settings?.email??brand.email}`}>{settings?.email??brand.email}</a></p><a className="footer-contact" href={contentHref("home.footer.contact_button","/contact")}>{copy("home.footer.contact_button","Send An Inquiry")} <ArrowRight size={15}/></a><div className="social-links">{!Object.keys(settings?.social_links??{}).some(label=>label.toLowerCase().includes("facebook"))&&<a href="https://www.facebook.com/ourappleourpride/" target="_blank" rel="noopener noreferrer"><Facebook size={13}/> Facebook</a>}{Object.entries(settings?.social_links??{}).map(([label,url])=><a key={label} href={safeHref(String(url))} target="_blank" rel="noopener noreferrer">{label}</a>)}</div></div></div><div className="footer-bottom"><span>{`© ${new Date().getFullYear()} Apple International School. All rights reserved.`}</span><a href={contentHref("home.footer.admin","/admin")}>{copy("home.footer.admin","Admin Access")}</a></div></footer>
    <WhatsAppButton/>
  </main>;
}
