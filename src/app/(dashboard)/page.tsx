"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Project } from "@/domain/entities/project.entity";
import { container } from "@/infrastructure/config/container";
import { APP_ROUTES } from "@/shared/constants/routes";

export default function DashboardOverviewPage() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    container.useCases.getProjects.execute().then(setProjects);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tổng quan công việc</h1>
        <p className="text-sm text-slate-500">Chọn dự án để quản lý task, phân công và theo dõi tiến độ.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={APP_ROUTES.PROJECT_BOARD(project.id)}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400"
          >
            <div className="text-xs font-bold text-blue-600">{project.key}</div>
            <h2 className="mt-1 text-base font-semibold text-slate-900">{project.name}</h2>
            <p className="mt-1 text-xs text-slate-500">{project.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
