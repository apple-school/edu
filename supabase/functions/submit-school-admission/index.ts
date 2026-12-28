import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { admissionOfficeEmail, admissionParentEmail, isEmail, officeEmail, sendEmail } from "../_shared/email.ts";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed."},405);
 const url=Deno.env.get("SUPABASE_URL")!;
 const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??Deno.env.get("SUPABASE_SECRET_KEY");
 if(!url||!key)return reply({error:"Admissions service is not configured."},500);
 const origin=req.headers.get("origin")??"";
 const allowed=["https://apple-school.github.io","http://localhost:3000"];
 if(origin&&!allowed.some(x=>origin===x||origin.startsWith(x+"/")))return reply({error:"Origin not allowed."},403);
 const body=await req.json().catch(()=>null);
 if(!body)return reply({error:"Invalid request body."},400);
 const student=String(body.student_name??"").trim(),parent=String(body.parent_name??"").trim(),phone=String(body.parent_phone??"").trim();
 const email=String(body.parent_email??"").trim(),grade=body.grade_id?String(body.grade_id):null;
 if(student.length<2||student.length>120||parent.length<2||parent.length>120||phone.length<7||phone.length>24)return reply({error:"Please provide valid student, parent and phone details."},400);
 if(email&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>200))return reply({error:"Please enter a valid email address."},400);
 if(!Array.isArray(body.document_paths)||body.document_paths.length>10||body.document_paths.some((p:string)=>typeof p!=="string"||!p.startsWith("public-applications/")||p.includes("..")))return reply({error:"Invalid document upload paths."},400);
 const admin=createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
 let gradeName="";if(grade){const {data}=await admin.from("grades").select("id,name").eq("id",grade).maybeSingle();if(!data)return reply({error:"Please choose a valid grade."},400);gradeName=data.name??"";}
 const since=new Date(Date.now()-24*60*60*1000).toISOString();
 const {count}=await admin.from("admission_inquiries").select("id",{count:"exact",head:true}).eq("parent_phone",phone).gte("created_at",since);
 if((count??0)>=5)return reply({error:"Too many applications from this phone number today. Please contact the school office."},429);
 const {data,error}=await admin.from("admission_inquiries").insert({student_name:student,parent_name:parent,parent_email:email||null,parent_phone:phone,grade_id:grade,date_of_birth:body.date_of_birth||null,address:String(body.address??"").slice(0,500)||null,message:String(body.message??"").slice(0,3000)||null,document_paths:body.document_paths,status:"Pending",internal_notes:null}).select("tracking_code").single();
 if(error)return reply({error:"Unable to submit application. Please try again or contact the school."},400);
 // Best-effort notification emails: failure never fails the submission.
 let emailWarning=false;
 try{
  const office=admissionOfficeEmail({student,parent,phone,email,grade:gradeName,trackingCode:data.tracking_code,message:String(body.message??"").slice(0,3000)});
  office.to=await officeEmail(admin);
  const results=await Promise.all([sendEmail(office),...(isEmail(email)?[sendEmail(admissionParentEmail({student,parent,trackingCode:data.tracking_code,to:email}))]:[])]);
  emailWarning=results.some(r=>!r.sent);
  if(emailWarning)console.error("Admission email not sent",results.map(r=>r.reason).join(","));
 }catch(err){emailWarning=true;console.error("Admission email error",err);}
 return reply({tracking_code:data.tracking_code,ok:true,...(emailWarning?{email_warning:true}:{})});
});
