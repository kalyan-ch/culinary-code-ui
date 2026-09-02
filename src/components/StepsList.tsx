"use client";

import { useId } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import type { RecipeStepDTO } from "@/lib/api/types";

export interface StepRow extends RecipeStepDTO {
  key: string;
}

interface StepsListProps {
  steps: StepRow[];
  onChange: (steps: StepRow[]) => void;
}

export function newStepRow(): StepRow {
  return { key: crypto.randomUUID(), instruction: "", timerMinutes: undefined };
}

export default function StepsList({ steps, onChange }: StepsListProps) {
  // Pairs each label with its input. Built from useId and the row's position rather than
  // step.key, which is a fresh crypto.randomUUID() on the server and again on the client
  // and so cannot agree across hydration.
  const baseId = useId();

  const addStep = () => {
    onChange([...steps, newStepRow()]);
  };

  const updateStep = (key: string, patch: Partial<StepRow>) => {
    onChange(steps.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const deleteStep = (key: string) => {
    onChange(steps.filter((row) => row.key !== key));
  };

  return (
    <div>
      <h2 className="font-heading text-xl mb-4">Steps</h2>

      {steps.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No steps yet. Add the first one to get cooking.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li
              key={step.key}
              className="rounded-xl border border-border bg-surface-muted/50 p-3 sm:p-4"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-medium text-primary"
                >
                  {index + 1}
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <textarea
                    rows={2}
                    placeholder={`Describe step ${index + 1}`}
                    aria-label={`Step ${index + 1} instruction`}
                    className="createFormFields mb-0 min-h-[76px] resize-y"
                    value={step.instruction}
                    onChange={(e) => updateStep(step.key, { instruction: e.target.value })}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={`${baseId}-step-timer-${index}`}
                      className="text-sm text-muted-foreground"
                    >
                      Timer
                    </label>
                    <input
                      id={`${baseId}-step-timer-${index}`}
                      type="number"
                      min={0}
                      placeholder="0"
                      className="createFormNumberFields mb-0 w-20 py-1.5 text-sm"
                      value={step.timerMinutes ?? ""}
                      onChange={(e) =>
                        updateStep(step.key, {
                          timerMinutes:
                            e.target.value === "" ? undefined : parseInt(e.target.value, 10),
                        })
                      }
                    />
                    <span className="text-sm text-muted-foreground">min (optional)</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="dangerButton shrink-0"
                  aria-label={`Remove step ${index + 1}`}
                  onClick={() => deleteStep(step.key)}
                >
                  <FaTrash aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <button
        type="button"
        className="secondaryButton mt-3"
        aria-label="Add step"
        onClick={addStep}
      >
        <FaPlus aria-hidden="true" />
        Add step
      </button>
    </div>
  );
}
