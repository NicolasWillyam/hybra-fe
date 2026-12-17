"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoginView } from "@/presentation/components/auth/LoginView";
import { useAuth } from "@/presentation/hooks/useAuth";
import { container } from "@/infrastructure/config/container";
import { APP_ROUTES } from "@/shared/constants/routes";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const redirectAfterLogin = React.useCallback(async () => {
    try {
      const projects = await container.useCases.getProjects.execute();
      if (Array.isArray(projects) && projects.length > 0) {
        router.push(APP_ROUTES.PROJECT_BOARD(projects[0].id));
        return;
      }
    } catch {
      // fallback to onboarding when no project exists or fetching projects fails
    }
    router.push("/onboarding");
  }, [router]);

  const handleLoginSubmit = React.useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      await login({ email, password });
      await redirectAfterLogin();
    },
    [login, redirectAfterLogin],
  );

  return (
    <LoginView
      onLoginSubmit={handleLoginSubmit}
      onSocialLogin={async () => {
        await redirectAfterLogin();
      }}
    />
  );
}
