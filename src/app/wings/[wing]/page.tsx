import { notFound } from "next/navigation";
import { wings } from "@/lib/branding";
export default async function WingPage({ params }: { params: Promise<{wing:string}> }) {
 const {wing} = await params;
 const item = wings.find(w => w.id === wing);
 if (!item) notFound();
 return <main style={{maxWidth:900,margin:"4rem auto",padding:"1.5rem"}}><a href="/">← Home</a><p>APPLE SCHOOL LEARNING PATHWAY</p><h1>{item.name}</h1><p>{item.grades.join(" · ")}</p><p>{item.id === "montessori" ? "A warm, nurturing and hands-on foundation for young learners." : "A structured academic pathway focused on knowledge, confidence and future-ready skills."}</p></main>;
}