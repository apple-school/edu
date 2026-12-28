"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { PHOTO_PRESETS, formatBytes, presetLabel, processPhoto, type PhotoCategoryId, type ProcessedPhoto } from "@/lib/photoPresets";

/**
 * Category-first photo upload.
 * 1) Choose a category (fixes the default size)  2) Choose the photo
 * 3) Preview + before/after size  4) Upload (auto-resized).
 * The upload button stays disabled until a category is chosen, so
 * photos cannot land in the wrong place or size.
 */
export default function PhotoUploadField({
  categories, defaultCategory, accept = "image/*", busy = false, requireCategoryChoice = true,
  onUpload,
}: {
  categories: PhotoCategoryId[];
  defaultCategory?: PhotoCategoryId;
  accept?: string;
  busy?: boolean;
  /** When false, the single category is pre-chosen (context already fixes it). */
  requireCategoryChoice?: boolean;
  onUpload: (processed: ProcessedPhoto, category: PhotoCategoryId) => void | Promise<void>;
}) {
  const [category, setCategory] = useState<PhotoCategoryId | "">(
    requireCategoryChoice ? "" : (defaultCategory ?? categories[0] ?? ""),
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [focal, setFocal] = useState<"centre" | "top">("centre");
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState("");
  const [resultIsError, setResultIsError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const preset = category ? PHOTO_PRESETS[category] : null;
  const isImage = !!file && file.type.startsWith("image/");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function chooseFile(f: File | null) {
    setFile(f); setResult(""); setResultIsError(false);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : "");
  }

  async function upload() {
    if (!file || !category || !preset) return;
    setWorking(true); setResult(""); setResultIsError(false);
    try {
      if (file.size > 20 * 1024 * 1024) {
        throw new Error(`This File Is ${formatBytes(file.size)} — Too Large To Upload (Maximum 20 MB). Please Choose A Smaller Photo Or PDF.`);
      }
      const processed = await processPhoto(file, preset, focal);
      await onUpload(processed, category);
      setResult(processed.passthrough
        ? `Uploaded As-Is (${formatBytes(processed.outputBytes)}).`
        : `Uploaded: ${formatBytes(processed.originalBytes)} → ${formatBytes(processed.outputBytes)} · ${processed.width}×${processed.height}px`);
      chooseFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setResultIsError(true);
      setResult(err instanceof Error && err.message
        ? err.message
        : "Could Not Upload This Photo. Please Try A JPG, PNG Or WebP Image.");
    } finally { setWorking(false); }
  }

  return (
    <div className="photo-upload">
      <label className="photo-upload-category">
        <span>{requireCategoryChoice ? "1. Choose Photo Category First" : "1. Photo Category (Fixed For This Place)"}</span>
        <select value={category} onChange={(e) => setCategory(e.target.value as PhotoCategoryId)} aria-label="Photo Category">
          <option value="">— Choose Category —</option>
          {categories.map((id) => (
            <option key={id} value={id}>{`${PHOTO_PRESETS[id].label} · ${presetLabel(PHOTO_PRESETS[id])}`}</option>
          ))}
        </select>
      </label>
      {preset
        ? <p className="photo-upload-guide">{`Best Size: `}<b>{`${presetLabel(preset)}px`}</b>{` For ${preset.guidance}. Larger Photos Are Resized Automatically — You Can Upload Any Size.`}</p>
        : <p className="photo-upload-guide">Choose A Category Above So Your Photo Is Saved In The Right Place At The Right Size.</p>}
      <label className={`photo-upload-drop${!category ? " is-disabled" : ""}`}>
        <ImagePlus size={18} aria-hidden="true" />
        <span>{file ? file.name : "2. Choose Photo"}</span>
        <input ref={inputRef} type="file" accept={accept} disabled={!category || busy || working}
          aria-label="Choose Photo File"
          onChange={(e) => chooseFile(e.target.files?.[0] ?? null)} />
      </label>
      {preview && preset && (
        <div className="photo-upload-preview" style={{ aspectRatio: `${preset.width} / ${preset.height}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file */}
          <img src={preview} alt="Preview Of Your Chosen Photo At The Display Size" style={{ objectPosition: focal === "top" ? "50% 0%" : "50% 50%" }} />
          <span>{`${presetLabel(preset)} Display Size`}</span>
        </div>
      )}
      {file && (
        <p className="photo-upload-meta">
          {`${file.name} · ${formatBytes(file.size)}${file.type === "image/gif" || file.type === "image/svg+xml" ? " · Uploaded As-Is (Not Resized)" : isImage && preset?.crop ? " · Cropped To Fit The Display Shape" : ""}`}
        </p>
      )}
      {isImage && preset?.crop && (
        <div className="photo-upload-focal" role="group" aria-label="Crop Position">
          <span>Keep In Frame:</span>
          <button type="button" className={focal === "centre" ? "active" : ""} onClick={() => setFocal("centre")}>Centre</button>
          <button type="button" className={focal === "top" ? "active" : ""} onClick={() => setFocal("top")}>Top (Faces)</button>
        </div>
      )}
      <button type="button" className="primary-btn photo-upload-btn" disabled={!category || !file || busy || working} onClick={() => void upload()}>
        <Upload size={15} aria-hidden="true" /> {working ? "Resizing & Uploading…" : "3. Upload Photo"}
      </button>
      {result && <p className={`photo-upload-result ${resultIsError ? "is-error" : "is-ok"}`} role={resultIsError ? "alert" : "status"}>{result}</p>}
    </div>
  );
}
