import { wings } from "@/lib/branding";
import WingDetail from "@/components/WingDetail";
export function generateStaticParams(){return wings.map(wing=>({wing:wing.id}));}
export default async function WingPage({params}:{params:Promise<{wing:string}>}){const {wing}=await params;return <WingDetail slug={wing}/>;}
