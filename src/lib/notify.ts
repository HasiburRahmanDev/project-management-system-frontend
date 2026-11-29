import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api-client";

export const notify = {
  success: (title: string, description?: string) =>
    toast.add({ title, description, type: "success" }),
  error: (title: string, error?: unknown) =>
    toast.add({
      title,
      description: error === undefined ? undefined : getErrorMessage(error),
      type: "error",
    }),
};
