/**
 * Photo size system.
 * Every dashboard photo upload picks a category first; the category
 * fixes the target size/aspect, and larger photos are resized in the
 * browser before upload so the site always displays the system
 * default size. Public CSS uses the same aspect ratios, so even old
 * oversized uploads display uniformly.
 */
export type PhotoCategoryId =
  | "hero" | "gallery-events" | "gallery-classroom" | "gallery-sports"
  | "gallery-hostel" | "gallery-campus" | "staff" | "notices"
  | "facilities" | "logo" | "favicon" | "testimonial" | "page-builder" | "campus-banner";

export type PhotoPreset = {
  id: PhotoCategoryId; label: string; width: number; height: number;
  /** Fixed-aspect centre/top crop to width:height. False = fit inside box, keep aspect. */
  crop: boolean; quality: number; folder: string; guidance: string;
};

export const PHOTO_PRESETS: Record<PhotoCategoryId, PhotoPreset> = {
  hero: { id: "hero", label: "Hero Banner", width: 1920, height: 1080, crop: true, quality: 0.82, folder: "hero", guidance: "Homepage Top Banner" },
  "campus-banner": { id: "campus-banner", label: "Campus Banner", width: 1920, height: 800, crop: true, quality: 0.82, folder: "campus-banner", guidance: "Homepage Campus Section" },
  "gallery-events": { id: "gallery-events", label: "Gallery — Events & Celebrations", width: 1600, height: 1200, crop: true, quality: 0.82, folder: "gallery-events", guidance: "Gallery Album Photo" },
  "gallery-classroom": { id: "gallery-classroom", label: "Gallery — Classroom & Learning", width: 1600, height: 1200, crop: true, quality: 0.82, folder: "gallery-classroom", guidance: "Gallery Album Photo" },
  "gallery-sports": { id: "gallery-sports", label: "Gallery — Sports & ECA", width: 1600, height: 1200, crop: true, quality: 0.82, folder: "gallery-sports", guidance: "Gallery Album Photo" },
  "gallery-hostel": { id: "gallery-hostel", label: "Gallery — Apple Hostel", width: 1600, height: 1200, crop: true, quality: 0.82, folder: "gallery-hostel", guidance: "Gallery Album Photo" },
  "gallery-campus": { id: "gallery-campus", label: "Gallery — Campus & Facilities", width: 1600, height: 1200, crop: true, quality: 0.82, folder: "gallery-campus", guidance: "Gallery Album Photo" },
  staff: { id: "staff", label: "Staff Portrait", width: 800, height: 800, crop: true, quality: 0.85, folder: "staff", guidance: "Faculty Directory Photo" },
  notices: { id: "notices", label: "Notice / Event Image", width: 1200, height: 800, crop: true, quality: 0.82, folder: "notices", guidance: "Notice Attachment Image (PDFs Are Kept As-Is)" },
  facilities: { id: "facilities", label: "Facility Photo", width: 1600, height: 1000, crop: true, quality: 0.82, folder: "facilities", guidance: "Facilities Page Card" },
  logo: { id: "logo", label: "Logo / Branding", width: 512, height: 512, crop: false, quality: 0.9, folder: "logo", guidance: "Header, Footer And Login Logo" },
  favicon: { id: "favicon", label: "Browser Tab Icon", width: 256, height: 256, crop: false, quality: 0.9, folder: "favicon", guidance: "Browser Tab Icon" },
  testimonial: { id: "testimonial", label: "Testimonial Portrait", width: 400, height: 400, crop: true, quality: 0.85, folder: "testimonials", guidance: "Parent & Student Stories" },
  "page-builder": { id: "page-builder", label: "Page Builder Image", width: 1600, height: 1000, crop: false, quality: 0.82, folder: "page-builder", guidance: "Custom Page Section Image" },
};

export const GALLERY_CATEGORIES: { id: PhotoCategoryId; label: string; albumCategory: string }[] = [
  { id: "gallery-events", label: "Events & Celebrations", albumCategory: "Events & Celebrations" },
  { id: "gallery-classroom", label: "Classroom & Learning", albumCategory: "Classroom & Learning" },
  { id: "gallery-sports", label: "Sports & ECA", albumCategory: "Sports & ECA" },
  { id: "gallery-hostel", label: "Apple Hostel", albumCategory: "Apple Hostel" },
  { id: "gallery-campus", label: "Campus & Facilities", albumCategory: "Campus & Facilities" },
];

