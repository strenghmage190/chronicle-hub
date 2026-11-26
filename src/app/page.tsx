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
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          Carregando Chronicle Hub...
        </p>
      </div>
    </div>
  );
}
