"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Project } from "@/domain/entities/project.entity";
import { container } from "@/infrastructure/config/container";
import { APP_ROUTES } from "@/shared/constants/routes";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    container.useCases.getProjects.execute().then(setProjects);
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Danh sách dự án</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.map((p) => (
          <div key={p.id} className="rounded-lg border bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-600">{p.key}</span>
              <div className="space-x-3 text-xs font-medium">
                <Link href={APP_ROUTES.PROJECT_BOARD(p.id)} className="text-blue-600 hover:underline">
                  Board
                </Link>
                <Link href={APP_ROUTES.PROJECT_LIST(p.id)} className="text-slate-600 hover:underline">
                  List
                </Link>
                <Link href={APP_ROUTES.PROJECT_SETTINGS(p.id)} className="text-slate-600 hover:underline">
                  Settings
                </Link>
              </div>
            </div>
            <h2 className="mt-1 font-semibold">{p.name}</h2>
            <p className="text-xs text-slate-500">{p.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
