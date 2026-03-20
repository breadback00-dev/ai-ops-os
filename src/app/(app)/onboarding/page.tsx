"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HardHat, Building2 } from "lucide-react";
import { createOrganisation } from "@/server/actions/organisation";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await createOrganisation({ name });

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <div className="bg-amber-500 rounded-xl p-3">
            <HardHat className="h-8 w-8 text-zinc-950" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome</h1>
          <p className="text-zinc-400 text-sm text-center">
            Set up your company to get started.
          </p>
        </div>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-amber-500" />
              Your company
            </CardTitle>
            <CardDescription className="text-zinc-400">
              This is how your company will appear in reports and documents.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-zinc-300">
                  Company name
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. Smith &amp; Sons Construction Ltd"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus-visible:ring-amber-500"
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
                disabled={loading || name.trim().length < 2}
              >
                {loading ? "Setting up…" : "Create company"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
