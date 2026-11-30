"use client";

import { LuPlus, LuTimer, LuTrash2 } from "react-icons/lu";
import type { RecipeStepDTO } from "@/lib/api/types";
import { plural } from "@/lib/recipe";

export interface StepRow extends RecipeStepDTO {
  key: string;
}

export const newStepRow = (): StepRow => ({
  key: crypto.randomUUID(),
  instruction: "",
});

interface MethodCardProps {
  steps: StepRow[];
  onChange: (steps: StepRow[]) => void;
  error?: string;
}

/** Numbered steps; a timer is opt-in per step ("Add a timer", default 10 minutes). */
export default function MethodCard({
  steps,
  onChange,
  error,
}: MethodCardProps) {
  const update = (key: string, patch: Partial<StepRow>) =>
    onChange(
      steps.map((step) => (step.key === key ? { ...step, ...patch } : step)),
    );
  const written = steps.filter((s) => s.instruction.trim()).length;

  return (
    <section
      className="card flex flex-col gap-5 p-7 max-sm:gap-4 max-sm:rounded-2xl max-sm:p-5"
      aria-labelledby="s-steps"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="s-steps" className="text-[26px]">
          Method
        </h2>
        <span className="text-sm text-muted-foreground">
          {plural(written, "step")}
        </span>
      </div>
      {error && (
        <p id="steps-error" className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <ol className="flex flex-col gap-[18px]">
        {steps.map((step, i) => (
          <li
            key={step.key}
            className="flex items-start gap-3.5 max-sm:gap-2.5"
          >
            <span
              aria-hidden="true"
              className="mt-2 flex size-8 flex-none items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background max-sm:size-7 max-sm:text-[13px]"
            >
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <textarea
                className="tableField resize-y field-sizing-content min-h-[84px]"
                rows={3}
                aria-label={`Step ${i + 1}`}
                placeholder="Describe this step"
                value={step.instruction}
                onChange={(e) =>
                  update(step.key, { instruction: e.target.value })
                }
              />
              <div className="flex flex-wrap items-center gap-2.5">
                {step.timerMinutes === undefined ? (
                  <button
                    type="button"
                    className="inline-flex min-h-9 items-center gap-1 rounded-full border border-dashed border-border px-3 text-sm font-medium text-soft hover:border-primary hover:text-foreground"
                    onClick={() => update(step.key, { timerMinutes: 10 })}
                  >
                    <LuTimer aria-hidden="true" className="size-3.5" /> Add a
                    timer
                  </button>
                ) : (
                  <>
                    <span className="unitField h-11 w-[150px]">
                      <LuTimer
                        aria-hidden="true"
                        className="size-4 flex-none text-muted-foreground"
                      />
                      <input
                        type="number"
                        min={1}
                        aria-label={`Timer for step ${i + 1}, in minutes`}
                        value={step.timerMinutes || ""}
                        onChange={(e) =>
                          update(step.key, {
                            timerMinutes: e.target.value
                              ? Number(e.target.value)
                              : 0,
                          })
                        }
                      />
                      <span className="text-[15px] text-muted-foreground">
                        min
                      </span>
                    </span>
                    <button
                      type="button"
                      className="linkButton"
                      onClick={() =>
                        update(step.key, { timerMinutes: undefined })
                      }
                    >
                      Remove timer
                    </button>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              className="removeButton max-sm:w-10"
              aria-label={`Remove step ${i + 1}`}
              onClick={() => onChange(steps.filter((s) => s.key !== step.key))}
            >
              <LuTrash2 aria-hidden="true" className="size-[18px]" />
            </button>
          </li>
        ))}
      </ol>
      <div>
        <button
          type="button"
          className="ghostButton"
          onClick={() => onChange([...steps, newStepRow()])}
        >
          <LuPlus aria-hidden="true" className="size-4" /> Add step
        </button>
      </div>
    </section>
  );
}
