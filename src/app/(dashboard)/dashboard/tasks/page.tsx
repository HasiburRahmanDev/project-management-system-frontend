import type { Metadata } from "next";
import { MyTasksView } from "@/components/tasks/my-tasks-view";

export const metadata: Metadata = { title: "My tasks" };

export default function MyTasksPage() {
  return <MyTasksView />;
}
