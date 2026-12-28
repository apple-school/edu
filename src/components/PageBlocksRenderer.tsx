"use client";
import React from "react";
import {sitePath} from "@/lib/paths";

export type PageBlock = {
 id:string; type:"hero"|"text"|"image"|"cta"|"features"|"gallery"|"spacer";
 visible?:boolean; title?:string; eyebrow?:string; body?:string; subtitle?:string;
 imageUrl?:string; imageAlt?:string; caption?:string; buttonLabel?:string; buttonUrl?:string;
 background?:string; textColor?:string; align?:"left"|"center"|"right";
 padding?:"compact"|"normal"|"spacious"; height?:number;
 items?:{title?:string;body?:string;imageUrl?:string;caption?:string}[];
};
export function pageHref(value?:string){
 const href=value||"#";
 if(href.startsWith("/")&&!href.startsWith("//"))return sitePath(href);
 return /^(https?:|mailto:|tel:|#)/i.test(href)?href:"#";
}
export default function PageBlocksRenderer({blocks=[]}:{blocks:PageBlock[]}){
 return <div className="page-blocks">{blocks.filter(b=>b.visible!==false).map(block=>{
  const style:React.CSSProperties={backgroundColor:block.background||undefined,color:block.textColor||undefined,textAlign:block.align||"left",padding:block.type==="spacer"?0:block.padding==="compact"?"28px 5vw":block.padding==="spacious"?"88px 5vw":"56px 5vw"};
  if(block.type==="spacer")return <div key={block.id} aria-hidden="true" style={{height:Math.max(8,Math.min(300,Number(block.height)||48))}}/>;
  if(block.type==="hero")return <section key={block.id} className="builder-block builder-hero" style={style}><div className="builder-inner builder-hero-inner"><div className="builder-copy">{block.eyebrow&&<span className="builder-eyebrow">{block.eyebrow}</span>}<h1>{block.title||"Your Headline"}</h1>{block.body&&<p>{block.body}</p>}{block.buttonLabel&&<a className="builder-button" href={pageHref(block.buttonUrl)}>{block.buttonLabel} ↗</a>}</div>{block.imageUrl&&<img loading="lazy" decoding="async" className="builder-hero-image" src={block.imageUrl} alt={block.imageAlt||""}/>}</div></section>;
  if(block.type==="text")return <section key={block.id} className="builder-block" style={style}><div className="builder-inner builder-text">{block.eyebrow&&<span className="builder-eyebrow">{block.eyebrow}</span>}{block.title&&<h2>{block.title}</h2>}{block.body&&<p>{block.body}</p>}</div></section>;
  if(block.type==="image")return <section key={block.id} className="builder-block" style={style}><div className="builder-inner builder-image-wrap">{block.title&&<h2>{block.title}</h2>}{block.imageUrl&&<figure><img loading="lazy" decoding="async" src={block.imageUrl} alt={block.imageAlt||""}/>{block.caption&&<figcaption>{block.caption}</figcaption>}</figure>}</div></section>;
  if(block.type==="cta")return <section key={block.id} className="builder-block" style={style}><div className="builder-inner builder-cta"><div><h2>{block.title||"Ready To Get Started?"}</h2>{block.body&&<p>{block.body}</p>}</div>{block.buttonLabel&&<a className="builder-button" href={pageHref(block.buttonUrl)}>{block.buttonLabel} ↗</a>}</div></section>;
  if(block.type==="features")return <section key={block.id} className="builder-block" style={style}><div className="builder-inner">{block.imageUrl&&<img loading="lazy" decoding="async" className="builder-feature-cover" src={block.imageUrl} alt={block.imageAlt||""}/>}<div className="builder-feature-heading">{block.eyebrow&&<span className="builder-eyebrow">{block.eyebrow}</span>}{block.title&&<h2>{block.title}</h2>}{block.body&&<p>{block.body}</p>}</div><div className="builder-features">{(block.items||[]).map((item,i)=><article key={i}>{item.imageUrl&&<img loading="lazy" decoding="async" src={item.imageUrl} alt=""/>}<h3>{item.title||"Feature"}</h3><p>{item.body}</p></article>)}</div></div></section>;
  if(block.type==="gallery")return <section key={block.id} className="builder-block" style={style}><div className="builder-inner"><div className="builder-feature-heading">{block.eyebrow&&<span className="builder-eyebrow">{block.eyebrow}</span>}{block.title&&<h2>{block.title}</h2>}{block.body&&<p>{block.body}</p>}</div><div className="builder-gallery">{(block.items||[]).filter(item=>item.imageUrl).map((item,i)=><figure key={i}><img loading="lazy" decoding="async" src={item.imageUrl} alt={item.caption||""}/>{item.caption&&<figcaption>{item.caption}</figcaption>}</figure>)}</div></div></section>;
  return null;
 })}</div>;
}
