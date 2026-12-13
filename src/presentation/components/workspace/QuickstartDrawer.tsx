"use client";

import * as React from "react";
import { CheckCircle2, Circle, Maximize2, X } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";

interface QuickstartStep {
  id: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  completed: boolean;
}

const DEFAULT_STEPS: QuickstartStep[] = [
  { id: "created", title: "Project created", completed: true },
  {
    id: "list",
    title: "Get started with list",
    description:
      "The list view helps you manage and update your work items quickly and easily, just like the spreadsheets you're familiar with.",
    ctaLabel: "Guide me",
    completed: false,
  },
  { id: "calendar", title: "View dates on calendar", completed: false },
  { id: "timeline", title: "Plan ahead with timeline", completed: false },
  {
    id: "forms",
    title: "Collect information for your team with forms",
    completed: false,
  },
  { id: "personalize", title: "Personalize your project", completed: false },
  { id: "feedback", title: "Find help and give feedback", completed: false },
];

interface QuickstartDrawerProps {
  onDismiss?: () => void;
}

export function QuickstartDrawer({ onDismiss }: QuickstartDrawerProps) {
  const [steps, setSteps] = React.useState(DEFAULT_STEPS);
  const [open, setOpen] = React.useState(true);

  if (!open) return null;

  const completedCount = steps.filter((s) => s.completed).length;
  const percent = Math.round((completedCount / steps.length) * 100);

  const toggleStep = (id: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)),
    );
  };

  return (
    <aside className="flex w-72 shrink-0 flex-col justify-between border-l border-[#dcdfe4] bg-white">
      <div>
        <div className="flex items-center justify-between bg-gradient-to-r from-[#5e4db2] to-[#0c66e4] px-4 py-4 text-white">
          <span className="text-sm font-semibold">Quickstart</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleStep("list")}
              aria-label="Expand quickstart"
              className="rounded p-1 hover:bg-white/15 cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDismiss?.();
              }}
              aria-label="Close quickstart"
              className="rounded p-1 hover:bg-white/15 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="h-1 w-full bg-[#e9f2ff]">
          <div
            className="h-full bg-[#0c66e4] transition-all"
            style={{ width: `${Math.max(percent, 15)}%` }}
          />
        </div>

        <div className="divide-y divide-[#ebecf0]">
          {steps.map((step) => (
            <div key={step.id} className="p-3.5">
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                className="flex w-full items-start gap-2.5 text-left cursor-pointer"
              >
                {step.completed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1f845a]" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#8590a2]" />
                )}
                <span
                  className={`text-xs font-semibold ${
                    step.completed ? "text-[#172b4d]" : "text-[#44546f]"
                  }`}
                >
                  {step.title}
                </span>
              </button>

              {step.description && (
                <div className="mt-2.5 ml-6 rounded-md border border-[#dcdfe4] bg-[#f7f8f9] p-3">
                  <div className="mb-2 rounded border border-[#dcdfe4] bg-white p-2 text-[10px] font-bold text-[#0c66e4]">
                    List view
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#44546f]">
                    {step.description}
                  </p>
                  {step.ctaLabel && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => toggleStep(step.id)}
                      className="mt-2.5 h-7 px-3 text-xs"
                    >
                      {step.ctaLabel}
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#ebecf0] p-3 text-center">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onDismiss?.();
          }}
          className="text-xs font-medium text-[#44546f] hover:text-[#172b4d] cursor-pointer"
        >
          Dismiss Quickstart
        </button>
      </div>
    </aside>
  );
}
