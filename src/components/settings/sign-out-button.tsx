"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-red-400 hover:text-red-300 hover:bg-red-950/30 -ml-2"
      onClick={() => signOut({ callbackUrl: "/auth/sign-in" })}
    >
      <LogOut className="h-4 w-4 mr-2" />
      Sign out
    </Button>
  );
}
