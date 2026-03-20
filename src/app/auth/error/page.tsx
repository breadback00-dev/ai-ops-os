"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { HardHat, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

const errors: Record<string, string> = {
  Configuration: "There is a problem with the server configuration.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The sign-in link has expired or has already been used.",
  Default: "An error occurred during sign in.",
};

function ErrorContent() {
  const params = useSearchParams();
  const error = params.get("error") ?? "Default";
  const message = errors[error] ?? errors.Default;

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="bg-amber-500 rounded-xl p-3">
            <HardHat className="h-8 w-8 text-zinc-950" />
          </div>
          <h1 className="text-2xl font-bold text-white">AI Ops OS</h1>
        </div>

        <div className="bg-zinc-900 border border-red-900/50 rounded-xl p-6 space-y-3">
          <AlertTriangle className="h-8 w-8 text-red-400 mx-auto" />
          <p className="text-white font-medium">Sign in failed</p>
          <p className="text-zinc-400 text-sm">{message}</p>
        </div>

        <Button
          render={<Link href="/auth/sign-in" />}
          nativeButton={false}
          className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
        >
          Try again
        </Button>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense>
      <ErrorContent />
    </Suspense>
  );
}
