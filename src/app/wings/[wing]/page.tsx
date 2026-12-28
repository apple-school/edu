import { wings } from "@/lib/branding";
import WingDetail from "@/components/WingDetail";
import type { Metadata } from "next";
export async function generateMetadata({params}:{params:Promise<{wing:string}>}):Promise<Metadata>{const {wing}=await params;const found=wings.find(item=>item.id===wing);return {title:found?.name??"Our Wings",description:found?`${found.name} (${found.grades.join(", ")}) at Apple School, Gairigaun, Tinkune, Kathmandu.`:"Academic pathways at Apple School, Kathmandu.",alternates:{canonical:"./"}};}
export function generateStaticParams(){return wings.map(wing=>({wing:wing.id}));}
export default async function WingPage({params}:{params:Promise<{wing:string}>}){const {wing}=await params;return <WingDetail slug={wing}/>;}
