"use client";

import React, { useState } from "react";
import { container } from "@/infrastructure/config/container";
import { Button } from "@/presentation/components/ui/button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await container.repositories.auth.forgotPassword(email);
    setSent(true);
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl border bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-bold text-slate-900">Quên mật khẩu</h1>
        {sent ? (
          <p className="text-sm text-emerald-600">
            Đã gửi hướng dẫn đặt lại mật khẩu qua email.
          </p>
        ) : (
          <>
            <input
              type="email"
              required
              placeholder="Nhập email đăng ký"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
            <Button type="submit" className="w-full">
              Gửi yêu cầu
            </Button>
          </>
        )}
      </form>
    </main>
  );
}
