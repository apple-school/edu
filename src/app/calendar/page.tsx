import BsCalendar from "@/components/BsCalendar";
import "./calendar.css";
import { sitePath } from "@/lib/paths";
export default function CalendarPage(){return <main className="public-calendar-page"><header><a href={sitePath("/")}>🍎 Apple International School</a><a href={sitePath("/admin")}>Staff Login</a></header><div className="calendar-intro"><span>APPLE INTERNATIONAL SCHOOL · NEPAL</span><h1>Apple Calendar <em>2083</em></h1><p>Our school year, thoughtfully planned in Bikram Sambat.</p><div><b>🍎</b><span>Academic dates · Events · Examinations · Holidays</span></div></div><BsCalendar canManage={false}/><footer>Apple International School · Gairigaun, Tinkune, Kathmandu</footer></main>;}
