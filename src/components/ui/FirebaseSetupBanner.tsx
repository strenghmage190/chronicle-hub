"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export function FirebaseSetupBanner() {
  return (
    <div className="rounded-xl border border-amber-600/40 bg-amber-950/30 p-4 text-sm text-amber-100">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div className="space-y-1.5">
          <p className="font-semibold text-amber-200">
            O acesso à conta está indisponível
          </p>
          <p className="text-xs leading-relaxed text-amber-100/80">
            Tente de novo mais tarde ou explore uma mesa de exemplo sem criar uma conta.
          </p>
          <Link className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="/tutorial">
            Abrir tutorial
          </Link>
        </div>
      </div>
    </div>
  );
}
