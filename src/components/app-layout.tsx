// src/components/app-layout.tsx
"use client";

import { useEffect, useState } from "react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    // Render a placeholder or null on the server to avoid hydration mismatch
    return null;
  }

  return <>{children}</>;
}
