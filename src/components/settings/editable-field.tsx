"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X, Loader2 } from "lucide-react";

export function EditableField({
  label,
  value,
  action,
  fieldName = "name",
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  action: (
    formData: FormData,
  ) => Promise<{ error?: string; success?: boolean }>;
  fieldName?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await action(data);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setEditing(false);
    });
  }

  return (
    <div className="space-y-1">
      <p className="text-xs text-zinc-500">{label}</p>
      {editing ? (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            name={fieldName}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            className="bg-zinc-800 border-zinc-700 text-white focus-visible:ring-amber-500 h-9 text-sm"
            placeholder={placeholder}
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="h-9 w-9 text-emerald-400 hover:text-emerald-300 shrink-0"
            disabled={pending || draft.trim() === ""}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-9 w-9 text-zinc-500 hover:text-zinc-300 shrink-0"
            onClick={() => {
              setDraft(value);
              setEditing(false);
              setError(null);
            }}
          >
            <X className="h-4 w-4" />
          </Button>
          {error && <p className="text-xs text-red-400 shrink-0">{error}</p>}
        </form>
      ) : (
        <div className="flex items-center gap-2 group">
          <p className="text-sm text-zinc-200">{value}</p>
          {!disabled && (
            <button
              onClick={() => setEditing(true)}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-600 hover:text-zinc-300 p-0.5"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
