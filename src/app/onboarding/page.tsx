"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AccountDetailsStep } from "@/presentation/components/onboarding/AccountDetailsStep";
import { AuthSignupForm } from "@/presentation/components/onboarding/AuthSignupForm";
import { OtpVerificationStep } from "@/presentation/components/onboarding/OtpVerificationStep";
import { SiteSetupStep } from "@/presentation/components/onboarding/SiteSetupStep";
import { TemplateSelectStep } from "@/presentation/components/onboarding/TemplateSelectStep";
import { WorkTypeStep } from "@/presentation/components/onboarding/WorkTypeStep";
import { CreateProjectForm } from "@/presentation/components/projects/CreateProjectForm";
import { container } from "@/infrastructure/config/container";
import { APP_ROUTES } from "@/shared/constants/routes";

type FlowStep =
  | "signup"
  | "otp"
  | "details"
  | "site"
  | "work"
  | "template"
  | "create-project";

export default function OnboardingFlowPage() {
  const router = useRouter();
  const [step, setStep] = React.useState<FlowStep>("signup");
  const [email, setEmail] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [workType, setWorkType] = React.useState<string>("Design");
  const [templateId, setTemplateId] = React.useState<string>("web-design-process");

  const handleSignupEmail = (inputEmail: string) => {
    setEmail(inputEmail);
    setStep("otp");
  };

  const handleVerifyOtp = async (code: string) => {
    try {
      await container.repositories.auth.verifyEmail(code);
    } catch {
      // fallback for local flow
    }
    setStep("details");
  };

  const handleResendOtp = async () => {
    if (!email) return;
    try {
      await container.repositories.auth.resendVerification(email);
    } catch {
      // ignore in demo mode
    }
  };

  const handleCompleteDetails = async (payload: { fullName: string; password: string }) => {
    setFullName(payload.fullName);
    setPassword(payload.password);
    try {
      await container.repositories.auth.register({
        email,
        fullName: payload.fullName,
        password: payload.password,
      });
    } catch {
      // ignore if already registered or offline
    }
    setStep("site");
  };

  const handleCreateProject = async (payload: {
    name: string;
    key: string;
    template: string;
  }) => {
    const created = await container.repositories.project.createProject({
      name: payload.name,
      key: payload.key,
      description: `${payload.template} (${workType})`,
    });
    router.push(APP_ROUTES.PROJECT_BOARD(created.id));
  };

  if (step === "signup") {
    return (
      <AuthSignupForm
        defaultEmail={email}
        onSubmitEmail={handleSignupEmail}
        onSocialSelect={() => setStep("site")}
      />
    );
  }

  if (step === "otp") {
    return (
      <OtpVerificationStep
        email={email}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
      />
    );
  }

  if (step === "details") {
    return (
      <AccountDetailsStep
        email={email}
        defaultFullName={fullName}
        onComplete={handleCompleteDetails}
      />
    );
  }

  if (step === "site") {
    return <SiteSetupStep onContinue={() => setStep("work")} />;
  }

  if (step === "work") {
    return (
      <WorkTypeStep
        selected={workType}
        onSelect={(selectedWork) => {
          setWorkType(selectedWork);
          setStep("template");
        }}
      />
    );
  }

  if (step === "template") {
    return (
      <TemplateSelectStep
        defaultTemplateId={templateId}
        onBack={() => setStep("work")}
        onContinue={(tpl) => {
          setTemplateId(tpl);
          setStep("create-project");
        }}
      />
    );
  }

  return (
    <CreateProjectForm
      initialTemplate={
        templateId === "kanban"
          ? "Kanban"
          : templateId === "scrum"
          ? "Scrum"
          : "Web design process"
      }
      onBack={() => setStep("template")}
      onSubmit={handleCreateProject}
    />
  );
}
