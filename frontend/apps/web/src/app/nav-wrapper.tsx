"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AppNav } from "@/app/components/app-nav";
import { useAppState } from "@/app/context";

export function NavWrapper() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { onboarded } = useAppState();

  useEffect(() => {
    setMounted(true);
  }, []);

  const showNav = mounted && onboarded && pathname !== "/" && pathname !== "/analysis";

  if (!showNav) return null;

  return <AppNav />;
}
