export const brand = {
  name: "Apple International School",
  motto: "Education For Fruitful Life",
  location: "Gairigaun, Tinkune, Kathmandu, Nepal",
  mapsUrl: "https://maps.app.goo.gl/TpTEo5ecFe7P6YwM6",
  phones: ["01-4112415", "+977 9861371371"],
  email: "appleschoolkathmandu@gmail.com",
  socials: {
    facebook: "https://www.facebook.com/ourappleourpride/",
    instagram: "https://www.instagram.com/appleinternational.school/",
    tiktok: "https://www.tiktok.com/@appleintl.school",
  },
  colors: {
    apple: "#C00000",
    leaf: "#307030",
    burgundy: "#600000",
    ink: "#171717",
    ivory: "#F7F4EF"
  }
} as const;

/** CMS maps link wins when it is a valid https URL; otherwise the school default. */
export function mapsHref(cmsValue?: string | null): string {
  const value = String(cmsValue ?? "").trim();
  return /^https:\/\//i.test(value) ? value : brand.mapsUrl;
}

export const wings = [
  { id: "montessori", name: "Apple Montessori School", grades: ["PlayGroup", "Nursery", "LKG", "UKG", "Apple 1"], tone: "nurturing" },
  { id: "international", name: "Apple International School", grades: Array.from({ length: 9 }, (_, i) => `Apple ${i + 2}`), tone: "academic" }
] as const;
