import Link from "next/link";
import { sitePath } from "@/lib/paths";
export default function NotFound() { return <main style={{padding:"5rem 1.5rem",textAlign:"center"}}><h1>Page coming soon</h1><p>This part of the Apple school website is being prepared.</p><Link href={sitePath("/")}>Return home</Link></main>; }
