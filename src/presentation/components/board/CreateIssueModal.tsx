"use client";

import React, { useEffect, useState } from "react";
import {
  CheckSquare,
  CalendarDays,
  ArrowUp,
  ChevronDown,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WorkItemStatus } from "@/domain/board/work-item";
import {
  IssueDetailData,
  IssuePriorityOption,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";

interface CreateIssueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectTitle: string;
  defaultStatus?: WorkItemStatus;
  issueNumber: number;
  onCreated: (workItemStatus: WorkItemStatus, detail: IssueDetailData) => void;
}

function mapWorkStatusToModal(status: WorkItemStatus): IssueStatusOption {
  if (status === "TODO") return "TO DO";
  return status;
}

function mapModalStatusToWork(status: IssueStatusOption): WorkItemStatus {
  if (status === "TO DO" || status === "DONE") return "TODO";
  return status;
}

export function CreateIssueModal({
  open,
  onOpenChange,
  projectId,
  projectTitle,
  defaultStatus = "TODO",
  issueNumber,
  onCreated,
}: CreateIssueModalProps) {
  const [issueType, setIssueType] = useState("Task");
  const [status, setStatus] = useState<IssueStatusOption>(
    mapWorkStatusToModal(defaultStatus),
  );
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState<string | null>("Sam Lee");
  const [priority, setPriority] = useState<IssuePriorityOption>("Highest");
  const [dueDate, setDueDate] = useState("25 OCT");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStatus(mapWorkStatusToModal(defaultStatus));
      setSummary("");
      setDescription("");
      setDueDate("25 OCT");
      setErrorMsg(null);
    }
  }, [open, defaultStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = summary.trim();
    if (!trimmed) {
      setErrorMsg("Summary is required.");
      return;
    }

    const id = `item-${crypto.randomUUID()}`;
    const detail: IssueDetailData = {
      id,
      key: `LP-${issueNumber}`,
      title: trimmed,
      description: description.trim(),
      status,
      assignee,
      reporter: "Sam Lee",
      priority,
      labels: [],
      dueDate: dueDate.trim() || null,
      timeTracking: {
        loggedText: "",
        remainingText: "",
        progressPercent: 0,
        includeChildIssues: true,
      },
      startDate: null,
      category: null,
      team: null,
      createdAgo: "Just now",
      updatedAgo: "Just now",
      watchers: 1,
      likes: 0,
      childIssues: [],
      linkedIssues: [],
      activities: [
        {
          id: `act-${crypto.randomUUID()}`,
          type: "history",
          actorName: "Sam Lee",
          actorInitials: "SL",
          actorBg: "bg-slate-900",
          timeAgo: "Just now",
          summary: "created the Issue",
        },
      ],
    };

    onCreated(mapModalStatusToWork(status), detail);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[88vh] w-[95vw] min-w-[680px] flex-col overflow-hidden rounded-[8px] border border-slate-200 bg-white p-0 shadow-2xl"
      >
        <DialogHeader className="flex shrink-0 flex-row items-center justify-between border-b border-slate-200 px-6 py-4 text-left">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Create issue
          </DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            className="h-8 w-8 rounded-[3px] text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                Project
              </label>
              <div className="flex h-9 items-center rounded-[3px] border border-slate-300 bg-slate-50 px-3 text-[13px] font-medium text-slate-800 capitalize">
                {projectTitle || projectId}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                Issue Type
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex h-9 w-full items-center justify-between rounded-[3px] border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2">
                      <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                        <CheckSquare className="h-3 w-3" />
                      </span>
                      {issueType}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {["Task", "Story", "Bug"].map((type) => (
                    <DropdownMenuItem
                      key={type}
                      onClick={() => setIssueType(type)}
                    >
                      {type}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="mt-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-7 items-center gap-1.5 rounded-[3px] bg-[#F1F2F4] px-2.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase hover:bg-slate-200/80"
                >
                  <span>{status}</span>
                  <ChevronDown className="h-3 w-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {(
                  [
                    "TO DO",
                    "CONCEPTING",
                    "DESIGN",
                    "DONE",
                  ] as IssueStatusOption[]
                ).map((st) => (
                  <DropdownMenuItem key={st} onClick={() => setStatus(st)}>
                    {st}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-4 space-y-1.5">
            <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
              Summary <span className="text-rose-600">*</span>
            </label>
            <Input
              autoFocus
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. Creating wireframe"
              className="h-9 rounded-[3px] border-slate-300 text-[13px] focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
            />
            {errorMsg && (
              <p className="text-xs font-medium text-rose-600">{errorMsg}</p>
            )}
          </div>

          <div className="mt-4 space-y-1.5">
            <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              className="w-full rounded-[3px] border border-slate-300 bg-white p-2.5 text-[13px] text-slate-800 focus:border-[#2684FF] focus:ring-2 focus:ring-[#2684FF]/20 focus:outline-none"
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                Assignee
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex h-9 w-full items-center justify-between rounded-[3px] border border-slate-300 bg-white px-3 text-[13px] text-slate-800 hover:bg-slate-50"
                  >
                    <span className="truncate">{assignee ?? "Unassigned"}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => setAssignee("Sam Lee")}>
                    Sam Lee
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setAssignee(null)}>
                    Unassigned
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                Priority
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex h-9 w-full items-center justify-between rounded-[3px] border border-slate-300 bg-white px-3 text-[13px] text-slate-800 hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-1.5">
                      <ArrowUp className="h-3.5 w-3.5 text-orange-500" />
                      {priority}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {(
                    [
                      "Highest",
                      "High",
                      "Medium",
                      "Low",
                    ] as IssuePriorityOption[]
                  ).map((pr) => (
                    <DropdownMenuItem key={pr} onClick={() => setPriority(pr)}>
                      {pr}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                Due date
              </label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <Input
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder="25 OCT"
                  className="h-9 rounded-[3px] border-slate-300 pl-8 text-[13px]"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6 border-t border-slate-200 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="h-8 rounded-[3px] px-3 text-[13px] font-medium text-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-8 rounded-[3px] bg-[#0052CC] px-4 text-[13px] font-semibold text-white hover:bg-[#0747A6]"
            >
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
