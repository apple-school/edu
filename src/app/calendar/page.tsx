import BsCalendar from "@/components/BsCalendar";
import { sitePath } from "@/lib/paths";
export default function CalendarPage(){return <main className="public-calendar-page"><header><a href={sitePath("/")}>🍎 Apple International School</a><a href={sitePath("/admin")}>Staff Login</a></header><BsCalendar canManage={false}/><footer>Apple International School · Gairigaun, Tinkune, Kathmandu</footer></main>;}
