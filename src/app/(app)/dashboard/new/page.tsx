import { createProject } from "@/server/actions/projects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, FolderPlus } from "lucide-react";
import Link from "next/link";

export default function NewProjectPage() {
  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="flex items-center gap-3 max-w-xl mx-auto">
          <Link
            href="/dashboard"
            className="text-zinc-400 hover:text-white transition-colors p-1 -ml-1"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-lg font-semibold text-white">New project</h1>
        </div>
      </header>

      {/* Form */}
      <div className="flex-1 px-4 py-6 md:px-6">
        <div className="max-w-xl mx-auto">
          <form action={createProject} className="space-y-5">
            {/* Project name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-zinc-300">
                Project name <span className="text-amber-500">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                required
                placeholder="e.g. 14 Oak Street — Rear Extension"
                className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
                autoFocus
              />
            </div>

            {/* Reference */}
            <div className="space-y-1.5">
              <Label htmlFor="reference" className="text-zinc-300">
                Job number / reference
              </Label>
              <Input
                id="reference"
                name="reference"
                placeholder="e.g. JB-2026-042"
                className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
              />
            </div>

            {/* Client */}
            <div className="space-y-1.5">
              <Label htmlFor="clientName" className="text-zinc-300">
                Client name
              </Label>
              <Input
                id="clientName"
                name="clientName"
                placeholder="e.g. Mr & Mrs Johnson"
                className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
              />
            </div>

            {/* Site address */}
            <div className="space-y-1.5">
              <Label htmlFor="siteAddress" className="text-zinc-300">
                Site address
              </Label>
              <Input
                id="siteAddress"
                name="siteAddress"
                placeholder="e.g. 14 Oak Street, Bristol, BS1 1AA"
                className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-amber-500 h-11"
              />
            </div>

            {/* Start date */}
            <div className="space-y-1.5">
              <Label htmlFor="startDate" className="text-zinc-300">
                Start date
              </Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                className="bg-zinc-900 border-zinc-800 text-white focus-visible:ring-amber-500 h-11 [color-scheme:dark]"
              />
            </div>

            {/* Divider */}
            <div className="border-t border-zinc-800 pt-2" />

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                render={<Link href="/dashboard" />}
                nativeButton={false}
                variant="outline"
                className="flex-1 border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
              >
                <FolderPlus className="h-4 w-4 mr-2" />
                Create project
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
