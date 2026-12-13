"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Pin,
  Settings,
  BarChart3,
  Kanban,
  List,
  Calendar,
  GanttChartSquare,
  GitPullRequestDraft,
  FileSpreadsheet,
  FileText,
  Paperclip,
  Search,
  UserPlus,
  Share2,
  ListFilter,
  MoreHorizontal,
  Plus,
  GripVertical,
  CheckCircle2,
  Circle,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DEFAULT_BOARD_COLUMNS,
  WorkItem,
  WorkItemStatus,
} from "@/domain/board/work-item";
import {
  CreateWorkItemUseCase,
  GetBoardUseCase,
  MoveWorkItemUseCase,
} from "@/application/board/board.use-cases";
import { InMemoryBoardRepository } from "@/infrastructure/board/in-memory-board.repository";
import { cn } from "@/lib/utils";

const INITIAL_CHECKLIST = [
  { id: "c1", title: "Project created", done: true },
  { id: "c2", title: "Get started with list", done: true, hasGuide: true },
  { id: "c3", title: "View dates on calendar", done: false },
  { id: "c4", title: "Plan ahead with timeline", done: false },
  {
    id: "c5",
    title: "Collect information for your team with forma",
    done: false,
  },
  { id: "c6", title: "Personalize your project", done: false },
  { id: "c7", title: "Find help and give feedback", done: false },
];

