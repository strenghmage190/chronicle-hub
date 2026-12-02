import { useEffect, useRef } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { CAMPAIGN_THEMES } from "@/lib/systems/catalog";

export function GroupImageEditor({ value, onChange, focus, disabled, onUploadingChange }: {
  value: string | null;
  onChange: (image: string | null) => void;
  focus: boolean;
  disabled: boolean;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) heading.current?.focus();
  }, [focus]);

  return (
    <section aria-labelledby="group-image-heading" className="rpg-panel space-y-4 p-5">
      <h2 ref={heading} tabIndex={-1} id="group-image-heading" className="font-display text-xl">Imagem desta ficha</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {CAMPAIGN_THEMES.map((theme) => (
          <button type="button" key={theme.id} disabled={disabled} aria-pressed={value === theme.defaultBackdrop}
            onClick={() => onChange(theme.defaultBackdrop)}
            className="overflow-hidden rounded-md border border-[var(--border)] text-left aria-pressed:ring-2 aria-pressed:ring-[var(--accent)]">
            <img src={theme.defaultBackdrop} alt="" className="aspect-[3/1] w-full object-cover" />
            <span className="block px-2 py-1 text-xs">{theme.name}</span>
          </button>
        ))}
      </div>
      <ImageUpload value={value} onChange={onChange} disabled={disabled} onUploadingChange={onUploadingChange}
        label="Imagem personalizada" aspect={3} />
    </section>
  );
}
