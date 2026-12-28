"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
import StarRatingInput from "@/components/StarRatingInput";
import {ChipPicker,ClassPicker} from "@/components/ChipPicker";
export default function ReviewForm(){
 const [f,setF]=useState({name:"",relationship:"Parent",className:"",rating:5,review:"",contact:"",website:""});
 const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);
 async function send(e:React.FormEvent){e.preventDefault();if(busy||f.website)return;
  const review=f.review.replace(/<[^>]*>/g,"").trim();
  if(f.name.trim().length<2||review.length<20||review.length>800){setMsg("Please Write Your Name And A Review Of 20–800 Characters.");return;}
  const sb=createClient();if(!sb){setMsg("Please Phone The School Office To Share Your Experience.");return;}
  setBusy(true);setMsg("");
  const payload={name:f.name.trim().slice(0,80),email:f.contact.includes("@")?f.contact.trim():"",phone:f.contact.includes("@")?"":f.contact.trim(),subject:`[Parent Review] ${f.name.trim()} — ${f.rating} Stars`,message:JSON.stringify({relationship:f.relationship,className:f.className,rating:f.rating,review})};
  const {error}=await sb.from("contact_messages").insert(payload);
  if(!error){try{await sb.functions.invoke("notify-school-message",{body:{type:"contact",name:payload.name,email:payload.email}});}catch{}}
  setBusy(false);
  if(error)setMsg("We Could Not Send Your Review. Please Try Again Or Phone The Office.");
  else setDone(true);
 }
 if(done)return <section id="share-review" className="feat-section"><div className="feat-card feat-alert-success"><h2>Thank You For Sharing</h2><p>Your review has been received. It will appear on the website after the school office approves it.</p></div></section>;
 return <section id="share-review" className="feat-section" aria-labelledby="share-review-heading">
  <div className="section-heading feat-section-head"><span className="eyebrow">Parent Reviews</span><h2 id="share-review-heading">Share Your Experience</h2><p>Tell other families about Apple. Reviews are checked by the school office before publishing.</p></div>
  <form className="public-form feat-form" onSubmit={send}>
   <label>Your Name<input required maxLength={80} autoComplete="name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label>
   <ChipPicker legend="Relationship" name="review-relationship" value={f.relationship} onChange={relationship=>setF({...f,relationship})} options={["Parent","Guardian","Visitor","Student"].map(label=>({value:label,label}))}/>
   <ClassPicker legend="Class (Optional)" name="review-class" value={f.className} showSeatStatus={false} onChange={className=>setF({...f,className})} extraOption={{value:"",label:"Not Applicable"}}/>
   <StarRatingInput label="Your Rating" name="review-rating" value={f.rating} required onChange={rating=>setF(current=>({...current,rating}))}/>
   <label>Your Review<textarea required minLength={20} maxLength={800} rows={5} value={f.review} onChange={e=>setF({...f,review:e.target.value})}/><small className="no-titlecase">{`${f.review.length} / 800 characters`}</small></label>
   <label>Phone Or Email (Optional, Private)<input maxLength={80} autoComplete="email" value={f.contact} onChange={e=>setF({...f,contact:e.target.value})}/><small className="no-titlecase">Only for the school office. Never shown publicly.</small></label>
   <label aria-hidden="true" style={{position:"absolute",left:-9999}}>Website<input aria-hidden="true" tabIndex={-1} autoComplete="off" value={f.website} onChange={e=>setF({...f,website:e.target.value})}/></label>
   <button className="primary-btn feat-btn feat-btn-primary" disabled={busy}>{busy?"Sending…":"Submit Review For Approval"}</button>
   {msg&&<p role="alert">{msg}</p>}
  </form></section>;
}
