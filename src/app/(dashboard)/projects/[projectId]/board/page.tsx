"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Project } from "@/domain/entities/project.entity";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { CreateTaskInput } from "@/domain/repositories/task.repository";
import { useBoardTasks } from "@/presentation/hooks/useBoardTasks";
import { useAuth } from "@/presentation/hooks/useAuth";
import { ProjectBoardHomeView } from "@/presentation/components/workspace/ProjectBoardHomeView";
import { container } from "@/infrastructure/config/container";
import { APP_ROUTES } from "@/shared/constants/routes";

export default function ProjectBoardPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = React.use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { allTasks, assignees, createTask, assignTask, moveTaskStatus } = useBoardTasks(projectId);
  const [projects, setProjects] = React.useState<Project[]>([]);

  React.useEffect(() => {
    container.useCases.getProjects.execute().then(setProjects).catch(() => {});
  }, []);

  const currentProject: Project = projects.find((p) => p.id === projectId) ?? {
    id: projectId,
    key: "LP",
    name: "Landing page",
    description: "",
    ownerId: "",
    memberIds: [],
    createdAt: "",
    updatedAt: "",
  };

  const handleCreate = async (
    input: Omit<CreateTaskInput, "projectId">,
    initialStatus?: TaskStatus
  ) => {
    const created = await createTask(input);
    if (initialStatus && initialStatus !== created.status) {
      await moveTaskStatus(created, initialStatus);
    }
  };

  return (
    <ProjectBoardHomeView
      project={currentProject}
      projects={projects.length ? projects : [currentProject]}
      tasks={allTasks}
      assignees={assignees}
      userName={user?.fullName || "HP"}
      onSelectProject={(id) => router.push(APP_ROUTES.PROJECT_BOARD(id))}
      onNewProjectClick={() => router.push("/onboarding")}
      onCreateTask={handleCreate}
      onAssignTask={async (taskId, assigneeId) => {
        await assignTask(taskId, assigneeId);
      }}
      onMoveTask={async (task, nextStatus) => {
        await moveTaskStatus(task, nextStatus);
      }}
    />
  );
}
