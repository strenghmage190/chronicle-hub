"use client";

import { AlertTriangle } from "lucide-react";

export function FirebaseSetupBanner() {
  return (
    <div className="rounded-xl border border-amber-600/40 bg-amber-950/30 p-4 text-sm text-amber-100">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div className="space-y-1.5">
          <p className="font-semibold text-amber-200">
            Firebase ainda não conectado neste ambiente
          </p>
          <p className="text-xs leading-relaxed text-amber-100/80">
            Copie <code className="rounded bg-black/50 px-1.5 py-0.5">.env.example</code> para{" "}
            <code className="rounded bg-black/50 px-1.5 py-0.5">.env.local</code> e preencha as
            chaves do seu projeto Firebase (<code className="rounded bg-black/50 px-1">NEXT_PUBLIC_FIREBASE_*</code>)
            ou faça login via <code className="rounded bg-black/50 px-1">firebase login</code> para
            provisionar automaticamente Auth + Firestore.
          </p>
        </div>
      </div>
    </div>
  );
}
