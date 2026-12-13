"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { container } from "@/infrastructure/config/container";
import { Button } from "@/presentation/components/ui/button";
import { APP_ROUTES } from "@/shared/constants/routes";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await container.repositories.auth.register({ fullName, email, password });
    router.push(APP_ROUTES.LOGIN);
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl border bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-bold text-slate-900">Đăng ký tài khoản</h1>
        <input
          required
          placeholder="Họ và tên"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <input
          type="password"
          required
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        <Button type="submit" className="w-full">
          Tạo tài khoản
        </Button>
      </form>
    </main>
  );
}
