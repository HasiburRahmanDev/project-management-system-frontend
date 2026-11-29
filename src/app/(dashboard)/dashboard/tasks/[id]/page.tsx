import type { Metadata } from "next";
import { TaskDetailView } from "@/components/tasks/task-detail-view";

export const metadata: Metadata = { title: "Task" };

export default async function TaskPage({
  params,
}: PageProps<"/dashboard/tasks/[id]">) {
  const { id } = await params;
  return <TaskDetailView id={id} />;
}
