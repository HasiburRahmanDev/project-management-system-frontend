"use client";

import { type ReactNode, useEffect } from "react";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useUIStore } from "@/store/ui.store";
import GoogleAuthProvider from "./google-auth.provider";
import QueryProvider from "./query.provider";

export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    useUIStore.persist.rehydrate();
  }, []);

  return (
    <GoogleAuthProvider>
      <QueryProvider>
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </QueryProvider>
    </GoogleAuthProvider>
  );
}
