"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { container } from "@/infrastructure/config/container";
import { SiteSetupStep } from "@/presentation/components/onboarding/SiteSetupStep";
import { TemplateSelectStep } from "@/presentation/components/onboarding/TemplateSelectStep";
import { WorkTypeStep } from "@/presentation/components/onboarding/WorkTypeStep";
import { CreateProjectForm } from "@/presentation/components/projects/CreateProjectForm";
import { APP_ROUTES } from "@/shared/constants/routes";

type OnboardingStep = "site" | "work" | "template" | "create-project";

const VALID_STEPS: OnboardingStep[] = [
  "site",
  "work",
  "template",
  "create-project",
];

function OnboardingFlowContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawStep = searchParams.get("step") as OnboardingStep | null;
  const step: OnboardingStep =
    rawStep && VALID_STEPS.includes(rawStep) ? rawStep : "site";

  const [workType, setWorkType] = React.useState<string>("Design");
  const [templateId, setTemplateId] =
    React.useState<string>("web-design-process");

  const goToStep = (nextStep: OnboardingStep) => {
    router.push(`/onboarding?step=${nextStep}`);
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

  if (step === "site") {
    return <SiteSetupStep onContinue={() => goToStep("work")} />;
  }

  if (step === "work") {
    return (
      <WorkTypeStep
        selected={workType}
        onSelect={(selectedWork) => {
          setWorkType(selectedWork);
          goToStep("template");
        }}
      />
    );
  }

  if (step === "template") {
    return (
      <TemplateSelectStep
        defaultTemplateId={templateId}
        onBack={() => goToStep("work")}
        onContinue={(tpl) => {
          setTemplateId(tpl);
          goToStep("create-project");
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
      onBack={() => goToStep("template")}
      onSubmit={handleCreateProject}
    />
  );
}

export default function OnboardingFlowPage() {
  return (
    <React.Suspense fallback={null}>
      <OnboardingFlowContent />
    </React.Suspense>
  );
}
