"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Search,
  Bell,
  HelpCircle,
  Settings,
  Plus,
  ChevronDown,
  FolderKanban,
  Sparkles,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const WORKS_PATH = "/works";

const NAV_ITEMS = [
  { label: "Your work", href: "/works" },
  { label: "Projects", href: "/projects" },
  { label: "Filters", href: "/filters" },
  { label: "Dashboards", href: "/dashboards" },
  { label: "Teams", href: "/teams" },
  { label: "Plans", href: "/plans" },
  { label: "Apps", href: "/apps" },
] as const;

const RECENT_PROJECTS = [
  {
    id: "landing-page",
    name: "Landing page",
    type: "Team-managed software",
    iconBg: "bg-indigo-100 text-indigo-600",
  },
  {
    id: "h-pro-core",
    name: "H-Pro Core Platform",
    type: "Team-managed software",
    iconBg: "bg-blue-100 text-blue-600",
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-white text-slate-900">
        <header className="sticky top-0 z-40 flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 transition-colors">
          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setSidebarOpen((prev) => !prev)}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Switch apps & toggle sidebar</TooltipContent>
            </Tooltip>

            <Link
              href={WORKS_PATH}
              className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded bg-[#2684FF] text-white shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="tracking-tight">Jira</span>
            </Link>

            <nav className="ml-2 hidden items-center gap-0.5 lg:flex">
              {NAV_ITEMS.map(({ label, href }) => {
                const isActive =
                  pathname === href || pathname?.startsWith(`${href}/`);

                return (
                  <DropdownMenu key={label}>
                    <div className="group/nav flex items-center">
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "h-8 rounded-r-none px-2.5 text-[13px] font-medium transition-all duration-150 hover:bg-slate-100",
                          isActive
                            ? "font-semibold text-[#0052CC]"
                            : "text-slate-600 hover:text-slate-900",
                        )}
                      >
                        <Link href={href}>{label}</Link>
                      </Button>

                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`${label} quick menu`}
                          className={cn(
                            "-ml-1 h-8 w-6 rounded-l-none px-0 text-slate-500 transition-all duration-150 hover:bg-slate-100 hover:text-slate-900 data-[state=open]:bg-blue-50 data-[state=open]:text-[#0052CC]",
                            isActive && "text-[#0052CC]",
                          )}
                        >
                          <ChevronDown className="h-3.5 w-3.5 opacity-75 transition-transform duration-150 group-data-[state=open]/nav:rotate-180" />
                        </Button>
                      </DropdownMenuTrigger>
                    </div>

                    <DropdownMenuContent
                      align="start"
                      className="animate-in fade-in-0 zoom-in-95 w-52"
                    >
                      <DropdownMenuLabel>{label}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={href}>Open {label}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/projects/landing-page/board">
                          Landing page
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/projects">View all projects</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
            </nav>

            <Button
              size="sm"
              className="ml-1.5 h-8 gap-1 rounded-[3px] bg-[#0052CC] px-3 text-[13px] font-semibold text-white shadow-xs transition-all duration-150 hover:bg-[#0747A6] active:scale-[0.98]"
            >
              Create
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="hidden h-7 cursor-pointer items-center gap-1.5 rounded-full border-purple-200 bg-purple-50/80 px-2.5 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-100 sm:flex"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-purple-500" />
              30 days left
            </Badge>

            <div className="relative hidden w-44 md:block lg:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search"
                className="h-8 rounded-[3px] border-slate-300 bg-white pl-8 text-[13px] transition-all focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
              />
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-slate-600 hover:bg-slate-100"
            >
              <Bell className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-slate-600 hover:bg-slate-100"
            >
              <HelpCircle className="h-4 w-4" />
            </Button>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full text-slate-600 hover:bg-slate-100"
                >
                  <Link href="/settings/profile">
                    <Settings className="h-4 w-4" />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Settings</TooltipContent>
            </Tooltip>

            <Avatar className="h-7 w-7 cursor-pointer border border-slate-200 transition-transform hover:scale-105">
              <AvatarFallback className="bg-slate-900 text-[11px] font-semibold text-white">
                SL
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside
            className={cn(
              "group/sidebar relative flex shrink-0 flex-col justify-between border-r border-slate-200 bg-[#FAFBFC] transition-all duration-200 ease-in-out",
              sidebarOpen ? "w-60" : "w-0 overflow-hidden border-r-0",
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between px-4 pt-5 pb-2">
                <span className="text-base font-semibold tracking-tight text-slate-900">
                  Projects
                </span>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md text-slate-600 hover:bg-slate-200/70"
                      >
                        <Link href="/onboarding">
                          <Plus className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Create project</TooltipContent>
                  </Tooltip>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-md text-slate-500 opacity-0 transition-opacity group-hover/sidebar:opacity-100 hover:bg-slate-200/70"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <PanelLeftClose className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="px-4 pt-2 pb-1.5">
                <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Recent
                </span>
              </div>

              <ScrollArea className="flex-1 px-2">
                <div className="space-y-0.5">
                  {RECENT_PROJECTS.map((proj) => {
                    const isActive = pathname?.includes(`/projects/${proj.id}`);
                    return (
                      <Link
                        key={proj.id}
                        href={`/projects/${proj.id}/board`}
                        className={cn(
                          "flex items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] font-medium transition-all duration-150",
                          isActive
                            ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                            : "text-slate-700 hover:bg-slate-200/60 hover:text-slate-900",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px]",
                            proj.iconBg,
                          )}
                        >
                          <FolderKanban className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate">{proj.name}</span>
                      </Link>
                    );
                  })}
                </div>

                <Link
                  href="/projects"
                  className="mt-2 flex items-center gap-2 rounded-[4px] px-2.5 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                >
                  View all projects
                </Link>
              </ScrollArea>
            </div>

            <div className="border-t border-slate-200/80 p-4 text-center">
              <p className="text-xs text-slate-500">
                You&apos;re in a team-managed project
              </p>
              <button
                type="button"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Give feedback
              </button>
            </div>
          </aside>

          {!sidebarOpen && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="fixed bottom-4 left-4 z-30 h-8 w-8 rounded-full bg-white shadow-md transition-transform hover:scale-105"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </Button>
          )}

          <main className="flex min-w-0 flex-1 overflow-hidden bg-white">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
