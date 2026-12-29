"use client";

import { useSiteContent } from "@/lib/site-content";
import {
  CLASS_LABELS,
  displayClassLabel,
  parseSeats,
  wingForClass,
  seatRowFor,
} from "@/lib/seats";

export type ChipOption = {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: "red" | "gold" | "green";
  disabled?: boolean;
};

type ChipPickerProps = {
  legend: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: ChipOption[];
  required?: boolean;
  hint?: string;
  /** Grid layout (class picker) instead of wrapping pills. */
  grid?: boolean;
};

/**
 * Beautiful selectable chips backed by real radio inputs, so keyboard
 * arrow-key navigation, form validation and submitted values behave
 * exactly like the native dropdown they replace.
 */
export function ChipPicker({
  legend,
  name,
  value,
  onChange,
  options,
  required,
  hint,
  grid,
}: ChipPickerProps) {
  return (
    <fieldset className="chip-picker">
      <legend>{legend}</legend>
      <div className={`chip-picker-options${grid ? " chip-picker-grid" : ""}`}>
        {options.map((option, index) => {
          const selected = value === option.value;
          return (
            <label
              key={option.value || `empty-${index}`}
              className={`chip-option${selected ? " chip-option-selected" : ""}${option.disabled ? " chip-option-disabled" : ""}`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                disabled={option.disabled}
                required={required && index === options.findIndex((o) => !o.disabled)}
                onChange={() => onChange(option.value)}
              />
              <span className="chip-option-label">{option.label}</span>
              {option.sublabel ? <span className="chip-option-sublabel">{option.sublabel}</span> : null}
              {option.badge ? (
                <span className={`chip-option-badge chip-badge-${option.badgeTone ?? "green"}`}>
                  {option.badge}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
      {hint ? <small className="chip-picker-hint">{hint}</small> : null}
    </fieldset>
  );
}

type ClassPickerProps = {
  legend: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  /**
   * Options to show. Defaults to the class labels as both value and label
   * (Book Visit / Reviews). Admissions passes grade IDs as values so the
   * submitted grade_id is unchanged.
   */
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  /** Show seat badges and disable closed classes when seat data is filled in. */
  showSeatStatus?: boolean;
  /** Extra chip at the end, e.g. "Not Sure Yet" or a clear choice. */
  extraOption?: ChipOption;
};

/** Class selector: Playgroup … Class Ten as selectable chips with seat badges. */
export function ClassPicker({
  legend,
  name,
  value,
  onChange,
  options,
  required,
  hint,
  showSeatStatus = true,
  extraOption,
}: ClassPickerProps) {
  const { text: txt } = useSiteContent();
  const seatRows = showSeatStatus ? parseSeats(txt("seats.availability", "")) : [];
  const base = options ?? CLASS_LABELS.map((label) => ({ value: label, label }));

  const chipOptions: ChipOption[] = base.map((option) => {
    const row = seatRowFor(seatRows, option.label);
    const sublabel = wingForClass(option.label) ?? undefined;
    if (!row) return { value: option.value, label: displayClassLabel(option.label), sublabel };
    const closed = row.closed || row.seats === 0;
    if (closed) {
      return {
        value: option.value,
        label: displayClassLabel(option.label),
        sublabel,
        badge: "Closed",
        badgeTone: "red" as const,
        disabled: true,
      };
    }
    if (row.seats !== null) {
      return {
        value: option.value,
        label: displayClassLabel(option.label),
        sublabel,
        badge: `${row.seats} ${row.seats === 1 ? "Seat" : "Seats"} Left`,
        badgeTone: row.seats <= 5 ? ("gold" as const) : ("green" as const),
      };
    }
    return {
      value: option.value,
      label: displayClassLabel(option.label),
      badge: "Few Seats",
      badgeTone: "gold" as const,
    };
  });
  if (extraOption) chipOptions.push(extraOption);

  return (
    <ChipPicker
      legend={legend}
      name={name}
      value={value}
      onChange={onChange}
      options={chipOptions}
      required={required}
      hint={hint}
      grid
    />
  );
}
