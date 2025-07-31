// src/components/app-layout.tsx
"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { useEffect, useState } from "react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Prevent hydration mismatch by only rendering on the client
  if (!isMounted) {
    return null;
  }

  return <>{children}</>;
}
