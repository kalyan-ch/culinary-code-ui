"use client";

import { useMemo, useState } from "react";
import { LuCircleAlert, LuClipboard, LuPlus, LuTrash2 } from "react-icons/lu";
import Combobox from "../Combobox";
import type { IngredientDTO, IngredientOption } from "@/lib/api/types";
import { UNITS, parseIngredientLine } from "@/lib/ingredientText";
import { plural } from "@/lib/recipe";

/** A row as typed. `qty` stays text so "½" and "1 1/2" can be typed; it's parsed on save. */
export interface IngredientRow extends IngredientDTO {
  key: string;
  qty: string;
}

export const newIngredientRow = (
  patch: Partial<IngredientRow> = {},
): IngredientRow => ({
  key: crypto.randomUUID(),
  name: "",
  qty: "",
  unit: "",
  notes: "",
  ...patch,
});

interface IngredientsCardProps {
  rows: IngredientRow[];
  onChange: (rows: IngredientRow[]) => void;
  /** The catalogue offered by the name picker; free text still works when it's empty. */
  options: IngredientOption[];
  error?: string;
}

const COLUMNS = "grid-cols-[84px_116px_minmax(0,2fr)_minmax(0,1.4fr)_44px]";

export default function IngredientsCard({
  rows,
  onChange,
  options,
  error,
}: IngredientsCardProps) {
  const [focusKey, setFocusKey] = useState<string>();
  const [paste, setPaste] = useState<string>();
  const optionNames = useMemo(() => options.map((o) => o.name), [options]);
  const defaultUnits = useMemo(
    () => new Map(options.map((o) => [o.name, o.defaultUnit])),
    [options],
  );
  const named = rows.filter((r) => r.name.trim()).length;

  const update = (key: string, patch: Partial<IngredientRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const add = () => {
    const row = newIngredientRow();
    onChange([...rows, row]);
    setFocusKey(row.key);
  };

  /** Picking a catalogue ingredient also fills the unit it's normally measured in, unless one is set. */
  const pick = (row: IngredientRow, name: string) => {
    const unit = defaultUnits.get(name);
    update(row.key, unit && !row.unit ? { name, unit } : { name });
  };

  const addPasted = () => {
    const parsed = (paste ?? "")
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => newIngredientRow(parseIngredientLine(line)));
    onChange([...rows.filter((r) => r.name.trim() || r.qty.trim()), ...parsed]);
    setPaste(undefined);
  };

  // Enter adds the next ingredient instead of submitting a half-written recipe. Buttons keep
  // their own Enter, and the name picker has already handled Enter when choosing a suggestion.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" || event.defaultPrevented) return;
    if (
      event.target instanceof HTMLButtonElement ||
      event.target instanceof HTMLTextAreaElement
    )
      return;
    event.preventDefault();
    add();
  };

  return (
    <section
      className="card flex flex-col gap-5 p-7 max-sm:gap-4 max-sm:rounded-2xl max-sm:p-5"
      aria-labelledby="s-ing"
      onKeyDown={onKeyDown}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="s-ing" className="text-[26px]">
          Ingredients
        </h2>
        <span className="text-sm text-muted-foreground">
          {plural(named, "ingredient")}
        </span>
      </div>
      {error && (
        <p
          id="ingredients-error"
          className="text-sm text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
      <div
        className={`grid ${COLUMNS} gap-2.5 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase max-sm:hidden`}
        aria-hidden="true"
      >
        <span>Amount</span>
        <span>Unit</span>
        <span>Ingredient</span>
        <span>Note</span>
        <span />
      </div>
      <div className="flex flex-col gap-2.5">
        {rows.map((row, i) => {
          const label = row.name.trim() || `ingredient ${i + 1}`;
          return (
            <div
              key={row.key}
              className={`grid ${COLUMNS} items-center gap-x-2.5 gap-y-2 [grid-template-areas:'qty_unit_name_note_rm'_'warn_warn_warn_warn_warn'] max-sm:grid-cols-[72px_100px_minmax(0,1fr)_44px] max-sm:border-b max-sm:border-line max-sm:pb-3.5 max-sm:[grid-template-areas:'name_name_name_rm'_'qty_unit_note_note'_'warn_warn_warn_warn']`}
            >
              <input
                className="tableField [grid-area:qty]"
                inputMode="decimal"
                placeholder="Qty"
                aria-label={`Amount for ${label}`}
                value={row.qty}
                onChange={(e) => update(row.key, { qty: e.target.value })}
              />
              <select
                className="tableField pr-2 [grid-area:unit]"
                aria-label={`Unit for ${label}`}
                value={row.unit ?? ""}
                onChange={(e) => update(row.key, { unit: e.target.value })}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit || "—"}
                  </option>
                ))}
              </select>
              <div className="min-w-0 [grid-area:name]">
                {/* No id from row.key: it's a fresh UUID on server and client, which breaks hydration. */}
                <Combobox
                  placeholder="Ingredient, e.g. olive oil"
                  ariaLabel={`Ingredient ${i + 1}`}
                  options={optionNames}
                  value={row.name}
                  autoFocus={row.key === focusKey}
                  onChange={(name) => update(row.key, { name })}
                  onSelect={(name) => pick(row, name)}
                />
              </div>
              <input
                className="tableField [grid-area:note]"
                placeholder="Note, e.g. finely chopped"
                aria-label={`Note for ${label}`}
                value={row.notes ?? ""}
                onChange={(e) => update(row.key, { notes: e.target.value })}
              />
              <button
                type="button"
                className="removeButton [grid-area:rm]"
                aria-label={`Remove ${label}`}
                onClick={() => onChange(rows.filter((r) => r.key !== row.key))}
              >
                <LuTrash2 aria-hidden="true" className="size-[18px]" />
              </button>
              {(row.rawText || (row.name.trim() && !row.qty.trim())) && (
                <div className="-mt-0.5 mb-1 flex flex-col gap-1 text-[13px] [grid-area:warn]">
                  {row.name.trim() && !row.qty.trim() && (
                    <p className="flex items-center gap-1.5 text-warn">
                      <LuCircleAlert aria-hidden="true" className="size-3.5" />{" "}
                      Add an amount so it counts towards nutrition.
                    </p>
                  )}
                  {/* An imported row keeps its source line, so the parse can be checked against it. */}
                  {row.rawText && (
                    <p
                      className="truncate text-muted-foreground"
                      title={row.rawText}
                    >
                      Original: {row.rawText}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {paste !== undefined && (
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-background p-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">
              Paste your list, one ingredient per line
            </span>
            <textarea
              className="tableField"
              rows={5}
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              placeholder={
                "2 tbsp olive oil\n1 onion, finely chopped\n400 g chopped tomatoes"
              }
              autoFocus
            />
          </label>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              className="primaryButton min-h-11"
              onClick={addPasted}
            >
              Add these
            </button>
            <button
              type="button"
              className="ghostButton"
              onClick={() => setPaste(undefined)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className="ghostButton" onClick={add}>
          <LuPlus aria-hidden="true" className="size-4" /> Add ingredient
        </button>
        {paste === undefined && (
          <button
            type="button"
            className="ghostButton"
            onClick={() => setPaste("")}
          >
            <LuClipboard aria-hidden="true" className="size-4" /> Paste a list
          </button>
        )}
      </div>
    </section>
  );
}