export function presetLabel(p: PhotoPreset) { return `${p.width}×${p.height}`; }
export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
export function sanitiseFileName(name: string) {
  const base = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "photo";
  return base;
}

export type ProcessedPhoto = {
  file: File; width: number; height: number;
  originalBytes: number; outputBytes: number; resized: boolean; passthrough: boolean;
};

/**
 * Resize/compress an image to the category preset.
 * - Never upscales a smaller photo.
 * - Fixed-aspect presets centre/top-crop (focal) then scale down.
 * - EXIF orientation honoured via createImageBitmap where available.
 * - WebP output with JPEG fallback; transparency kept for logo/favicon (PNG if WebP fails).
 * - Non-images (PDF/video) pass through unchanged.
 */
export async function processPhoto(file: File, preset: PhotoPreset, focal: "centre" | "top" = "centre"): Promise<ProcessedPhoto> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    return { file, width: 0, height: 0, originalBytes: file.size, outputBytes: file.size, resized: false, passthrough: true };
  }
  let bitmap: ImageBitmap | null = null;
  let img: HTMLImageElement | null = null;
  let srcW = 0, srcH = 0;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
    srcW = bitmap.width; srcH = bitmap.height;
  } catch {
    const url = URL.createObjectURL(file);
    try {
      img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image(); el.onload = () => resolve(el); el.onerror = reject; el.src = url;
      });
      srcW = img.naturalWidth; srcH = img.naturalHeight;
    } finally { /* revoke after draw below */ setTimeout(() => URL.revokeObjectURL(url), 4000); }
  }
  if (!srcW || !srcH) return { file, width: 0, height: 0, originalBytes: file.size, outputBytes: file.size, resized: false, passthrough: true };

  // Source crop rectangle
  let sx = 0, sy = 0, sw = srcW, sh = srcH;
  if (preset.crop) {
    const target = preset.width / preset.height;
    if (srcW / srcH > target) { sw = Math.round(srcH * target); sx = Math.round((srcW - sw) / 2); }
    else { sh = Math.round(srcW / target); sy = focal === "top" ? 0 : Math.round((srcH - sh) / 2); }
  }
  const scale = Math.min(1, preset.width / sw, preset.height / sh);
  const outW = Math.max(1, Math.round(sw * scale));
  const outH = Math.max(1, Math.round(sh * scale));
  const alreadyFits = scale === 1 && sw === srcW && sh === srcH && file.size <= 900 * 1024;
  if (alreadyFits && (file.type === "image/webp" || file.type === "image/jpeg" || file.type === "image/png")) {
    bitmap?.close();
    return { file, width: srcW, height: srcH, originalBytes: file.size, outputBytes: file.size, resized: false, passthrough: false };
  }
  const canvas = document.createElement("canvas");
  canvas.width = outW; canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) { bitmap?.close(); return { file, width: srcW, height: srcH, originalBytes: file.size, outputBytes: file.size, resized: false, passthrough: true }; }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  const keepAlpha = preset.id === "logo" || preset.id === "favicon" || file.type === "image/png";
  if (!keepAlpha) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, outW, outH); }
  ctx.drawImage((bitmap ?? img) as CanvasImageSource, sx, sy, sw, sh, 0, 0, outW, outH);
  bitmap?.close();
  const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, preset.quality));
  let blob = await toBlob("image/webp");
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") { blob = await toBlob(keepAlpha ? "image/png" : "image/jpeg"); ext = keepAlpha ? "png" : "jpg"; }
  if (!blob) return { file, width: srcW, height: srcH, originalBytes: file.size, outputBytes: file.size, resized: false, passthrough: true };
  const out = new File([blob], `${sanitiseFileName(file.name)}-${outW}x${outH}.${ext}`, { type: blob.type });
  return { file: out, width: outW, height: outH, originalBytes: file.size, outputBytes: out.size, resized: outW !== srcW || outH !== srcH || out.size !== file.size, passthrough: false };
}
