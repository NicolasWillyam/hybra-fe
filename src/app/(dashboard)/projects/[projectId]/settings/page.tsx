"use client";

import { use } from "react";

export default function ProjectSettingsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);

  return (
    <div className="space-y-2 rounded-lg border bg-white p-6">
      <h1 className="text-lg font-bold">Cấu hình dự án ({projectId})</h1>
      <p className="text-sm text-slate-500">Quản lý thành viên và phân quyền trong phạm vi dự án.</p>
    </div>
  );
}
