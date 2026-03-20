"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { generateCDMPlan } from "@/server/actions/documents";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";

export function GenerateCppButton({ projectId }: { projectId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleGenerate() {
    setError(null);
    startTransition(async () => {
      const result = await generateCDMPlan(projectId);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleGenerate}
        disabled={pending}
        className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Generating…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Construction Phase Plan
          </>
        )}
      </Button>
      {pending && (
        <p className="text-xs text-zinc-500">
          AI is drafting your CDM 2015 Construction Phase Plan — this takes ~15
          seconds.
        </p>
      )}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
