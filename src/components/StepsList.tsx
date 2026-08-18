"use client";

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
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="font-heading text-xl">Steps</h2>
        <button
          type="button"
          className="secondaryButton"
          aria-label="Add step"
          onClick={addStep}
        >
          <FaPlus aria-hidden="true" />
          Add
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {steps.map((step, index) => (
          <div key={step.key} className="flex items-start gap-3">
            <span className="mt-2.5 w-6 shrink-0 text-center text-muted-foreground">
              {index + 1}
            </span>
            <textarea
              placeholder={`Describe step ${index + 1}`}
              aria-label={`Step ${index + 1} instruction`}
              className="createFormFields mb-0 flex-1"
              value={step.instruction}
              onChange={(e) => updateStep(step.key, { instruction: e.target.value })}
            />
            <input
              type="number"
              min={0}
              placeholder="min"
              aria-label={`Step ${index + 1} timer in minutes`}
              className="createFormNumberFields mb-0 w-20 shrink-0"
              value={step.timerMinutes ?? ""}
              onChange={(e) =>
                updateStep(step.key, {
                  timerMinutes: e.target.value === "" ? undefined : parseInt(e.target.value, 10),
                })
              }
            />
            <button
              type="button"
              className="dangerButton mt-1"
              aria-label={`Remove step ${index + 1}`}
              onClick={() => deleteStep(step.key)}
            >
              <FaTrash aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
