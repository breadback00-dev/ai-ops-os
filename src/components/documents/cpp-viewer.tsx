"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface Section {
  id: string;
  title: string;
  content: string;
}

interface CppViewerProps {
  documentId: string;
  content: { sections: Section[] };
}

export function CppViewer({ documentId, content }: CppViewerProps) {
  const [open, setOpen] = useState(false);

  if (!content?.sections?.length) return null;

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs text-amber-500 hover:text-amber-400 font-medium transition-colors"
      >
        {open ? (
          <>
            <EyeOff className="h-3.5 w-3.5" />
            Hide plan
          </>
        ) : (
          <>
            <Eye className="h-3.5 w-3.5" />
            View plan
          </>
        )}
      </button>

      {open && (
        <div className="mt-4 space-y-6 bg-zinc-950 border border-zinc-800 rounded-xl p-5">
          <div className="border-b border-zinc-800 pb-4">
            <h3 className="text-lg font-bold text-white">
              Construction Phase Plan
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              CDM 2015 · AI-generated draft — review before use
            </p>
          </div>

          {content.sections.map((section, i) => (
            <div key={section.id || i} className="space-y-2">
              <h4 className="text-sm font-semibold text-amber-500">
                {section.title}
              </h4>
              <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {section.content}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
