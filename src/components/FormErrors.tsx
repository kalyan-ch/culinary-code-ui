import { ApiError } from "@/lib/api/client";

export interface FormErrorState {
  message?: string;
  fields: Record<string, string>;
}

export const toFormError = (err: unknown): FormErrorState =>
  err instanceof ApiError
    ? { message: err.message, fields: err.errors ?? {} }
    : { message: "Something went wrong. Please try again.", fields: {} };

export function FormAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-sm text-destructive">
      {message}
    </p>
  );
}
