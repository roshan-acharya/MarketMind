"use client";

import { Landing } from "@/app/screens/landing";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  return <Landing onStart={() => router.push("/profile")} />;
}
