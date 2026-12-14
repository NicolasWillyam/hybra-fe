"use client";

import { useAuth } from "@/presentation/hooks/useAuth";

export default function ProfileSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-xl space-y-3 rounded-lg border bg-white p-6">
      <h1 className="text-lg font-bold">Hồ sơ cá nhân</h1>
      <p className="text-sm text-slate-600">Họ tên: {user?.fullName ?? "Chưa đăng nhập"}</p>
      <p className="text-sm text-slate-600">Email: {user?.email ?? "-"}</p>
    </div>
  );
}