export default function ProjectBoardPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params?.projectId ?? "landing-page";

  const boardUseCases = useMemo(() => {
    const repo = new InMemoryBoardRepository();
    return {
      getBoard: new GetBoardUseCase(repo),
      createItem: new CreateWorkItemUseCase(repo),
      moveItem: new MoveWorkItemUseCase(repo),
    };
  }, []);

  const [activeTab, setActiveTab] = useState("Board");
  const [searchQuery, setSearchQuery] = useState("");
  const [items, setItems] = useState<WorkItem[]>([]);

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<WorkItemStatus | null>(
    null,
  );
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newStatus, setNewStatus] = useState<WorkItemStatus>("TODO");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [quickstartOpen, setQuickstartOpen] = useState(true);
  const [quickstartExpanded, setQuickstartExpanded] = useState(false);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);

  useEffect(() => {
    boardUseCases.getBoard.execute(projectId).then(setItems);
  }, [boardUseCases, projectId]);

  const projectTitle =
    projectId === "landing-page"
      ? "Landing page"
      : projectId.replaceAll("-", " ");

  const completedCount = checklist.filter((item) => item.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  const handleOpenCreate = (status: WorkItemStatus = "TODO") => {
    setNewStatus(status);
    setNewTitle("");
    setErrorMsg(null);
    setCreateOpen(true);
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await boardUseCases.createItem.execute({
        projectId,
        title: newTitle,
        status: newStatus,
      });
      setItems((prev) => [...prev, created]);
      setCreateOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Cannot create item");
    }
  };

  const handleDropOnColumn = async (targetStatus: WorkItemStatus) => {
    if (!draggedItemId) return;
    const targetColItems = items.filter((i) => i.status === targetStatus);
    const dropIndex = dragOverItemId
      ? Math.max(
          0,
          targetColItems.findIndex((i) => i.id === dragOverItemId),
        )
      : targetColItems.length;

    const updated = await boardUseCases.moveItem.execute({
      itemId: draggedItemId,
      targetStatus,
      targetIndex: dropIndex,
    });
    setItems(updated);
    setDraggedItemId(null);
    setDragOverColumn(null);
    setDragOverItemId(null);
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  };

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const tabs = [
    { name: "Summary", icon: BarChart3 },
    { name: "Board", icon: Kanban },
    { name: "List", icon: List },
    { name: "Calendar", icon: Calendar },
    { name: "Timeline", icon: GanttChartSquare },
    { name: "Approvals", icon: GitPullRequestDraft },
    { name: "Forms", icon: FileSpreadsheet },
    { name: "Pages", icon: FileText },
    { name: "Attachments", icon: Paperclip },
  ];

  return (
    <div className="flex min-w-0 flex-1 overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto px-6 pt-5 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-indigo-100 text-indigo-600 shadow-2xs">
              <Kanban className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 capitalize">
              {projectTitle}
            </h1>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md text-slate-500 transition-transform hover:scale-105 hover:bg-slate-100"
            >
              <Pin className="h-3.5 w-3.5 rotate-45" />
            </Button>
          </div>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 rounded-[3px] text-[13px] font-medium text-slate-700 hover:bg-slate-100"
          >
            <Link href={`/projects/${projectId}/settings`}>
              <Settings className="h-4 w-4 text-slate-500" />
              Project settings
            </Link>
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map(({ name, icon: Icon }) => {
            const isActive = activeTab === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setActiveTab(name)}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 px-3 py-2 text-[13px] font-medium transition-colors duration-150",
                  isActive
                    ? "text-[#0052CC]"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{name}</span>
                {isActive && (
                  <span className="animate-in fade-in-0 slide-in-from-bottom-0.5 absolute right-0 bottom-0 left-0 h-[2.5px] rounded-t-full bg-[#0052CC]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="relative w-44">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search board"
                className="h-8 rounded-[3px] border-slate-300 pl-8 text-[13px] transition-all focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
              />
            </div>

            <div className="flex -space-x-1.5">
              <Avatar className="h-7 w-7 ring-2 ring-white transition-transform hover:z-10 hover:scale-105">
                <AvatarFallback className="bg-slate-900 text-[11px] font-semibold text-white">
                  CS
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-2 ring-white transition-all hover:z-10 hover:scale-105 hover:bg-slate-200"
              >
                <UserPlus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-[3px] text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-[3px] text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              <ListFilter className="h-3.5 w-3.5" />
              Filter
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-[3px] text-[13px] font-medium text-slate-700 hover:bg-slate-100"
            >
              Group by: Status
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-[3px] text-slate-600 hover:bg-slate-100"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {DEFAULT_BOARD_COLUMNS.map((col) => {
            const colItems = filteredItems.filter((i) => i.status === col.key);
            const isColTarget = dragOverColumn === col.key;

            return (
              <div
                key={col.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverColumn !== col.key) setDragOverColumn(col.key);
                }}
                onDragLeave={() => {
                  if (dragOverColumn === col.key) setDragOverColumn(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleDropOnColumn(col.key);
                }}
                className={cn(
                  "flex min-h-[124px] flex-col justify-between rounded-[6px] bg-[#F7F8F9] p-3 transition-all duration-150",
                  isColTarget &&
                    "bg-[#E9F2FF]/60 ring-2 ring-[#2684FF]/60 ring-inset",
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="h-3.5 w-3.5 text-slate-400" />
                      <Badge
                        variant="secondary"
                        className={cn(
                          "rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold tracking-wide",
                          col.badgeClass,
                        )}
                      >
                        {col.label}
                      </Badge>
                      <span className="ml-1 text-xs font-medium text-slate-500">
                        {colItems.length}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded text-slate-500 hover:bg-slate-200/70"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {colItems.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      {colItems.map((task) => {
                        const isDragging = draggedItemId === task.id;
                        const isDropTarget = dragOverItemId === task.id;

                        return (
                          <div
                            key={task.id}
                            draggable
                            onDragStart={() => setDraggedItemId(task.id)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragOverItemId !== task.id) {
                                setDragOverItemId(task.id);
                              }
                            }}
                            onDragEnd={() => {
                              setDraggedItemId(null);
                              setDragOverColumn(null);
                              setDragOverItemId(null);
                            }}
                            className={cn(
                              "group/card flex cursor-grab items-center justify-between rounded-[4px] border border-slate-200/90 bg-white p-2.5 text-[13px] font-medium text-slate-800 shadow-2xs transition-all duration-150 active:cursor-grabbing",
                              "hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm",
                              isDragging && "scale-[0.98] opacity-40",
                              isDropTarget &&
                                !isDragging &&
                                "border-t-2 border-t-[#2684FF]",
                            )}
                          >
                            <span className="truncate">{task.title}</span>
                            <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition-opacity group-hover/card:opacity-100" />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenCreate(col.key)}
                  className="mt-3 flex w-full items-center gap-1.5 rounded-[4px] px-1.5 py-1 text-left text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                >
                  <Plus className="h-4 w-4" />
                  Create
                </button>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="mt-8 flex flex-1 flex-col items-center justify-center py-6 text-center">
            <div className="relative mb-4 flex h-36 w-52 items-center justify-center">
              <div className="h-28 w-40 rounded-2xl bg-[#2684FF] opacity-90 transition-transform duration-300 hover:scale-105" />
              <div className="absolute inset-x-6 top-4 rounded-md border border-slate-200 bg-white p-2.5 shadow-md">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-14 rounded bg-slate-100 p-1">
                    <div className="mb-1 h-1.5 w-6 rounded bg-slate-300" />
                    <div className="h-2 w-full rounded bg-white" />
                  </div>
                  <div className="h-14 rounded bg-slate-100 p-1">
                    <div className="mb-1 h-1.5 w-6 rounded bg-blue-300" />
                    <div className="h-2 w-full rounded bg-white" />
                  </div>
                  <div className="h-14 rounded bg-slate-100 p-1">
                    <div className="mb-1 h-1.5 w-6 rounded bg-emerald-400" />
                    <div className="h-2 w-full rounded bg-white" />
                  </div>
                </div>
              </div>
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              Visualize your work with a board
            </h2>
            <p className="mt-1 max-w-md text-[13px] text-slate-600">
              Track, organize and prioritize your team&apos;s work. Get started
              by creating an item for your team.
            </p>
            <Button
              onClick={() => handleOpenCreate("TODO")}
              className="mt-4 h-9 rounded-[3px] bg-[#42526E] px-4 text-[13px] font-medium text-white shadow-xs transition-all duration-150 hover:bg-[#253858] active:scale-[0.98]"
            >
              Create an item
            </Button>
          </div>
        )}
      </div>

      {quickstartOpen && (
        <aside
          className={cn(
            "animate-in slide-in-from-right-4 fade-in-0 flex shrink-0 flex-col justify-between border-l border-slate-200 bg-[#F7F8F9] transition-all duration-200",
            quickstartExpanded ? "w-96" : "w-72",
          )}
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="relative h-28 w-full shrink-0 bg-gradient-to-r from-[#5243AA] via-[#365B9D] to-[#2684FF] p-4 text-white">
              <button
                type="button"
                onClick={() => setQuickstartExpanded((prev) => !prev)}
                className="absolute top-3 right-3 rounded p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                {quickstartExpanded ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
              <h3 className="mt-10 text-lg font-semibold tracking-tight">
                Quickstart
              </h3>
            </div>

            <div className="h-1.5 w-full bg-slate-200">
              <div
                className="h-full bg-[#4C9AFF] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="divide-y divide-slate-200/80">
              {checklist.map((step) => (
                <div
                  key={step.id}
                  className="bg-white/80 transition-colors hover:bg-white"
                >
                  <button
                    type="button"
                    onClick={() => toggleChecklistItem(step.id)}
                    className="flex w-full items-start gap-2.5 px-4 py-3 text-left"
                  >
                    {step.done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4C9AFF]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span
                      className={cn(
                        "text-[13px] leading-snug font-medium",
                        step.done ? "text-slate-800" : "text-slate-700",
                      )}
                    >
                      {step.title}
                    </span>
                  </button>

                  {step.hasGuide && (
                    <div className="px-4 pb-3.5 pl-10">
                      <div className="rounded-md border border-slate-200 bg-white p-2.5 shadow-2xs">
                        <div className="mb-1.5 text-[11px] font-semibold text-slate-700">
                          List
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-1.5 w-full rounded bg-slate-100" />
                          <div className="h-1.5 w-4/5 rounded bg-blue-100" />
                          <div className="h-1.5 w-3/5 rounded bg-purple-100" />
                        </div>
                      </div>
                      <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                        The list view helps you manage and update your work
                        items quickly and easily, just like the spreadsheets
                        you&apos;re familiar with.
                      </p>
                      <Button
                        size="sm"
                        className="mt-2.5 h-7 rounded-[3px] bg-[#6554C0] px-3 text-xs font-medium text-white hover:bg-[#5243AA]"
                      >
                        Guide me
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 bg-[#F7F8F9] p-3 text-center">
            <button
              type="button"
              onClick={() => setQuickstartOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0052CC] hover:underline"
            >
              <X className="h-3 w-3" />
              Dismiss Quickstart
            </button>
          </div>
        </aside>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create work item</DialogTitle>
            <DialogDescription>
              Add a new task to{" "}
              <strong className="capitalize">{projectTitle}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateItem} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Summary
              </label>
              <Input
                autoFocus
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="e.g. Design hero section"
              />
              {errorMsg && (
                <p className="text-xs font-medium text-rose-600">{errorMsg}</p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-[#0052CC] hover:bg-[#0747A6]">
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
