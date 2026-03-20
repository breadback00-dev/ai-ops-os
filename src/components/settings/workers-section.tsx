"use client";

import { useState, useTransition } from "react";
import { addWorker, deleteWorker } from "@/server/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HardHat, Plus, Trash2, Loader2, X } from "lucide-react";

type Worker = { id: string; name: string; role: string | null };

export function WorkersSection({
  initialWorkers,
}: {
  initialWorkers: Worker[];
}) {
  const [workers, setWorkers] = useState(initialWorkers);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [addPending, startAdd] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletePending, startDelete] = useTransition();

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    startAdd(async () => {
      const result = await addWorker(data);
      if (result?.error) {
        setError(result.error);
        return;
      }
      // Optimistic update — page revalidates in background
      setWorkers((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          name: name.trim(),
          role: role.trim() || null,
        },
      ]);
      setName("");
      setRole("");
      setOpen(false);
    });
  }

  function handleDelete(workerId: string) {
    if (!confirm("Remove this worker? Their diary entries will be kept."))
      return;
    setDeletingId(workerId);
    startDelete(async () => {
      await deleteWorker(workerId);
      setWorkers((prev) => prev.filter((w) => w.id !== workerId));
      setDeletingId(null);
    });
  }

  return (
    <div className="space-y-3">
      {workers.length === 0 && !open ? (
        <p className="text-sm text-zinc-500 py-2">
          No workers yet. Add the people on site so you can tag them in diary
          entries.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {workers.map((w) => (
            <li
              key={w.id}
              className="flex items-center gap-3 bg-zinc-800 rounded-lg px-3 py-2.5"
            >
              <HardHat className="h-4 w-4 text-amber-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-200">{w.name}</p>
                {w.role && <p className="text-xs text-zinc-500">{w.role}</p>}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-zinc-600 hover:text-red-400 shrink-0"
                disabled={deletePending && deletingId === w.id}
                onClick={() => handleDelete(w.id)}
              >
                {deletePending && deletingId === w.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <form onSubmit={handleAdd} className="space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <Input
              name="name"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-9 text-sm"
            />
            <Input
              name="role"
              placeholder="Role (optional)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-9 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
              disabled={addPending || name.trim() === ""}
            >
              {addPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                "Add worker"
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-zinc-400 hover:text-white"
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
          onClick={() => setOpen(true)}
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" />
          Add worker
        </Button>
      )}
    </div>
  );
}
