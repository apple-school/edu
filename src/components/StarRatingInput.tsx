"use client";

import { useId, useState } from "react";

const VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const;

function descriptor(value: number) {
  if (value <= 0) return "No Rating Selected";
  if (value <= 1) return "Poor";
  if (value <= 2) return "Fair";
  if (value <= 3) return "Good";
  if (value <= 4) return "Very Good";
  if (value < 5) return "Great";
  return "Excellent";
}

export function ratingLabel(value: number) {
  if (value <= 0) return descriptor(value);
  return `${value} ${value === 1 ? "Star" : "Stars"} — ${descriptor(value)}`;
}

type StarRatingInputProps = {
  value: number | null | undefined;
  onChange: (value: number) => void;
  label?: string;
  name?: string;
  allowClear?: boolean;
  required?: boolean;
};

/**
 * Interactive half-star rating.
 *
 * Each half of every star is a native radio input, so tapping/clicking,
 * Tab focus and Left/Right/Up/Down arrow-key selection all work without
 * custom keyboard handling. Hover/focus only previews the fill; the
 * checked radio remains the submitted value.
 */
export default function StarRatingInput({
  value,
  onChange,
  label = "Your Rating",
  name,
  allowClear = false,
  required = false,
}: StarRatingInputProps) {
  const generatedName = useId().replace(/:/g, "");
  const groupName = name ?? `star-rating-${generatedName}`;
  const selected = Math.min(5, Math.max(0, Number(value) || 0));
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? selected;

  return (
    <fieldset
      className="star-rating-input"
      onMouseLeave={() => setPreview(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null);
      }}
    >
      <legend>{label}</legend>
      <div className="star-rating-input-row">
        <div className="star-rating-input-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <span className="star-rating-input-star" key={star}>
              {[star - 0.5, star].map((option, halfIndex) => {
                const filled = shown >= option;
                return (
                  <label
                    className={`star-rating-input-half${halfIndex === 1 ? " is-right" : ""}${filled ? " is-filled" : ""}`}
                    key={option}
                    title={ratingLabel(option)}
                    onMouseEnter={() => setPreview(option)}
                  >
                    <input
                      type="radio"
                      name={groupName}
                      value={option}
                      checked={selected === option}
                      required={required}
                      aria-label={ratingLabel(option)}
                      onChange={() => onChange(option)}
                      onFocus={() => setPreview(option)}
                    />
                    <span className="star-rating-input-glyph" aria-hidden="true">★</span>
                  </label>
                );
              })}
            </span>
          ))}
        </div>
        <output className="star-rating-input-value" aria-live="polite">
          {ratingLabel(shown)}
        </output>
        {allowClear && selected > 0 ? (
          <button
            type="button"
            className="star-rating-input-clear"
            onClick={() => {
              setPreview(null);
              onChange(0);
            }}
          >
            Clear
          </button>
        ) : null}
      </div>
      <small className="star-rating-input-hint">Tap a star, or use the arrow keys. Half stars are allowed.</small>
    </fieldset>
  );
}

export { VALUES as STAR_RATING_VALUES };
