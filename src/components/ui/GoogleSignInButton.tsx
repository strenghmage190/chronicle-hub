import type { ComponentProps } from "react";

export function GoogleSignInButton({ pending, ...props }: {
  pending: boolean;
} & Pick<ComponentProps<"button">, "onClick" | "disabled">) {
  return (
    <button
      {...props}
      type="button"
      className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-control)] border border-[#8e918f] bg-[#131314] px-3 text-sm font-medium text-[#e3e3e3] transition-colors enabled:hover:bg-[#242426] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.79 7.18l7.73 6C44.39 38.02 46.98 31.86 46.98 24.55Z" />
        <path fill="#FBBC05" d="M10.53 28.59a14.9 14.9 0 0 1 0-9.18l-7.98-6.19a24.06 24.06 0 0 0 0 21.56Z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6C30 37.64 27.23 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
      </svg>
      {pending ? "Aguardando o Google…" : "Continuar com Google"}
    </button>
  );
}
