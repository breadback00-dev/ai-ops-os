"use client";

import { useState } from "react";
import {
  HardHat,
  FolderPlus,
  BookOpen,
  Receipt,
  FileText,
  Settings,
  Users,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";

interface Step {
  icon: React.ElementType;
  title: string;
  description: string;
  details: string[];
  link?: { href: string; label: string };
}

const gettingStartedSteps: Step[] = [
  {
    icon: HardHat,
    title: "1. Set up your company",
    description:
      "When you first sign in, you'll be asked to create your company. This is the organisation that all your projects, workers, and reports belong to.",
    details: [
      "Enter your company name (e.g. 'Smith & Sons Construction Ltd')",
      "A unique URL slug is generated automatically",
      "You can change the company name later in Settings",
    ],
  },
  {
    icon: FolderPlus,
    title: "2. Create your first project",
    description:
      'Go to the Projects page and tap "New project". Each project represents a job or site you\'re working on.',
    details: [
      "Give it a clear name (e.g. '14 Oak Street — Rear Extension')",
      "Add a job number/reference for easy tracking",
      "Include the client name and site address",
      "Set a start date to keep timelines in order",
    ],
    link: { href: "/dashboard/new", label: "Create a project" },
  },
  {
    icon: Users,
    title: "3. Add your site workers",
    description:
      "In Settings, add the operatives who work on your sites. These are the people you'll tag in your daily diary entries.",
    details: [
      "Go to Settings → Site Workers",
      "Add each worker's name and role (e.g. 'Bricklayer', 'Labourer')",
      "Workers are shared across all projects in your company",
      "They're different from app users — workers don't need a login",
    ],
    link: { href: "/settings", label: "Go to Settings" },
  },
  {
    icon: BookOpen,
    title: "4. Fill in your daily site diary",
    description:
      "Open a project and tap \"Today's diary\". Record everything that happened on site today.",
    details: [
      "Log the weather conditions for the day",
      "Add entries for: work carried out, deliveries, plant & equipment, H&S, visitors, delays, and instructions received",
      "Tag workers against each entry",
      "AI can enhance your notes to make them more professional  — just write naturally",
    ],
    link: { href: "/diary", label: "Open Site Diary" },
  },
  {
    icon: Receipt,
    title: "5. Track your job costs",
    description:
      'Open a project and tap "Job costs". Log materials, labour, plant hire, subcontractors, and overheads against each project.',
    details: [
      "Choose a cost category (Labour, Materials, Plant, etc.)",
      "Enter quantity, unit, and unit cost — total is calculated for you",
      "Add invoice references to keep everything traceable",
      "View a running total of costs per project",
    ],
  },
  {
    icon: FileText,
    title: "6. Generate reports & documents",
    description:
      "Build professional PDF reports from your project data — site diary summaries, cost reports, CDM construction phase plans, and client updates.",
    details: [
      "Open a project and tap 'CDM documents' to generate compliance docs",
      "View all generated documents in the Reports tab",
      "Download ready PDFs with one click",
      "Reports use your real project data — no copy-pasting needed",
    ],
    link: { href: "/reports", label: "View Reports" },
  },
];

const tips = [
  "Fill in your site diary at the end of each day — it only takes a few minutes and saves hours of paperwork later.",
  "Use the AI enhancement on diary entries — write quick notes and the AI will turn them into professional records.",
  "Add workers in Settings first, then you can quickly tag them against diary entries.",
  "You can view past diary entries by date from any project's page.",
  "Keep your cost items up to date — it makes generating job cost reports instant.",
];

function AccordionStep({ step }: { step: Step }) {
  const [open, setOpen] = useState(false);
  const Icon = step.icon;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden transition-colors hover:border-zinc-700">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-4 text-left"
      >
        <div className="bg-amber-500/10 rounded-lg p-2 shrink-0">
          <Icon className="h-5 w-5 text-amber-500" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-medium">{step.title}</h3>
          <p className="text-zinc-400 text-sm mt-0.5 line-clamp-1">
            {step.description}
          </p>
        </div>
        {open ? (
          <ChevronDown className="h-4 w-4 text-zinc-500 shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" />
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-zinc-800">
          <p className="text-zinc-300 text-sm mt-4 mb-3">{step.description}</p>
          <ul className="space-y-2">
            {step.details.map((detail, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="h-4 w-4 text-amber-500/70 mt-0.5 shrink-0" />
                <span className="text-zinc-400">{detail}</span>
              </li>
            ))}
          </ul>
          {step.link && (
            <Link
              href={step.link.href}
              className="inline-flex items-center gap-1.5 mt-4 text-sm text-amber-500 hover:text-amber-400 font-medium transition-colors"
            >
              {step.link.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function GuidePage() {
  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur border-b border-zinc-800 px-4 py-4 md:px-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-lg font-semibold text-white">How to use AI Ops OS</h1>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 md:px-6">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Welcome */}
          <div className="bg-gradient-to-br from-amber-500/10 via-zinc-900 to-zinc-900 border border-amber-500/20 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <div className="bg-amber-500 rounded-lg p-2 shrink-0">
                <HardHat className="h-5 w-5 text-zinc-950" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">
                  Welcome to AI Ops OS
                </h2>
                <p className="text-zinc-400 text-sm mt-1 leading-relaxed">
                  Your construction project management platform. Track site
                  diaries, manage job costs, and generate professional reports —
                  all in one place. Follow the steps below to get started.
                </p>
              </div>
            </div>
          </div>

          {/* Steps */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
              Getting started
            </h2>
            {gettingStartedSteps.map((step, i) => (
              <AccordionStep key={i} step={step} />
            ))}
          </section>

          {/* Tips */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
              Tips & best practices
            </h2>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
              {tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Lightbulb className="h-4 w-4 text-amber-500/60 mt-0.5 shrink-0" />
                  <p className="text-sm text-zinc-400">{tip}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick links */}
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
              Quick links
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { href: "/dashboard", label: "Projects", icon: FolderPlus },
                { href: "/diary", label: "Site Diary", icon: BookOpen },
                { href: "/reports", label: "Reports", icon: FileText },
                { href: "/settings", label: "Settings", icon: Settings },
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-colors group"
                >
                  <Icon className="h-4 w-4 text-zinc-500 group-hover:text-amber-500 transition-colors" />
                  <span className="text-sm text-zinc-300 group-hover:text-white transition-colors">
                    {label}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
