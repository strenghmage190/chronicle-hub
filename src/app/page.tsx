"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";

export default function HomePage() {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isConfigured || !user) {
      router.replace("/login");
    } else {
      router.replace("/campaigns");
    }
  }, [user, loading, isConfigured, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#8a0303] border-t-transparent" />
        <p className="font-display text-sm tracking-widest text-zinc-400 uppercase">
          Despertando na Noite...
        </p>
      </div>
    </div>
  );
}
