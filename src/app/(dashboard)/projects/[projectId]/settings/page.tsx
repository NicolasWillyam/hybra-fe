"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Settings,
  Users,
  Kanban,
  Bell,
  Lock,
  Globe,
  Shield,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  Archive,
  Columns3,
} from "lucide-react";
import { Project } from "@/domain/entities/project.entity";
import { container } from "@/infrastructure/config/container";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BoardColumnsSettingsTab } from "@/presentation/components/settings/BoardColumnsSettingsTab";
import { MockBoardColumnRepository } from "@/infrastructure/board/mock-board-column.repository";

type SettingsSection =
  | "details"
  | "access"
  | "features"
  | "notifications"
  | "columns";
type AccessLevel = "Open" | "Limited" | "Private";
type MemberRole = "Administrator" | "Member" | "Viewer";

interface ProjectMember {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: MemberRole;
}

const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-600",
  "bg-blue-100 text-[#0052CC]",
  "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700",
  "bg-amber-100 text-amber-700",
];

const INITIAL_MEMBERS: ProjectMember[] = [
  {
    id: "m-1",
    name: "Sam Lee",
    email: "sam.lee@workspace.io",
    initials: "SL",
    role: "Administrator",
  },
  {
    id: "m-2",
    name: "Hoang Pham",
    email: "hoang.pham@workspace.io",
    initials: "HP",
    role: "Member",
  },
  {
    id: "m-3",
    name: "Minh Tran",
    email: "minh.tran@workspace.io",
    initials: "MT",
    role: "Viewer",
  },
];

const PROJECT_FEATURES = [
  {
    key: "board",
    name: "Board",
    desc: "Visualize and transition work items across workflow columns.",
    enabled: true,
  },
  {
    key: "list",
    name: "List",
    desc: "Inline edit issues in a spreadsheet-like table with subtask nesting.",
    enabled: true,
  },
  {
    key: "calendar",
    name: "Calendar",
    desc: "View scheduled due dates and deadlines across monthly grids.",
    enabled: true,
  },
  {
    key: "timeline",
    name: "Timeline",
    desc: "Plan schedules and dependencies on an interactive Gantt roadmap.",
    enabled: true,
  },
  {
    key: "approvals",
    name: "Approvals",
    desc: "Track reviewer sign-offs before advancing critical deliverables.",
    enabled: true,
  },
  {
    key: "forms",
    name: "Forms",
    desc: "Collect structured intake requests that convert directly into issues.",
    enabled: true,
  },
  {
    key: "pages",
    name: "Pages",
    desc: "Collaborate on specs, design tokens, and launch documentation.",
    enabled: true,
  },
];

