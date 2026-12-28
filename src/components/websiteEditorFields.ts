/**
 * Friendly Website Editor field registry.
 * Every field maps to an EXISTING storage location the public site
 * already reads: site_content (content_key), site_settings (column),
 * homepage_sections (section_key) or site_settings.social_links.
 * `def` is the exact fallback text the public page shows today, so
 * the editor is prefilled with what visitors currently see and the
 * first save creates any missing site_content row. No schema change.
 */
export type EditorFieldType = "text" | "textarea" | "number" | "color" | "select" | "toggle" | "image";
export type EditorField = {
  id: string; label: string; help: string; type: EditorFieldType; def: string;
  source: "content" | "settings" | "section-title" | "section-description" | "section-enabled" | "social";
  key: string; page?: string; linkDef?: string; options?: string[]; bucket?: string;
};
export type EditorGroup = { id: string; title: string; help: string; preview: string; keywords: string; fields: EditorField[] };
export const editorGroups: EditorGroup[] = [
 {id:"hostel-hours",title:"School Hours & Apple Hostel",help:"Update School Hours And Apple Hostel Seats. Seats Left Is Calculated Automatically.",preview:"/#hostel",keywords:"hostel seats hours timing settled remaining bed",fields:[
  {"id": "content:school.hours_label", "label": "School Hours Heading", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "School Hours", "source": "content", "key": "school.hours_label", "page": "school"},
  {"id": "content:school.hours", "label": "School Hours Text", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Monday–Friday · 9:20 AM – 3:20 PM", "source": "content", "key": "school.hours", "page": "school"},
  {"id": "content:notifications.office_email", "label": "Notification Email Address", "help": "Admission, contact and job application emails are sent here. Leave empty to use the school email. Must be a valid email address if filled.", "type": "text", "def": "", "source": "content", "key": "notifications.office_email", "page": "school"},
  {"id": "content:hostel.total", "label": "Apple Hostel Total Seats", "help": "Total Apple Hostel seats. Seats Left, the homepage hostel chip and the menu badge are calculated automatically from total minus settled — you do not type those numbers anywhere else.", "type": "number", "def": "40", "source": "content", "key": "hostel.total", "page": "hostel"},
  {"id": "content:hostel.settled", "label": "Apple Hostel Seats Already Settled", "help": "Seats already settled. Must be a whole number from 0 up to the total seats. Seats Left updates automatically everywhere.", "type": "number", "def": "35", "source": "content", "key": "hostel.settled", "page": "hostel"},
  {"id": "content:hostel.title", "label": "Apple Hostel Heading", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Apple Hostel — Limited Seats", "source": "content", "key": "hostel.title", "page": "hostel"},
  {"id": "content:hostel.description", "label": "Apple Hostel Description", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "textarea", "def": "Apple Hostel places are limited and filling fast. Please contact the school office to reserve a seat for your child.", "source": "content", "key": "hostel.description", "page": "hostel"},
  {"id": "content:home.nav.hostel", "label": "Nav Hostel", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Apple Hostel", "source": "content", "key": "home.nav.hostel", "page": "home"},
  {"id": "content:hostel.badge", "label": "Seats Left Badge Text", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Seats Left", "source": "content", "key": "hostel.badge", "page": "hostel"},
  {"id": "content:hostel.cta", "label": "Apple Hostel Call Button Text", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Call The Office To Reserve", "source": "content", "key": "hostel.cta", "page": "hostel"},
  {"id": "content:hostel.eyebrow", "label": "Eyebrow", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "A Main Part Of Our School", "source": "content", "key": "hostel.eyebrow", "page": "hostel"},
  {"id": "content:hostel.progress_label", "label": "Progress Label", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Hostel Seats Settled", "source": "content", "key": "hostel.progress_label", "page": "hostel"},
  {"id": "content:hostel.remaining_label", "label": "Remaining Label", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Seats Remaining", "source": "content", "key": "hostel.remaining_label", "page": "hostel"},
  {"id": "content:hostel.settled_label", "label": "Settled Label", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Already Settled", "source": "content", "key": "hostel.settled_label", "page": "hostel"},
  {"id": "content:hostel.total_label", "label": "Total Label", "help": "Shown In The Apple Hostel Section, The Homepage Hostel Chip And The Footer School Hours.", "type": "text", "def": "Total Hostel Seats", "source": "content", "key": "hostel.total_label", "page": "hostel"},
 ]},
 {id:"admissions-session",title:"Admissions Session 2084",help:"Update The New Admission Session Message, Class Capacity And Closed Classes Note.",preview:"/admissions",keywords:"admission session 2084 seats capacity closed apply",fields:[
  {"id": "content:admissions.session_eyebrow", "label": "Session Eyebrow", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Admissions Open — Session 2084", "source": "content", "key": "admissions.session_eyebrow", "page": "admissions"},
  {"id": "content:admissions.session_title", "label": "Session Title", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Few Seats Left For Session 2084", "source": "content", "key": "admissions.session_title", "page": "admissions"},
  {"id": "content:admissions.class_capacity", "label": "Seats In Each Class (Class Capacity)", "help": "Whole number from 1 to 200. This updates the Seats Per Class chip. Sentences below that mention 36 are separate text fields — update those words too if the capacity changes.", "type": "number", "def": "36", "source": "content", "key": "admissions.class_capacity", "page": "admissions"},
  {"id": "content:admissions.session_description", "label": "Session Description", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "textarea", "def": "Every class has a capacity of 36 seats. Some classes are already closed for the new admission session 2084, and only a few seats are available in other classes — please apply early.", "source": "content", "key": "admissions.session_description", "page": "admissions"},
  {"id": "content:home.cta.eyebrow", "label": "Cta Eyebrow", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Admissions Open — Session 2084", "source": "content", "key": "home.cta.eyebrow", "page": "home"},
  {"id": "content:home.cta.title", "label": "Admissions Band Heading", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Ready To Join The Apple Family?", "source": "content", "key": "home.cta.title", "page": "home"},
  {"id": "content:home.cta.description", "label": "Admissions Band Description", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "textarea", "def": "Session 2084 admissions are open — 36 seats per class, some classes already closed and only a few seats left in others. Visit us at Gairigaun, Tinkune, or start your admission inquiry online.", "source": "content", "key": "home.cta.description", "page": "home"},
  {"id": "content:admissions.eyebrow", "label": "Eyebrow", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Start Your Apple Journey", "source": "content", "key": "admissions.eyebrow", "page": "admissions"},
  {"id": "content:admissions.grade_availability_note", "label": "Grade Availability Note", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "textarea", "def": "Some classes are already closed for Session 2084 — please contact the school office to confirm availability for your class.", "source": "content", "key": "admissions.grade_availability_note", "page": "admissions"},
  {"id": "content:admissions.intro", "label": "Intro", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "textarea", "def": "Choose from PlayGroup through Apple 10. Complete the three steps and our admissions team will contact you.", "source": "content", "key": "admissions.intro", "page": "admissions"},
  {"id": "content:admissions.session_closed", "label": "Session Closed", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Some Classes Already Closed", "source": "content", "key": "admissions.session_closed", "page": "admissions"},
  {"id": "content:admissions.session_few", "label": "Session Few", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Few Seats Left In Other Classes", "source": "content", "key": "admissions.session_few", "page": "admissions"},
  {"id": "content:admissions.session_note", "label": "Session Note", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "textarea", "def": "Please contact the school office for class-wise seat availability before applying.", "source": "content", "key": "admissions.session_note", "page": "admissions"},
  {"id": "content:admissions.title", "label": "Title", "help": "Shown On The Admissions Page Session Band And The Admissions Call-To-Action Band On Every Page.", "type": "text", "def": "Admission Inquiry", "source": "content", "key": "admissions.title", "page": "admissions"},
 ]},
 {id:"homepage",title:"Homepage",help:"Edit The Homepage Headings, Buttons, Values And Which Sections Are Shown.",preview:"/",keywords:"home hero banner wings values notices campus events",fields:[
  {"id": "content:home.hero.eyebrow", "label": "Hero Eyebrow", "help": "Shown On The Homepage.", "type": "text", "def": "Learn • Grow • Discover", "source": "content", "key": "home.hero.eyebrow", "page": "home"},
  {"id": "content:home.hero.title", "label": "Homepage Main Heading", "help": "Shown On The Homepage.", "type": "text", "def": "A Brighter Future Begins At Apple.", "source": "content", "key": "home.hero.title", "page": "home"},
  {"id": "content:home.hero.description", "label": "Homepage Main Description", "help": "Shown On The Homepage.", "type": "textarea", "def": "Where curiosity is nurtured, confidence grows, and every learner finds room to shine.", "source": "content", "key": "home.hero.description", "page": "home"},
  {"id": "content:home.hero.primary_button", "label": "Homepage Main Button", "help": "Shown On The Homepage.", "type": "text", "def": "Apply For Admission", "source": "content", "key": "home.hero.primary_button", "page": "home", "linkDef": "/admissions"},
  {"id": "content:home.hero.secondary_button", "label": "Homepage Second Button", "help": "Shown On The Homepage.", "type": "text", "def": "Explore Our Wings", "source": "content", "key": "home.hero.secondary_button", "page": "home", "linkDef": "#wings"},
  {"id": "content:home.admission.button", "label": "Admission Button", "help": "Shown On The Homepage.", "type": "text", "def": "Apply For Admission", "source": "content", "key": "home.admission.button", "page": "home", "linkDef": "/admissions"},
  {"id": "content:home.campus.button", "label": "Campus Button", "help": "Shown On The Homepage.", "type": "text", "def": "Explore Campus Life", "source": "content", "key": "home.campus.button", "page": "home", "linkDef": "/campus-life"},
  {"id": "content:home.campus.eyebrow", "label": "Campus Eyebrow", "help": "Shown On The Homepage.", "type": "text", "def": "Life At Apple", "source": "content", "key": "home.campus.eyebrow", "page": "home"},
  {"id": "content:home.campus.visual_text", "label": "Campus Visual Text", "help": "Shown On The Homepage.", "type": "textarea", "def": "Sports, arts, science, technology and culture — all on one welcoming campus in Gairigaun, Tinkune.", "source": "content", "key": "home.campus.visual_text", "page": "home"},
  {"id": "content:home.campus.visual_title", "label": "Campus Visual Title", "help": "Shown On The Homepage.", "type": "text", "def": "One Campus, Every Opportunity", "source": "content", "key": "home.campus.visual_title", "page": "home"},
  {"id": "content:home.events.button", "label": "Events Button", "help": "Shown On The Homepage.", "type": "text", "def": "View Full BS Calendar →", "source": "content", "key": "home.events.button", "page": "home", "linkDef": "/calendar"},
  {"id": "content:home.events.eyebrow", "label": "Events Eyebrow", "help": "Shown On The Homepage.", "type": "text", "def": "What’s Happening", "source": "content", "key": "home.events.eyebrow", "page": "home"},
  {"id": "content:home.notices.button", "label": "Notices Button", "help": "Shown On The Homepage.", "type": "text", "def": "View All Notices", "source": "content", "key": "home.notices.button", "page": "home", "linkDef": "/notices"},
  {"id": "content:home.notices.eyebrow", "label": "Notices Eyebrow", "help": "Shown On The Homepage.", "type": "text", "def": "Stay Connected", "source": "content", "key": "home.notices.eyebrow", "page": "home"},
  {"id": "content:home.values.activities_description", "label": "Values Activities Description", "help": "Shown On The Homepage.", "type": "textarea", "def": "Sports, arts, culture and practical life skills.", "source": "content", "key": "home.values.activities_description", "page": "home"},
  {"id": "content:home.values.activities_title", "label": "Values Activities Title", "help": "Shown On The Homepage.", "type": "text", "def": "Beyond Academics", "source": "content", "key": "home.values.activities_title", "page": "home"},
  {"id": "content:home.values.care_description", "label": "Values Care Description", "help": "Shown On The Homepage.", "type": "textarea", "def": "A supportive school community where every learner matters.", "source": "content", "key": "home.values.care_description", "page": "home"},
  {"id": "content:home.values.care_title", "label": "Values Care Title", "help": "Shown On The Homepage.", "type": "text", "def": "Care & Belonging", "source": "content", "key": "home.values.care_title", "page": "home"},
  {"id": "content:home.values.future_description", "label": "Values Future Description", "help": "Shown On The Homepage.", "type": "textarea", "def": "Confidence, character and curiosity for tomorrow.", "source": "content", "key": "home.values.future_description", "page": "home"},
  {"id": "content:home.values.future_title", "label": "Values Future Title", "help": "Shown On The Homepage.", "type": "text", "def": "Future Ready", "source": "content", "key": "home.values.future_title", "page": "home"},
  {"id": "content:home.values.learning_description", "label": "Values Learning Description", "help": "Shown On The Homepage.", "type": "textarea", "def": "Strong foundations and learning that connects with life.", "source": "content", "key": "home.values.learning_description", "page": "home"},
  {"id": "content:home.values.learning_title", "label": "Values Learning Title", "help": "Shown On The Homepage.", "type": "text", "def": "Meaningful Learning", "source": "content", "key": "home.values.learning_title", "page": "home"},
  {"id": "content:home.wings.description", "label": "Wings Description", "help": "Shown On The Homepage.", "type": "textarea", "def": "Choose the learning environment that matches your child’s stage of growth.", "source": "content", "key": "home.wings.description", "page": "home"},
  {"id": "content:home.wings.eyebrow", "label": "Wings Eyebrow", "help": "Shown On The Homepage.", "type": "text", "def": "Our Learning Pathways", "source": "content", "key": "home.wings.eyebrow", "page": "home"},
  {"id": "content:home.wings.title", "label": "Wings Title", "help": "Shown On The Homepage.", "type": "text", "def": "One Family. Two Unique Wings.", "source": "content", "key": "home.wings.title", "page": "home"},
  {"id": "section-enabled:welcome", "label": "Show Homepage Hero Section", "help": "Turn Off To Hide This Whole Section From The Homepage.", "type": "toggle", "def": "true", "source": "section-enabled", "key": "welcome"},
  {"id": "section-enabled:wings", "label": "Show Homepage Wings Section", "help": "Turn Off To Hide This Whole Section From The Homepage.", "type": "toggle", "def": "true", "source": "section-enabled", "key": "wings"},
  {"id": "section-enabled:learning", "label": "Show Homepage Values Section", "help": "Turn Off To Hide This Whole Section From The Homepage.", "type": "toggle", "def": "true", "source": "section-enabled", "key": "learning"},
  {"id": "section-enabled:notices", "label": "Show Homepage Notices Section", "help": "Turn Off To Hide This Whole Section From The Homepage.", "type": "toggle", "def": "true", "source": "section-enabled", "key": "notices"},
  {"id": "section-title:notices", "label": "Homepage Notices Section Heading", "help": "Shown On The Homepage.", "type": "text", "def": "", "source": "section-title", "key": "notices"},
  {"id": "section-description:notices", "label": "Homepage Notices Section Description", "help": "Shown On The Homepage Under The Heading.", "type": "textarea", "def": "", "source": "section-description", "key": "notices"},
  {"id": "section-enabled:facilities", "label": "Show Homepage Campus Section", "help": "Turn Off To Hide This Whole Section From The Homepage.", "type": "toggle", "def": "true", "source": "section-enabled", "key": "facilities"},
  {"id": "section-title:facilities", "label": "Homepage Campus Section Heading", "help": "Shown On The Homepage.", "type": "text", "def": "", "source": "section-title", "key": "facilities"},
  {"id": "section-description:facilities", "label": "Homepage Campus Section Description", "help": "Shown On The Homepage Under The Heading.", "type": "textarea", "def": "", "source": "section-description", "key": "facilities"},
  {"id": "section-enabled:events", "label": "Show Homepage Events Section", "help": "Turn Off To Hide This Whole Section From The Homepage.", "type": "toggle", "def": "true", "source": "section-enabled", "key": "events"},
  {"id": "section-title:events", "label": "Homepage Events Section Heading", "help": "Shown On The Homepage.", "type": "text", "def": "", "source": "section-title", "key": "events"},
  {"id": "section-description:events", "label": "Homepage Events Section Description", "help": "Shown On The Homepage Under The Heading.", "type": "textarea", "def": "", "source": "section-description", "key": "events"},
  {"id": "settings:seasonal_banner_url", "label": "Homepage Campus Banner Image", "help": "Shown In The Homepage Campus Section. Upload A New Image Or Paste An Image Link.", "type": "image", "def": "", "source": "settings", "key": "seasonal_banner_url", "bucket": "banners"},
 ]},
 {id:"about",title:"About Us & Leadership",help:"Edit Principal And Coordinator Names And Messages, Mission, Vision And About Page Text.",preview:"/about",keywords:"principal coordinator mission vision history values leadership",fields:[
  {"id": "content:about.principal.name", "label": "Principal Name", "help": "Shown on the About page. Clear it and save to restore the saved Principal name from school settings.", "type": "text", "def": "Yam Nath Mainali", "source": "content", "key": "about.principal.name", "page": "about"},
  {"id": "content:about.coordinator.name", "label": "Coordinator Name", "help": "Shown on the About page. Clear it and save to restore the saved Coordinator name from school settings.", "type": "text", "def": "Dharma Raj Khatiwada", "source": "content", "key": "about.coordinator.name", "page": "about"},
  {"id": "content:about.coordinator.message", "label": "Coordinator Message", "help": "Shown On The About Us Page.", "type": "textarea", "def": "Our coordinator's message will be shared here soon.", "source": "content", "key": "about.coordinator.message", "page": "about"},
  {"id": "content:about.affiliations.heading", "label": "Affiliations Heading", "help": "Shown On The About Us Page.", "type": "text", "def": "Our School Community", "source": "content", "key": "about.affiliations.heading", "page": "about"},
  {"id": "content:about.affiliations.label", "label": "Affiliations Label", "help": "Shown On The About Us Page.", "type": "text", "def": "Affiliations", "source": "content", "key": "about.affiliations.label", "page": "about"},
  {"id": "content:about.coordinator.label", "label": "Coordinator Label", "help": "Shown On The About Us Page.", "type": "text", "def": "Coordinator's Message", "source": "content", "key": "about.coordinator.label", "page": "about"},
  {"id": "content:about.foundation.eyebrow", "label": "Foundation Eyebrow", "help": "Shown On The About Us Page.", "type": "text", "def": "Our Foundation", "source": "content", "key": "about.foundation.eyebrow", "page": "about"},
  {"id": "content:about.foundation.title", "label": "Foundation Title", "help": "Shown On The About Us Page.", "type": "text", "def": "What Guides Us Every Day", "source": "content", "key": "about.foundation.title", "page": "about"},
  {"id": "content:about.hero.eyebrow", "label": "Hero Eyebrow", "help": "Shown On The About Us Page.", "type": "text", "def": "About Our School", "source": "content", "key": "about.hero.eyebrow", "page": "about"},
  {"id": "content:about.leadership.eyebrow", "label": "Leadership Eyebrow", "help": "Shown On The About Us Page.", "type": "text", "def": "A Message To Our Community", "source": "content", "key": "about.leadership.eyebrow", "page": "about"},
  {"id": "content:about.leadership.title", "label": "Leadership Title", "help": "Shown On The About Us Page.", "type": "text", "def": "Leadership That Puts Learners First", "source": "content", "key": "about.leadership.title", "page": "about"},
  {"id": "content:about.mission.title", "label": "Mission Title", "help": "Shown On The About Us Page.", "type": "text", "def": "Our Mission", "source": "content", "key": "about.mission.title", "page": "about"},
  {"id": "content:about.principal.label", "label": "Principal Label", "help": "Shown On The About Us Page.", "type": "text", "def": "Principal's Message", "source": "content", "key": "about.principal.label", "page": "about"},
  {"id": "content:about.values.belonging_text", "label": "Values Belonging Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "A caring partnership between students, families and educators.", "source": "content", "key": "about.values.belonging_text", "page": "about"},
  {"id": "content:about.values.belonging_title", "label": "Values Belonging Title", "help": "Shown On The About Us Page.", "type": "text", "def": "Every Child Matters.", "source": "content", "key": "about.values.belonging_title", "page": "about"},
  {"id": "content:about.values.future_text", "label": "Values Future Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "Character, creativity and practical skills for life.", "source": "content", "key": "about.values.future_text", "page": "about"},
  {"id": "content:about.values.future_title", "label": "Values Future Title", "help": "Shown On The About Us Page.", "type": "text", "def": "Ready For Tomorrow.", "source": "content", "key": "about.values.future_title", "page": "about"},
  {"id": "content:about.values.heading", "label": "Values Heading", "help": "Shown On The About Us Page.", "type": "text", "def": "Values That Shape Character", "source": "content", "key": "about.values.heading", "page": "about"},
  {"id": "content:about.values.label", "label": "Values Label", "help": "Shown On The About Us Page.", "type": "text", "def": "Our Core Values", "source": "content", "key": "about.values.label", "page": "about"},
  {"id": "content:about.values.purpose_text", "label": "Values Purpose Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "Strong foundations, curiosity and confidence at every stage.", "source": "content", "key": "about.values.purpose_text", "page": "about"},
  {"id": "content:about.values.purpose_title", "label": "Values Purpose Title", "help": "Shown On The About Us Page.", "type": "text", "def": "Learning With Meaning.", "source": "content", "key": "about.values.purpose_title", "page": "about"},
  {"id": "content:about.vision.title", "label": "Vision Title", "help": "Shown On The About Us Page.", "type": "text", "def": "Our Vision", "source": "content", "key": "about.vision.title", "page": "about"},
  {"id": "content:about.wings.eyebrow", "label": "Wings Eyebrow", "help": "Shown On The About Us Page.", "type": "text", "def": "Our Learning Pathways", "source": "content", "key": "about.wings.eyebrow", "page": "about"},
  {"id": "content:about.wings.title", "label": "Wings Title", "help": "Shown On The About Us Page.", "type": "text", "def": "One Family. Two Unique Wings.", "source": "content", "key": "about.wings.title", "page": "about"},
  {"id": "settings:principal_message", "label": "Principal Message", "help": "Shown On The About Us Page Under The Principal Name.", "type": "textarea", "def": "We work in partnership with families to make learning purposeful, safe and inspiring.", "source": "settings", "key": "principal_message"},
  {"id": "settings:school_history", "label": "School History / About Introduction", "help": "Shown At The Top Of The About Us Page.", "type": "textarea", "def": "Apple International School is committed to nurturing confident, capable and compassionate learners.", "source": "settings", "key": "school_history"},
  {"id": "settings:mission", "label": "Our Mission Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "", "source": "settings", "key": "mission"},
  {"id": "settings:vision", "label": "Our Vision Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "", "source": "settings", "key": "vision"},
  {"id": "settings:core_values", "label": "Core Values Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "", "source": "settings", "key": "core_values"},
  {"id": "settings:accreditations", "label": "Affiliations / Accreditations Text", "help": "Shown On The About Us Page.", "type": "textarea", "def": "", "source": "settings", "key": "accreditations"},
 ]},
 {id:"eca",title:"ECA Clubs",help:"Edit ECA Category Names, Descriptions And Club Lists. Write One Club Per Line.",preview:"/#eca",keywords:"eca clubs activities sports arts",fields:[
  {"id": "content:eca.eyebrow", "label": "Eyebrow", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Extra-Curricular Activities", "source": "content", "key": "eca.eyebrow", "page": "eca"},
  {"id": "content:eca.title", "label": "Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Discover Your Spark.", "source": "content", "key": "eca.title", "page": "eca"},
  {"id": "content:eca.intro", "label": "Intro", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Seven ECA pathways, dozens of clubs — every Apple learner finds a place to shine beyond the classroom.", "source": "content", "key": "eca.intro", "page": "eca"},
  {"id": "content:eca.academic.clubs", "label": "Academic Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Science Club\nMath Club\nICT / Coding Club\nEnglish Speaking Club\nNepali Literature Club\nDebate Club\nPublic Speaking Club\nGK & Current Affairs Club\nRobotics Club", "source": "content", "key": "eca.academic.clubs", "page": "eca"},
  {"id": "content:eca.academic.outcome", "label": "Academic Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Helps students become confident and knowledgeable", "source": "content", "key": "eca.academic.outcome", "page": "eca"},
  {"id": "content:eca.academic.tagline", "label": "Academic Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "To improve knowledge and critical thinking.", "source": "content", "key": "eca.academic.tagline", "page": "eca"},
  {"id": "content:eca.academic.title", "label": "Academic Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Academic & Intellectual Activities", "source": "content", "key": "eca.academic.title", "page": "eca"},
  {"id": "content:eca.creative.clubs", "label": "Creative Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Drawing & Painting\nCraft Making\nMusic Club\nDance Club\nDrama & Theatre\nSinging\nInstrumental Music\nPoetry Writing\nStory Writing\nPhotography Club", "source": "content", "key": "eca.creative.clubs", "page": "eca"},
  {"id": "content:eca.creative.outcome", "label": "Creative Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Builds confidence and creativity", "source": "content", "key": "eca.creative.outcome", "page": "eca"},
  {"id": "content:eca.creative.tagline", "label": "Creative Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "To develop creativity and expression.", "source": "content", "key": "eca.creative.tagline", "page": "eca"},
  {"id": "content:eca.creative.title", "label": "Creative Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Creative & Arts Activities", "source": "content", "key": "eca.creative.title", "page": "eca"},
  {"id": "content:eca.culture.clubs", "label": "Culture Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Cultural Dance\nFolk Music\nTraditional Dress Program\nFestival Celebration Club\nSanskrit & Sloka Club\nHeritage Awareness Club", "source": "content", "key": "eca.culture.clubs", "page": "eca"},
  {"id": "content:eca.culture.outcome", "label": "Culture Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Promotes national identity and values", "source": "content", "key": "eca.culture.outcome", "page": "eca"},
  {"id": "content:eca.culture.tagline", "label": "Culture Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "To preserve Nepali culture.", "source": "content", "key": "eca.culture.tagline", "page": "eca"},
  {"id": "content:eca.culture.title", "label": "Culture Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Culture & Heritage Activities", "source": "content", "key": "eca.culture.title", "page": "eca"},
  {"id": "content:eca.health.clubs", "label": "Health Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Health Awareness Club\nCleanliness Campaign\nAnti-Smoking Campaign\nMental Health Awareness\nNutrition Awareness\nCancer Awareness Program\nCommunity Health Club", "source": "content", "key": "eca.health.clubs", "page": "eca"},
  {"id": "content:eca.health.outcome", "label": "Health Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Builds responsible citizens", "source": "content", "key": "eca.health.outcome", "page": "eca"},
  {"id": "content:eca.health.tagline", "label": "Health Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Very useful in Kathmandu schools.", "source": "content", "key": "eca.health.tagline", "page": "eca"},
  {"id": "content:eca.health.title", "label": "Health Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Health & Awareness Activities", "source": "content", "key": "eca.health.title", "page": "eca"},
  {"id": "content:eca.leadership.clubs", "label": "Leadership Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Student Council\nJunior Red Cross\nLeadership Club\nVolunteer Club\nSocial Service Club\nEnvironment Club\nPeace & Kindness Club", "source": "content", "key": "eca.leadership.clubs", "page": "eca"},
  {"id": "content:eca.leadership.outcome", "label": "Leadership Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Develops discipline and leadership", "source": "content", "key": "eca.leadership.outcome", "page": "eca"},
  {"id": "content:eca.leadership.tagline", "label": "Leadership Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "To develop leadership and responsibility.", "source": "content", "key": "eca.leadership.tagline", "page": "eca"},
  {"id": "content:eca.leadership.title", "label": "Leadership Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Leadership & Social Activities", "source": "content", "key": "eca.leadership.title", "page": "eca"},
  {"id": "content:eca.life-skills.clubs", "label": "Life-skills Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Communication Skills\nPersonality Development\nFinancial Literacy\nEntrepreneurship Club\nPublic Speaking\nFirst Aid Training\nDigital Skills\nCareer Counseling Club", "source": "content", "key": "eca.life-skills.clubs", "page": "eca"},
  {"id": "content:eca.life-skills.outcome", "label": "Life-skills Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Builds future-ready students", "source": "content", "key": "eca.life-skills.outcome", "page": "eca"},
  {"id": "content:eca.life-skills.tagline", "label": "Life-skills Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "To prepare students for real life.", "source": "content", "key": "eca.life-skills.tagline", "page": "eca"},
  {"id": "content:eca.life-skills.title", "label": "Life-skills Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Life Skills & Practical Learning", "source": "content", "key": "eca.life-skills.title", "page": "eca"},
  {"id": "content:eca.sports.clubs", "label": "Sports Clubs", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "textarea", "def": "Football\nBasketball\nCricket\nTable Tennis / Badminton\nVolleyball\nChess\nKarate / Taekwondo\nYoga\nAthletics\nZumba / Aerobics", "source": "content", "key": "eca.sports.clubs", "page": "eca"},
  {"id": "content:eca.sports.outcome", "label": "Sports Outcome", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Improves physical and mental health", "source": "content", "key": "eca.sports.outcome", "page": "eca"},
  {"id": "content:eca.sports.tagline", "label": "Sports Tagline", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "For health and teamwork.", "source": "content", "key": "eca.sports.tagline", "page": "eca"},
  {"id": "content:eca.sports.title", "label": "Sports Title", "help": "Shown In The ECA Clubs Section On The Homepage And Campus Life Page.", "type": "text", "def": "Sports & Physical Activities", "source": "content", "key": "eca.sports.title", "page": "eca"},
 ]},
 {id:"pages",title:"Page Headings & Text",help:"Edit Headings And Text On Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages.",preview:"/",keywords:"fees gallery staff notices contact careers downloads facilities testimonials campus",fields:[
  {"id": "content:admissions.continue_button", "label": "Continue Button", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Continue", "source": "content", "key": "admissions.continue_button", "page": "admissions"},
  {"id": "content:admissions.documents_heading", "label": "Documents Heading", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Documents & Additional Details", "source": "content", "key": "admissions.documents_heading", "page": "admissions"},
  {"id": "content:admissions.parent_heading", "label": "Parent Heading", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Parent / Guardian Details", "source": "content", "key": "admissions.parent_heading", "page": "admissions"},
  {"id": "content:admissions.return_home", "label": "Return Home", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Return Home", "source": "content", "key": "admissions.return_home", "page": "admissions"},
  {"id": "content:admissions.student_heading", "label": "Student Heading", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Student Information", "source": "content", "key": "admissions.student_heading", "page": "admissions"},
  {"id": "content:admissions.submit_button", "label": "Submit Button", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Submit Application", "source": "content", "key": "admissions.submit_button", "page": "admissions"},
  {"id": "content:admissions.success_text", "label": "Success Text", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Your admission inquiry has been received.", "source": "content", "key": "admissions.success_text", "page": "admissions"},
  {"id": "content:admissions.success_title", "label": "Success Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Thank You For Choosing Apple!", "source": "content", "key": "admissions.success_title", "page": "admissions"},
  {"id": "content:campus.details", "label": "Details", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "textarea", "def": "Students take part in academic clubs, creative arts, sports, leadership, practical life skills, cultural heritage and health-awareness activities.", "source": "content", "key": "campus.details", "page": "campus"},
  {"id": "content:campus.intro", "label": "Intro", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "textarea", "def": "Explore academics, creative arts, sports, leadership, life skills, culture and health-awareness activities.", "source": "content", "key": "campus.intro", "page": "campus"},
  {"id": "content:campus.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Campus Life At Apple", "source": "content", "key": "campus.title", "page": "campus"},
  {"id": "content:careers.apply_heading", "label": "Apply Heading", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Submit Your Application", "source": "content", "key": "careers.apply_heading", "page": "careers"},
  {"id": "content:careers.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Work With Us", "source": "content", "key": "careers.eyebrow", "page": "careers"},
  {"id": "content:careers.intro", "label": "Intro", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "textarea", "def": "Explore opportunities to become part of our learning community.", "source": "content", "key": "careers.intro", "page": "careers"},
  {"id": "content:careers.submit_button", "label": "Submit Button", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Submit Application", "source": "content", "key": "careers.submit_button", "page": "careers"},
  {"id": "content:careers.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Careers At Apple", "source": "content", "key": "careers.title", "page": "careers"},
  {"id": "content:contact.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "We Would Love To Hear From You", "source": "content", "key": "contact.eyebrow", "page": "contact"},
  {"id": "content:contact.form_heading", "label": "Form Heading", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Send An Inquiry", "source": "content", "key": "contact.form_heading", "page": "contact"},
  {"id": "content:contact.submit_button", "label": "Submit Button", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Send Message", "source": "content", "key": "contact.submit_button", "page": "contact"},
  {"id": "content:contact.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Contact Apple", "source": "content", "key": "contact.title", "page": "contact"},
  {"id": "content:contact.visit_heading", "label": "Visit Heading", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Visit Our Campus", "source": "content", "key": "contact.visit_heading", "page": "contact"},
  {"id": "content:downloads.empty", "label": "Empty", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Documents will be added by the school office.", "source": "content", "key": "downloads.empty", "page": "downloads"},
  {"id": "content:downloads.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "School Resources", "source": "content", "key": "downloads.eyebrow", "page": "downloads"},
  {"id": "content:downloads.intro", "label": "Intro", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Important school documents and resources for families.", "source": "content", "key": "downloads.intro", "page": "downloads"},
  {"id": "content:downloads.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Downloads Centre", "source": "content", "key": "downloads.title", "page": "downloads"},
  {"id": "content:facilities.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Campus & Learning Environment", "source": "content", "key": "facilities.eyebrow", "page": "facilities"},
  {"id": "content:facilities.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Facilities At Apple", "source": "content", "key": "facilities.title", "page": "facilities"},
  {"id": "content:fees.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Apple International School · Fee Information", "source": "content", "key": "fees.eyebrow", "page": "fees"},
  {"id": "content:fees.intro", "label": "Intro", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "textarea", "def": "Explore the fee details for every learning level. The school office updates published amounts through the management dashboard.", "source": "content", "key": "fees.intro", "page": "fees"},
  {"id": "content:fees.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Fee Structure", "source": "content", "key": "fees.title", "page": "fees"},
  {"id": "content:gallery.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Moments At Apple", "source": "content", "key": "gallery.eyebrow", "page": "gallery"},
  {"id": "content:gallery.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Photo & Video Gallery", "source": "content", "key": "gallery.title", "page": "gallery"},
  {"id": "content:notices.empty", "label": "Empty", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "No published notices at the moment.", "source": "content", "key": "notices.empty", "page": "notices"},
  {"id": "content:notices.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Updates & Announcements", "source": "content", "key": "notices.eyebrow", "page": "notices"},
  {"id": "content:notices.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "School Notices", "source": "content", "key": "notices.title", "page": "notices"},
  {"id": "content:staff.empty", "label": "Empty", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Our staff directory is being updated.", "source": "content", "key": "staff.empty", "page": "staff"},
  {"id": "content:staff.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "The People Behind Apple", "source": "content", "key": "staff.eyebrow", "page": "staff"},
  {"id": "content:staff.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Our Faculty & Staff", "source": "content", "key": "staff.title", "page": "staff"},
  {"id": "content:testimonials.empty", "label": "Empty", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Community stories will appear here.", "source": "content", "key": "testimonials.empty", "page": "testimonials"},
  {"id": "content:testimonials.eyebrow", "label": "Eyebrow", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Voices Of Our Community", "source": "content", "key": "testimonials.eyebrow", "page": "testimonials"},
  {"id": "content:testimonials.title", "label": "Title", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "text", "def": "Parent & Student Stories", "source": "content", "key": "testimonials.title", "page": "testimonials"},
  {"id": "content:wings.detail_text", "label": "Detail Text", "help": "Shown On The Matching Public Page (Admissions Form, Campus Life, Careers, Contact, Downloads, Facilities, Fees, Gallery, Notices, Staff, Testimonials And Wing Pages).", "type": "textarea", "def": "Our curriculum, teaching approach and co-curricular programmes are designed to help each learner build confidence, capability and a lifelong love of learning.", "source": "content", "key": "wings.detail_text", "page": "wings"},
 ]},
 {id:"nav-footer",title:"Navigation & Footer",help:"Edit Menu Names, Menu Links And Footer Headings.",preview:"/",keywords:"menu navigation footer links",fields:[
  {"id": "content:common.back", "label": "Back", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Back", "source": "content", "key": "common.back", "page": "common"},
  {"id": "content:home.back", "label": "Back", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Back To Home", "source": "content", "key": "home.back", "page": "home"},
  {"id": "content:home.footer.admin", "label": "Footer Admin", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Admin Access", "source": "content", "key": "home.footer.admin", "page": "home", "linkDef": "/admin"},
  {"id": "content:home.footer.contact", "label": "Footer Contact", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Get In Touch", "source": "content", "key": "home.footer.contact", "page": "home"},
  {"id": "content:home.footer.contact_button", "label": "Footer Contact Button", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Send An Inquiry", "source": "content", "key": "home.footer.contact_button", "page": "home", "linkDef": "/contact"},
  {"id": "content:home.footer.explore", "label": "Footer Explore", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Explore", "source": "content", "key": "home.footer.explore", "page": "home"},
  {"id": "content:home.footer.visit", "label": "Footer Visit", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Visit Us", "source": "content", "key": "home.footer.visit", "page": "home"},
  {"id": "content:home.nav.about", "label": "Nav About", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "About", "source": "content", "key": "home.nav.about", "page": "home", "linkDef": "/about"},
  {"id": "content:home.nav.calendar", "label": "Nav Calendar", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "BS Calendar", "source": "content", "key": "home.nav.calendar", "page": "home", "linkDef": "/calendar"},
  {"id": "content:home.nav.campus", "label": "Nav Campus", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Campus Life", "source": "content", "key": "home.nav.campus", "page": "home", "linkDef": "#campus"},
  {"id": "content:home.nav.careers", "label": "Nav Careers", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Careers", "source": "content", "key": "home.nav.careers", "page": "home", "linkDef": "/careers"},
  {"id": "content:home.nav.contact", "label": "Nav Contact", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Contact", "source": "content", "key": "home.nav.contact", "page": "home", "linkDef": "#contact"},
  {"id": "content:home.nav.downloads", "label": "Nav Downloads", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Downloads", "source": "content", "key": "home.nav.downloads", "page": "home", "linkDef": "/downloads"},
  {"id": "content:home.nav.eca", "label": "Nav Eca", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "ECA Clubs", "source": "content", "key": "home.nav.eca", "page": "home"},
  {"id": "content:home.nav.facilities", "label": "Nav Facilities", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Facilities", "source": "content", "key": "home.nav.facilities", "page": "home", "linkDef": "/facilities"},
  {"id": "content:home.nav.fees", "label": "Nav Fees", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Fees", "source": "content", "key": "home.nav.fees", "page": "home", "linkDef": "/fees"},
  {"id": "content:home.nav.gallery", "label": "Nav Gallery", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Gallery", "source": "content", "key": "home.nav.gallery", "page": "home", "linkDef": "/gallery"},
  {"id": "content:home.nav.home", "label": "Nav Home", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Home", "source": "content", "key": "home.nav.home", "page": "home"},
  {"id": "content:home.nav.news_events", "label": "Nav News Events", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "News & Events", "source": "content", "key": "home.nav.news_events", "page": "home"},
  {"id": "content:home.nav.notices", "label": "Nav Notices", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Notices", "source": "content", "key": "home.nav.notices", "page": "home", "linkDef": "#notices"},
  {"id": "content:home.nav.our_school", "label": "Nav Our School", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Our School", "source": "content", "key": "home.nav.our_school", "page": "home"},
  {"id": "content:home.nav.resources", "label": "Nav Resources", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Resources", "source": "content", "key": "home.nav.resources", "page": "home"},
  {"id": "content:home.nav.staff", "label": "Nav Staff", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Staff", "source": "content", "key": "home.nav.staff", "page": "home", "linkDef": "/staff"},
  {"id": "content:home.nav.stories", "label": "Nav Stories", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Stories", "source": "content", "key": "home.nav.stories", "page": "home", "linkDef": "/testimonials"},
  {"id": "content:home.nav.wings", "label": "Nav Wings", "help": "Shown In The Website Header Navigation And Footer.", "type": "text", "def": "Our Wings", "source": "content", "key": "home.nav.wings", "page": "home", "linkDef": "#wings"},
 ]},
 {id:"calendar-types",title:"Calendar Entry Types",help:"The Choices Offered When Adding A Calendar Entry, And The Calendar Legend. Easiest From Dashboard → Calendar → Manage Entry Types.",preview:"/calendar",keywords:"calendar entry types holiday exam meeting legend categories",fields:[
  {"id": "content:calendar.entry_types", "label": "Calendar Entry Types List", "help": "Easier: Dashboard → Calendar → Manage Entry Types — add, rename, recolour and reorder choices there. This box holds the same list as text: one type per block with id, label_en, label_ne and colour. Keep the holiday id. Shown In The Calendar Legend And Add Entry Choices.", "type": "textarea", "def": "[\n {\n  \"id\": \"holiday\",\n  \"label_en\": \"Public / School Holiday\",\n  \"label_ne\": \"सार्वजनिक / विद्यालय बिदा\",\n  \"colour\": \"#dc2626\"\n },\n {\n  \"id\": \"event\",\n  \"label_en\": \"School Event\",\n  \"label_ne\": \"विद्यालय कार्यक्रम\",\n  \"colour\": \"#16a34a\"\n },\n {\n  \"id\": \"exam\",\n  \"label_en\": \"Examination\",\n  \"label_ne\": \"परीक्षा\",\n  \"colour\": \"#d97706\"\n },\n {\n  \"id\": \"ptm\",\n  \"label_en\": \"Parent–Teacher Meeting\",\n  \"label_ne\": \"अभिभावक–शिक्षक बैठक\",\n  \"colour\": \"#2563eb\"\n },\n {\n  \"id\": \"sports\",\n  \"label_en\": \"Sports\",\n  \"label_ne\": \"खेलकुद\",\n  \"colour\": \"#0891b2\"\n },\n {\n  \"id\": \"cultural\",\n  \"label_en\": \"Cultural Programme\",\n  \"label_ne\": \"सांस्कृतिक कार्यक्रम\",\n  \"colour\": \"#9333ea\"\n },\n {\n  \"id\": \"meeting\",\n  \"label_en\": \"Meeting\",\n  \"label_ne\": \"बैठक\",\n  \"colour\": \"#4f46e5\"\n },\n {\n  \"id\": \"working_day\",\n  \"label_en\": \"Working Day\",\n  \"label_ne\": \"कार्य दिन\",\n  \"colour\": \"#64748b\"\n }\n]", "source": "content", "key": "calendar.entry_types", "page": "calendar"},
 ]},
 {id:"branding",title:"School Details, Logo & Colours",help:"Edit School Name, Address, Phones, Email, Logo, Social Links, Colours And Theme.",preview:"/",keywords:"logo favicon phone email address maps directions location facebook instagram tiktok social colour theme branding banner",fields:[
  {"id": "settings:school_name", "label": "School Name", "help": "Shown in the header and footer. Clear it and save to restore: Apple International School.", "type": "text", "def": "Apple International School", "source": "settings", "key": "school_name"},
  {"id": "content:school.motto", "label": "School Motto", "help": "Shown on its own line under the school name. Clear it and save to restore the default motto: Education For Fruitful Life.", "type": "text", "def": "Education For Fruitful Life", "source": "content", "key": "school.motto", "page": "home"},
  {"id": "settings:address", "label": "School Address", "help": "Shown in the top bar, footer and contact page. Clear it and save to restore the default address.", "type": "text", "def": "Gairigaun, Tinkune, Kathmandu, Nepal", "source": "settings", "key": "address"},
  {"id": "content:school.maps_link", "label": "Google Maps Link", "help": "Paste the Google Maps share link (must start with https://). Clear it and save to restore the school default map link.", "type": "text", "def": "https://maps.app.goo.gl/TpTEo5ecFe7P6YwM6", "source": "content", "key": "school.maps_link", "page": "home"},
  {"id": "settings:phone_primary", "label": "Main Phone Number", "help": "Shown in the footer and contact page. Clear it and save to restore the default number.", "type": "text", "def": "01-4112415", "source": "settings", "key": "phone_primary"},
  {"id": "settings:phone_secondary", "label": "Mobile / WhatsApp Phone Number", "help": "Shown in the top bar, footer and call buttons. Clear it and save to restore the default number.", "type": "text", "def": "+977 9861371371", "source": "settings", "key": "phone_secondary"},
  {"id": "settings:email", "label": "School Email Address", "help": "Shown in the top bar, footer and contact page. Clear it and save to restore the default school email.", "type": "text", "def": "appleschoolkathmandu@gmail.com", "source": "settings", "key": "email"},
  {"id": "settings:logo_url", "label": "School Logo", "help": "Shown In The Header, Footer, Admissions Band And Staff Login. Upload A New Logo Or Paste An Image Link.", "type": "image", "def": "", "source": "settings", "key": "logo_url", "bucket": "branding"},
  {"id": "settings:favicon_url", "label": "Browser Tab Icon (Favicon)", "help": "The Small Icon Shown In The Browser Tab.", "type": "image", "def": "", "source": "settings", "key": "favicon_url", "bucket": "branding"},
  {"id": "settings:footer_text", "label": "Footer Short Text", "help": "Optional Short Text Shown In The Footer Under The School Name And Motto.", "type": "textarea", "def": "A joyful place to learn, grow and discover.", "source": "settings", "key": "footer_text"},
  {"id": "social:Facebook", "label": "Facebook Page Link", "help": "Paste the full Facebook page link (must start with https://). Clear it and save to restore the school Facebook page.", "type": "text", "def": "https://www.facebook.com/ourappleourpride/", "source": "social", "key": "Facebook"},
  {"id": "social:Instagram", "label": "Instagram Page Link", "help": "Paste the full Instagram link (must start with https://). Clear it and save to restore the school Instagram page.", "type": "text", "def": "https://www.instagram.com/appleinternational.school/", "source": "social", "key": "Instagram"},
  {"id": "social:TikTok", "label": "TikTok Page Link", "help": "Paste the full TikTok link (must start with https://). Clear it and save to restore the school TikTok page.", "type": "text", "def": "https://www.tiktok.com/@appleintl.school", "source": "social", "key": "TikTok"},
  {"id": "social:YouTube", "label": "YouTube Page Link", "help": "Paste the full YouTube link (must start with https://), or leave empty to hide YouTube.", "type": "text", "def": "", "source": "social", "key": "YouTube"},
  {"id": "settings:primary_color", "label": "Main Colour", "help": "The Main Website Colour.", "type": "color", "def": "#C00000", "source": "settings", "key": "primary_color"},
  {"id": "settings:secondary_color", "label": "Second Colour", "help": "The Second Website Colour.", "type": "color", "def": "#307030", "source": "settings", "key": "secondary_color"},
  {"id": "settings:accent_color", "label": "Accent Colour", "help": "The Accent Website Colour.", "type": "color", "def": "#E69A00", "source": "settings", "key": "accent_color"},
  {"id": "settings:theme_mode", "label": "Website Theme", "help": "Light, Dark, Or Follow The Visitor Device Setting.", "type": "select", "def": "light", "source": "settings", "key": "theme_mode", "options": ["light", "dark", "system"]},
  {"id": "settings:font_family", "label": "Website Font Style", "help": "The Font Style Used Across The Website.", "type": "select", "def": "modern", "source": "settings", "key": "font_family", "options": ["modern", "elegant", "rounded"]},
  {"id": "settings:button_style", "label": "Button Shape", "help": "The Shape Of Buttons Across The Website.", "type": "select", "def": "rounded", "source": "settings", "key": "button_style", "options": ["rounded", "square", "pill"]},
  {"id": "settings:header_style", "label": "Header Design", "help": "The Design Of The Top Header.", "type": "select", "def": "classic", "source": "settings", "key": "header_style", "options": ["classic", "minimal", "bold"]},
  {"id": "settings:urgent_ticker_enabled", "label": "Show Urgent Announcement Bar", "help": "Turn On To Show An Urgent Message Bar At The Top Of The Website.", "type": "toggle", "def": "false", "source": "settings", "key": "urgent_ticker_enabled"},
  {"id": "settings:urgent_ticker_text", "label": "Urgent Announcement Message", "help": "Shown In The Urgent Announcement Bar When It Is Turned On.", "type": "textarea", "def": "", "source": "settings", "key": "urgent_ticker_text"},
 ]},
 {id:"parent-reviews",title:"Parent Reviews",help:"Starter Reviews Shown On Homepage And Stories Page. Replace With Real Parent Words When Available. New Public Reviews Wait For Approval In Website > Testimonials.",preview:"/testimonials",keywords:"reviews testimonials parents stars share experience approve",fields:[
  {"id":"content:reviews.seed","label":"Starter Reviews (Advanced List)","help":"Leave Empty To Show The Five Starter Reviews. To Edit Or Remove Them, Paste A List Like [{\"person_name\":\"Name\",\"person_role\":\"Parent\",\"rating\":5,\"quote\":\"Review text\"}]. Use [] To Hide Starter Reviews.","type":"textarea","def":"","source":"content","key":"reviews.seed","page":"testimonials"},
 ]},
 {id:"whatsapp",title:"WhatsApp Chat Button",help:"Show A Floating WhatsApp Button So Parents Can Message The School Office Easily.",preview:"/",keywords:"whatsapp chat message phone contact",fields:[
  {"id": "content:whatsapp.enabled", "label": "Show WhatsApp Button", "help": "Turn On To Show The Floating WhatsApp Chat Button On Every Public Page.", "type": "toggle", "def": "true", "source": "content", "key": "whatsapp.enabled", "page": "whatsapp"},
  {"id": "content:whatsapp.number", "label": "WhatsApp Number", "help": "The school WhatsApp number with country code, for example +977 9861371371. Digits, spaces and + only.", "type": "text", "def": "+977 9861371371", "source": "content", "key": "whatsapp.number", "page": "whatsapp"},
 ]},
 {id:"seat-availability",title:"Seat Availability",help:"Update Class-Wise Seats Left For Session 2084. Shown On The Admissions Page And Homepage.",preview:"/admissions#seats",keywords:"seats availability class closed few left session 2084",fields:[
  {"id": "content:seats.availability", "label": "Class-Wise Seats (Advanced List)", "help": "One List In This Exact Format: [{\"class\":\"Playgroup\",\"seats\":8,\"closed\":false},{\"class\":\"One\",\"seats\":3,\"closed\":false},{\"class\":\"Ten\",\"seats\":0,\"closed\":true}]. Classes: Playgroup, Nursery, L.K.G, U.K.G, One To Ten. Leave Empty To Show Only The General Message \u2014 No Seat Numbers Are Shown Until You Add Them.", "type": "textarea", "def": "", "source": "content", "key": "seats.availability", "page": "admissions"},
  {"id": "content:home.nav.seat_availability", "label": "Menu Label: Seat Availability", "help": "Shown In The Admissions Menu And Footer.", "type": "text", "def": "Seat Availability", "source": "content", "key": "home.nav.seat_availability", "page": "home"},
 ]},
 {id:"results",title:"Results & Achievements",help:"Share Exam Results And Achievements On The Homepage Results Section.",preview:"/#results",keywords:"results achievements see exam toppers awards",fields:[
  {"id": "content:results.title", "label": "Results Heading", "help": "Main Heading Of The Homepage Results Section.", "type": "text", "def": "Our Results", "source": "content", "key": "results.title", "page": "home"},
  {"id": "content:results.year", "label": "Results Session / Year", "help": "Optional Session Label Shown With The Results, For Example 2083 B.S. Leave Empty To Hide.", "type": "text", "def": "", "source": "content", "key": "results.year", "page": "home"},
  {"id": "content:results.highlights", "label": "Result Highlights (One Per Line)", "help": "Write One Result Or Achievement Per Line, For Example: 100% SEE Pass Result. The Whole Results Section Stays Hidden Until You Add At Least One Line.", "type": "textarea", "def": "", "source": "content", "key": "results.highlights", "page": "home"},
  {"id": "content:home.nav.results", "label": "Menu Label: Results", "help": "Shown In The News & Events Menu.", "type": "text", "def": "Results", "source": "content", "key": "home.nav.results", "page": "home"},
 ]},
 {id:"hostel-page",title:"Apple Hostel Page",help:"Edit The Dedicated Apple Hostel Page. Seat Numbers Are Edited In School Hours & Apple Hostel.",preview:"/hostel",keywords:"hostel page boarding seats facilities reserve",fields:[
  {"id": "content:hostel.page_title", "label": "Hostel Page Heading", "help": "Main Heading Of The Apple Hostel Page.", "type": "text", "def": "Apple Hostel — A Home Away From Home", "source": "content", "key": "hostel.page_title", "page": "hostel"},
  {"id": "content:hostel.facilities_text", "label": "Hostel Facilities", "help": "Describe Hostel Facilities, One Point Per Line. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "hostel.facilities_text", "page": "hostel"},
  {"id": "content:hostel.routine", "label": "Hostel Daily Routine", "help": "Describe The Hostel Daily Routine, One Point Per Line. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "hostel.routine", "page": "hostel"},
  {"id": "content:hostel.food", "label": "Hostel Food And Nutrition", "help": "Describe Hostel Food And Nutrition. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "hostel.food", "page": "hostel"},
  {"id": "content:hostel.warden", "label": "Hostel Care And Supervision", "help": "Describe Hostel Care, Supervision And The Hostel Team. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "hostel.warden", "page": "hostel"},
  {"id": "content:hostel.apply_cta", "label": "Hostel Apply Button", "help": "Button On The Apple Hostel Page That Opens Admissions.", "type": "text", "def": "Apply For Admission And Hostel", "source": "content", "key": "hostel.apply_cta", "page": "hostel"},
  {"id": "content:hostel.page_link", "label": "Hostel Section Button Text", "help": "Button In The Apple Hostel Section That Opens The Apple Hostel Page.", "type": "text", "def": "Visit Apple Hostel", "source": "content", "key": "hostel.page_link", "page": "hostel"},
 ]},
 {id:"parent-corner",title:"Parent Corner",help:"Edit The Parent Corner Page For Notices, Downloads, Fees And Helpful Links For Parents.",preview:"/parent-corner",keywords:"parent corner guardians notices downloads fees help",fields:[
  {"id": "content:parent.eyebrow", "label": "Parent Corner Eyebrow", "help": "Small Heading At The Top Of The Parent Corner Page.", "type": "text", "def": "For Our Apple Families", "source": "content", "key": "parent.eyebrow", "page": "parent-corner"},
  {"id": "content:parent.title", "label": "Parent Corner Heading", "help": "Main Heading Of The Parent Corner Page.", "type": "text", "def": "Parent Corner", "source": "content", "key": "parent.title", "page": "parent-corner"},
  {"id": "content:parent.intro", "label": "Parent Corner Introduction", "help": "Shown Under The Parent Corner Heading.", "type": "textarea", "def": "Homework, class routine, exam schedule and every useful school link — gathered in one place for parents and guardians.", "source": "content", "key": "parent.intro", "page": "parent-corner"},
  {"id": "content:parent.homework", "label": "Homework Updates", "help": "Homework Information For Parents. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "parent.homework", "page": "parent-corner"},
  {"id": "content:parent.routine", "label": "Class Routine", "help": "Class Routine Information For Parents. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "parent.routine", "page": "parent-corner"},
  {"id": "content:parent.exam", "label": "Exam Schedule", "help": "Exam Schedule Information For Parents. Leave Empty To Show A Coming Soon Message.", "type": "textarea", "def": "", "source": "content", "key": "parent.exam", "page": "parent-corner"},
  {"id": "content:home.nav.parent_corner", "label": "Menu Label: Parent Corner", "help": "Shown In The Resources Menu And Footer.", "type": "text", "def": "Parent Corner", "source": "content", "key": "home.nav.parent_corner", "page": "home"},
 ]},
 {id:"fee-payment",title:"Fee Payment",help:"Explain How Parents Can Pay School Fees. Shown With The Fee Information.",preview:"/fees",keywords:"fee payment pay qr bank esewa khalti instructions",fields:[
  {"id": "content:fees.esewa", "label": "eSewa Payment Details", "help": "eSewa Number And Name For Fee Payment. Leave Empty To Hide eSewa.", "type": "textarea", "def": "", "source": "content", "key": "fees.esewa", "page": "fees"},
  {"id": "content:fees.khalti", "label": "Khalti Payment Details", "help": "Khalti Number And Name For Fee Payment. Leave Empty To Hide Khalti.", "type": "textarea", "def": "", "source": "content", "key": "fees.khalti", "page": "fees"},
  {"id": "content:fees.bank", "label": "Bank Transfer Details", "help": "Bank Name, Account Name And Account Number For Fee Payment. Leave Empty To Hide Bank Transfer.", "type": "textarea", "def": "", "source": "content", "key": "fees.bank", "page": "fees"},
 ]},
 {id:"bus-routes",title:"Bus Routes",help:"List School Bus Routes And Stops For Parents.",preview:"/facilities",keywords:"bus route transport stops pickup drop",fields:[
  {"id": "content:bus.routes", "label": "Bus Routes (One Per Line)", "help": "Write One Route Per Line In This Format: Route Name | Stops | Time. Example: Route 1 | Tinkune, Koteshwor | 8:30 AM. Shown On The Facilities Page. Leave Empty To Hide Bus Routes.", "type": "textarea", "def": "", "source": "content", "key": "bus.routes", "page": "facilities"},
 ]},
 {id:"forms-alerts",title:"New Pages, Forms & Alerts",help:"Edit Track Admission, Book A Visit, Notice Alerts And Their Menu Labels.",preview:"/track-admission",keywords:"track admission visit booking notice alerts subscribe menu",fields:[
  {"id": "content:home.nav.admissions", "label": "Menu Label: Admissions", "help": "Shown In The Main Menu.", "type": "text", "def": "Admissions", "source": "content", "key": "home.nav.admissions", "page": "home"},
  {"id": "content:home.nav.track_admission", "label": "Menu Label: Track Admission", "help": "Shown In The Admissions And Resources Menus And Footer.", "type": "text", "def": "Track Admission", "source": "content", "key": "home.nav.track_admission", "page": "home"},
  {"id": "content:home.nav.book_visit", "label": "Menu Label: Book A Visit", "help": "Shown In The Admissions Menu And Footer.", "type": "text", "def": "Book A Visit", "source": "content", "key": "home.nav.book_visit", "page": "home"},
  {"id": "content:home.footer.admissions_resources", "label": "Footer Admissions Heading", "help": "Heading Of The Admissions And Resources Footer Column.", "type": "text", "def": "Admissions & Resources", "source": "content", "key": "home.footer.admissions_resources", "page": "home"},
  {"id": "content:track.title", "label": "Track Admission Heading", "help": "Main Heading Of The Track Admission Page.", "type": "text", "def": "Track Your Admission", "source": "content", "key": "track.title", "page": "track-admission"},
  {"id": "content:track.intro", "label": "Track Admission Introduction", "help": "Shown Under The Track Admission Heading.", "type": "textarea", "def": "Enter the Tracking ID you received when you submitted the admission form, together with the guardian phone number or email from the application, to see the latest status.", "source": "content", "key": "track.intro", "page": "track-admission"},
 ]},
 {id:"analytics",title:"Website Analytics",help:"Optional Visitor Counting. Leave Provider As none To Keep Analytics Off.",preview:"/",keywords:"analytics google ga4 plausible visitors tracking",fields:[
  {"id": "content:analytics.provider", "label": "Analytics Provider", "help": "Choose ga4 For Google Analytics 4, plausible For Plausible, Or none To Turn Analytics Off.", "type": "select", "def": "none", "source": "content", "key": "analytics.provider", "page": "analytics", "options": ["none", "ga4", "plausible"]},
  {"id": "content:analytics.id", "label": "Analytics ID Or Domain", "help": "For Google Analytics Paste The Measurement ID Like G-XXXXXXXXXX. For Plausible Paste The Website Domain. Leave Empty To Keep Analytics Off.", "type": "text", "def": "", "source": "content", "key": "analytics.id", "page": "analytics"},
 ]},
];

/**
 * Validation for Website Editor saves. Returns a plain-language error
 * message, or null when the value is safe to save. Empty is allowed for
 * most fields: the public site then shows its built-in default (or hides
 * the item), and the editor reloads showing that default — see the help
 * text on motto / social / maps / school-detail fields. Fields where an
 * empty value would show a blank heading or a broken number are rejected.
 */
const NUMBER_RANGES: Record<string, { min: number; max: number }> = {
  "hostel.total": { min: 0, max: 1000 },
  "hostel.settled": { min: 0, max: 1000 },
  "admissions.class_capacity": { min: 1, max: 200 },
};
const EMAIL_KEYS = new Set(["notifications.office_email", "email"]);
const PHONE_KEYS = new Set(["phone_primary", "phone_secondary", "whatsapp.number"]);
const JSON_LIST_KEYS = new Set(["seats.availability", "reviews.seed", "calendar.entry_types"]);

function isHttpsUrl(value: string): boolean {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

export function validateEditorField(field: EditorField, rawValue: string, rawLink?: string): string | null {
  const value = (rawValue ?? "").trim();
  const label = field.label;
  if (field.type === "number" || NUMBER_RANGES[field.key]) {
    const range = NUMBER_RANGES[field.key] ?? { min: 0, max: 100000 };
    if (!value) return `${label} cannot be empty. Type a whole number from ${range.min} to ${range.max}.`;
    if (!/^\d+$/.test(value)) return `${label} must be a whole number (no decimals, letters or minus sign).`;
    const n = Number(value);
    if (n < range.min || n > range.max) return `${label} must be between ${range.min} and ${range.max}.`;
  }
  if (field.type === "color" && value && !/^#[0-9a-fA-F]{6}$/.test(value)) {
    return `${label} must be a colour like #C00000.`;
  }
  if (field.type === "select" && field.options && value && !field.options.includes(value)) {
    return `${label}: please choose one of ${field.options.join(", ")}.`;
  }
  if ((field.source === "section-title" || field.source === "section-description") && !value) {
    return `${label} cannot be empty, or the homepage would show a blank heading. Type the words, or use Discard Changes to keep the current text.`;
  }
  if (EMAIL_KEYS.has(field.key) && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return `${label} does not look like an email address. Check it, or clear it to use the default.`;
  }
  if (PHONE_KEYS.has(field.key) && value) {
    if (!/^\+?[0-9][0-9\s\-()]*$/.test(value) || value.replace(/\D/g, "").length < 7) {
      return `${label} does not look like a phone number. Use digits, spaces and an optional + country code.`;
    }
  }
  if (field.source === "social" && value && !isHttpsUrl(value)) {
    return `${label} must be a full link starting with https:// — copy it from the browser address bar, or clear it to restore the school page.`;
  }
  if (field.key === "school.maps_link" && value && !isHttpsUrl(value)) {
    return `${label} must be a full Google Maps link starting with https:// — or clear it to restore the school default map.`;
  }
  if (field.type === "image" && value && !isHttpsUrl(value) && !value.startsWith("/")) {
    return `${label}: paste a full image link starting with https://, or upload an image instead.`;
  }
  if (field.key === "analytics.provider" && value && !["none", "ga4", "plausible"].includes(value.toLowerCase())) {
    return `${label}: choose none, ga4 or plausible.`;
  }
  if (JSON_LIST_KEYS.has(field.key) && value) {
    let parsed: unknown;
    try { parsed = JSON.parse(value); } catch {
      return `${label} is not in the exact list format shown in its help text, so nothing was saved. Fix the brackets/quotes, or clear it to use the default.`;
    }
    if (!Array.isArray(parsed)) return `${label} must be a list starting with [ and ending with ].`;
    if (field.key === "seats.availability") {
      for (const item of parsed) {
        const row = item as { class?: unknown; seats?: unknown; closed?: unknown };
        if (!row || typeof row !== "object" || typeof row.class !== "string" || !row.class.trim()) {
          return `${label}: every entry needs a class name, like {"class":"One","seats":3,"closed":false}.`;
        }
        if (row.seats !== undefined && row.seats !== null && (!Number.isInteger(row.seats) || (row.seats as number) < 0 || (row.seats as number) > 500)) {
          return `${label}: seats for ${String(row.class)} must be a whole number from 0 to 500.`;
        }
      }
    }
    if (field.key === "reviews.seed") {
      for (const item of parsed) {
        const row = item as { person_name?: unknown; quote?: unknown; rating?: unknown };
        if (!row || typeof row !== "object" || typeof row.person_name !== "string" || !row.person_name.trim() || typeof row.quote !== "string" || !row.quote.trim()) {
          return `${label}: every review needs person_name and quote text.`;
        }
        if (row.rating !== undefined && (typeof row.rating !== "number" || row.rating < 1 || row.rating > 5)) {
          return `${label}: rating for ${String(row.person_name)} must be from 1 to 5.`;
        }
      }
    }
  }
  if (rawLink !== undefined) {
    const link = rawLink.trim();
    if (link && !link.startsWith("/") && !link.startsWith("#") && !isHttpsUrl(link) && !/^(mailto:|tel:)/i.test(link)) {
      return `${label} link destination must start with / (a page on this website), # (a section on the page) or https:// (another website). Clear it to restore the usual destination.`;
    }
    if (/^javascript:/i.test(link)) return `${label} link destination is not allowed.`;
  }
  return null;
}

/** Cross-field checks that need more than one value from the same group. */
export function validateEditorGroup(group: EditorGroup, values: Record<string, string>): { fieldId: string; message: string } | null {
  if (group.id === "hostel-hours") {
    const total = Number(values["content:hostel.total"]);
    const settled = Number(values["content:hostel.settled"]);
    if (Number.isInteger(total) && Number.isInteger(settled) && settled > total) {
      return { fieldId: "content:hostel.settled", message: `Apple Hostel seats already settled (${settled}) cannot be more than total seats (${total}). Nothing was saved — fix the numbers and press Save again.` };
    }
  }
  if (group.id === "analytics") {
    const provider = (values["content:analytics.provider"] ?? "none").trim().toLowerCase();
    const id = (values["content:analytics.id"] ?? "").trim();
    if (provider === "ga4" && id && !/^G-[A-Z0-9]{4,}$/i.test(id)) {
      return { fieldId: "content:analytics.id", message: "Google Analytics ID should look like G-XXXXXXXXXX. Nothing was saved." };
    }
    if (provider !== "none" && !id) {
      return { fieldId: "content:analytics.id", message: "Analytics is turned on but the ID/domain is empty, so it would not count visitors. Add the ID, or set the provider to none." };
    }
  }
  return null;
}
