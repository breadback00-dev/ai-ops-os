"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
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
import { HardHat, Mail, Chrome } from "lucide-react";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await signIn("resend", { email, redirect: false });
    setSubmitted(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2">
          <div className="bg-amber-500 rounded-xl p-3">
            <HardHat className="h-8 w-8 text-zinc-950" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AI Ops OS
          </h1>
          <p className="text-zinc-400 text-sm text-center">
            Site diaries, job costing &amp; compliance — built for UK
            construction
          </p>
        </div>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-lg">Sign in</CardTitle>
            <CardDescription className="text-zinc-400">
              {submitted
                ? "Check your email for a sign-in link."
                : "Use your work email or Google account."}
            </CardDescription>
          </CardHeader>

          {submitted ? (
            <CardContent>
              <div className="flex flex-col items-center gap-3 py-4">
                <div className="bg-amber-500/10 rounded-full p-3">
                  <Mail className="h-6 w-6 text-amber-500" />
                </div>
                <p className="text-zinc-300 text-sm text-center">
                  We sent a magic link to{" "}
                  <span className="text-white font-medium">{email}</span>. Click
                  it to sign in.
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-zinc-400 hover:text-white mt-2"
                  onClick={() => setSubmitted(false)}
                >
                  Use a different email
                </Button>
              </div>
            </CardContent>
          ) : (
            <CardContent className="space-y-4">
              {/* Google */}
              <Button
                variant="outline"
                className="w-full bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700"
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                <Chrome className="h-4 w-4 mr-2" />
                Continue with Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-zinc-700" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-zinc-900 px-2 text-zinc-500">or</span>
                </div>
              </div>

              {/* Magic link */}
              <form onSubmit={handleEmailSignIn} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-zinc-300 text-sm">
                    Work email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 focus-visible:ring-amber-500"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
                  disabled={loading}
                >
                  {loading ? "Sending…" : "Send magic link"}
                </Button>
              </form>
            </CardContent>
          )}
        </Card>

        <p className="text-center text-xs text-zinc-600">
          For UK construction businesses. By signing in you agree to our terms.
        </p>
      </div>
    </div>
  );
}