export default function ProjectSettingsPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const projectId = params?.projectId ?? "landing-page";

  const [project, setProject] = useState<Project | null>(null);
  const [activeSection, setActiveSection] =
    useState<SettingsSection>("details");

  const [name, setName] = useState("Landing page");
  const [keyCode, setKeyCode] = useState("LP");
  const [category, setCategory] = useState("Software");
  const [description, setDescription] = useState("");
  const [accentIdx, setAccentIdx] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  const [accessLevel, setAccessLevel] = useState<AccessLevel>("Open");
  const [members, setMembers] = useState<ProjectMember[]>(INITIAL_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<MemberRole>("Member");

  const [features, setFeatures] = useState(PROJECT_FEATURES);

  const mockColumnRepo = useMemo(() => new MockBoardColumnRepository(), []);

  const [notifications, setNotifications] = useState({
    issueCreated: true,
    statusChanged: true,
    commentAdded: true,
    mentioned: true,
    dailyDigest: false,
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState("");

  useEffect(() => {
    container.useCases.getProjects.execute().then((list) => {
      const found = list.find((p) => p.id === projectId);
      if (found) {
        setProject(found);
        setName(found.name);
        setKeyCode(found.key);
        setDescription(found.description ?? "");
      } else {
        setName(
          projectId === "landing-page"
            ? "Landing page"
            : projectId.replaceAll("-", " "),
        );
        setKeyCode(
          projectId === "landing-page"
            ? "LP"
            : projectId.slice(0, 3).toUpperCase(),
        );
      }
    });
  }, [projectId]);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inviteEmail.trim();
    if (!trimmed) return;

    const displayName = trimmed
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    const initials = displayName
      .split(" ")
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

    setMembers((prev) => [
      ...prev,
      {
        id: `m-${crypto.randomUUID()}`,
        name: displayName || trimmed,
        email: trimmed,
        initials: initials || "US",
        role: inviteRole,
      },
    ]);
    setInviteEmail("");
  };

  const handleRoleChange = (memberId: string, role: MemberRole) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role } : m)),
    );
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const toggleFeature = (key: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f)),
    );
  };

  const handleDeleteProject = () => {
    setDeleteDialogOpen(false);
    router.push(APP_ROUTES.PROJECTS ?? "/projects");
  };

  const navItems: {
    id: SettingsSection;
    label: string;
    icon: React.ElementType;
  }[] = [
    { id: "details", label: "Details", icon: Settings },
    { id: "access", label: "Access", icon: Users },
    { id: "features", label: "Features", icon: Kanban },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "columns", label: "Board columns", icon: Columns3 },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:flex-row">
      <aside className="w-full shrink-0 border-b border-slate-200 bg-[#FAFBFC] p-4 lg:w-64 lg:border-r lg:border-b-0">
        <Link
          href={APP_ROUTES.PROJECT_BOARD(projectId)}
          className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to project</span>
        </Link>

        <div className="mt-4 flex items-center gap-2.5 px-2">
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px]",
              AVATAR_COLORS[accentIdx],
            )}
          >
            <Kanban className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 capitalize">
              {name}
            </p>
            <p className="text-[11px] text-slate-500">Team-managed software</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="px-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            Project settings
          </p>

          <nav className="mt-2 space-y-1">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                      : "text-slate-700 hover:bg-slate-200/60",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-[#0052CC]" : "text-slate-500",
                    )}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto px-6 py-6 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/projects" className="hover:underline">
              Projects
            </Link>
            <span>/</span>
            <Link
              href={APP_ROUTES.PROJECT_BOARD(projectId)}
              className="capitalize hover:underline"
            >
              {name}
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-700">Project settings</span>
          </div>

          {activeSection === "details" && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold text-slate-900">
                    Details
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Update your project identity, key, lead, and description.
                  </p>
                </div>

                {savedNotice && (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-[3px] bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Changes saved
                  </Badge>
                )}
              </div>

              <form onSubmit={handleSaveDetails} className="mt-6 space-y-5">
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-[8px] shadow-2xs",
                      AVATAR_COLORS[accentIdx],
                    )}
                  >
                    <Kanban className="h-7 w-7" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Project icon accent
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      {AVATAR_COLORS.map((cls, idx) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => setAccentIdx(idx)}
                          aria-label={`Select color ${idx + 1}`}
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full border transition-transform",
                            cls,
                            accentIdx === idx
                              ? "scale-110 ring-2 ring-[#0052CC] ring-offset-1"
                              : "border-slate-200 opacity-80 hover:opacity-100",
                          )}
                        >
                          {accentIdx === idx && <Check className="h-3 w-3" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                      Name <span className="text-rose-600">*</span>
                    </label>
                    <Input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-9 rounded-[3px] border-slate-300 text-[13px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                      Key <span className="text-rose-600">*</span>
                    </label>
                    <Input
                      required
                      maxLength={8}
                      value={keyCode}
                      onChange={(e) => setKeyCode(e.target.value.toUpperCase())}
                      className="h-9 rounded-[3px] border-slate-300 font-semibold text-[13px] uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                      Category
                    </label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="flex h-9 w-full items-center justify-between rounded-[3px] border border-slate-300 bg-white px-3 text-[13px] text-slate-800 hover:bg-slate-50"
                        >
                          <span>{category}</span>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-48">
                        {["Software", "Design", "Marketing", "Operations"].map(
                          (cat) => (
                            <DropdownMenuItem
                              key={cat}
                              onClick={() => setCategory(cat)}
                            >
                              {cat}
                            </DropdownMenuItem>
                          ),
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                      Project lead
                    </label>
                    <div className="flex h-9 items-center gap-2 rounded-[3px] border border-slate-300 bg-slate-50 px-3 text-[13px] text-slate-800">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                          SL
                        </AvatarFallback>
                      </Avatar>
                      <span>Sam Lee</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wide text-slate-600 uppercase">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the goals and scope of this project..."
                    className="w-full rounded-[3px] border border-slate-300 p-2.5 text-[13px] text-slate-800 focus:border-[#2684FF] focus:outline-none"
                  />
                </div>

                <div className="pt-1">
                  <Button
                    type="submit"
                    className="h-8 rounded-[3px] bg-[#0052CC] px-4 text-xs font-semibold text-white hover:bg-[#0747A6]"
                  >
                    Save changes
                  </Button>
                </div>
              </form>

              <div className="mt-10 rounded-[6px] border border-rose-200 bg-rose-50/40 p-4">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold text-rose-700">
                  <AlertTriangle className="h-4 w-4" />
                  Danger zone
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Archiving hides the project from active navigation; deleting
                  permanently removes all issues, boards, and attachments.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSavedNotice(true)}
                    className="h-8 gap-1.5 rounded-[3px] border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive project
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setConfirmDeleteText("");
                      setDeleteDialogOpen(true);
                    }}
                    className="h-8 gap-1.5 rounded-[3px] bg-[#DE350B] px-3 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete project
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeSection === "access" && (
            <div className="mt-4">
              <h1 className="text-xl font-semibold text-slate-900">Access</h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Control who can view, create, and manage work items in{" "}
                <strong className="capitalize">{name}</strong>.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    {
                      level: "Open",
                      title: "Open",
                      desc: "Anyone in your workspace can view and edit issues.",
                      icon: Globe,
                    },
                    {
                      level: "Limited",
                      title: "Limited",
                      desc: "Everyone can view, only invited members can edit.",
                      icon: Shield,
                    },
                    {
                      level: "Private",
                      title: "Private",
                      desc: "Only invited project members can access this project.",
                      icon: Lock,
                    },
                  ] as const
                ).map(({ level, title, desc, icon: Icon }) => {
                  const selected = accessLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setAccessLevel(level)}
                      className={cn(
                        "flex flex-col items-start rounded-[6px] border p-3.5 text-left transition-all",
                        selected
                          ? "border-[#0052CC] bg-[#E9F2FF]/50 ring-1 ring-[#0052CC]"
                          : "border-slate-200 bg-white hover:border-slate-300",
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <Icon
                          className={cn(
                            "h-4 w-4",
                            selected ? "text-[#0052CC]" : "text-slate-500",
                          )}
                        />
                        {selected && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0052CC] text-white">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 text-xs font-semibold text-slate-900">
                        {title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                        {desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={handleAddMember}
                className="mt-6 flex flex-wrap items-center gap-2 rounded-[6px] border border-slate-200 bg-[#FAFBFC] p-3"
              >
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Invite teammate by email..."
                  className="h-8 min-w-[220px] flex-1 rounded-[3px] border-slate-300 bg-white text-xs"
                />

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-[3px] border-slate-300 bg-white px-3 text-xs"
                    >
                      Role: {inviteRole}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(
                      ["Administrator", "Member", "Viewer"] as MemberRole[]
                    ).map((role) => (
                      <DropdownMenuItem
                        key={role}
                        onClick={() => setInviteRole(role)}
                      >
                        {role}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="submit"
                  size="sm"
                  className="h-8 gap-1 rounded-[3px] bg-[#0052CC] px-3 text-xs font-semibold text-white hover:bg-[#0747A6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add people
                </Button>
              </form>

              <div className="mt-4 overflow-hidden rounded-[6px] border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#FAFBFC] font-semibold text-slate-600">
                      <th className="px-4 py-2.5">Name</th>
                      <th className="px-4 py-2.5">Role</th>
                      <th className="w-16 px-4 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80">
                    {members.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="bg-[#172B4D] text-[10px] font-semibold text-white">
                                {member.initials}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {member.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                className="rounded-[3px] bg-[#F1F2F4] px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200/80"
                              >
                                {member.role}
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              {(
                                [
                                  "Administrator",
                                  "Member",
                                  "Viewer",
                                ] as MemberRole[]
                              ).map((role) => (
                                <DropdownMenuItem
                                  key={role}
                                  onClick={() =>
                                    handleRoleChange(member.id, role)
                                  }
                                >
                                  {role}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>

                        <td className="px-4 py-3 text-right">
                          {member.id !== "m-1" && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMember(member.id)}
                              aria-label="Remove member"
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === "features" && (
            <div className="mt-4">
              <h1 className="text-xl font-semibold text-slate-900">Features</h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Enable or disable project views to tailor the navigation bar for
                your team.
              </p>

              <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-[6px] border border-slate-200 bg-white">
                {features.map((feat) => (
                  <div
                    key={feat.key}
                    className="flex items-center justify-between gap-4 px-4 py-3.5"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-slate-900">
                        {feat.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {feat.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={feat.enabled}
                      onClick={() => toggleFeature(feat.key)}
                      className={cn(
                        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                        feat.enabled ? "bg-[#0052CC]" : "bg-slate-300",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform",
                          feat.enabled ? "translate-x-4.5" : "translate-x-1",
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="mt-4">
              <h1 className="text-xl font-semibold text-slate-900">
                Notifications
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose which project events send alerts to project members.
              </p>

              <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-[6px] border border-slate-200 bg-white">
                {(
                  [
                    {
                      key: "issueCreated",
                      title: "Work item created",
                      desc: "Notify leads and watchers when a new issue is added.",
                    },
                    {
                      key: "statusChanged",
                      title: "Status transitions",
                      desc: "Send updates when issues move between TO DO, CONCEPTING, DESIGN, or DONE.",
                    },
                    {
                      key: "commentAdded",
                      title: "New comments",
                      desc: "Notify issue reporters and assignees on new activity comments.",
                    },
                    {
                      key: "mentioned",
                      title: "@Mentions",
                      desc: "Alert teammates immediately when mentioned in descriptions or comments.",
                    },
                    {
                      key: "dailyDigest",
                      title: "Daily summary digest",
                      desc: "Deliver a morning rollup of overdue and upcoming items.",
                    },
                  ] as const
                ).map((item) => {
                  const enabled = notifications[item.key];
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 px-4 py-3.5"
                    >
                      <div>
                        <p className="text-[13px] font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.desc}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() =>
                          setNotifications((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }))
                        }
                        className={cn(
                          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                          enabled ? "bg-[#0052CC]" : "bg-slate-300",
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform",
                            enabled ? "translate-x-4.5" : "translate-x-1",
                          )}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === "columns" && (
            <BoardColumnsSettingsTab
              projectId={projectId}
              onLoadColumns={() => mockColumnRepo.getColumns(projectId)}
              onSaveColumns={(nextCols) =>
                mockColumnRepo.saveColumns(projectId, nextCols)
              }
            />
          )}
        </div>
      </main>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-rose-700">
              Delete project &ldquo;{name}&rdquo;?
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. Type{" "}
              <strong className="text-slate-900">{keyCode}</strong> to confirm
              permanent deletion.
            </DialogDescription>
          </DialogHeader>

          <Input
            autoFocus
            value={confirmDeleteText}
            onChange={(e) => setConfirmDeleteText(e.target.value)}
            placeholder={`Type ${keyCode} to confirm`}
            className="h-9 text-xs"
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={confirmDeleteText.trim().toUpperCase() !== keyCode}
              onClick={handleDeleteProject}
              className="bg-[#DE350B] text-white hover:bg-rose-700 disabled:opacity-40"
            >
              Delete permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
