import { createPortal } from "react-dom";
import { useRef, useState, type ReactNode } from "react";
import { GalleryViewer } from "./GalleryViewer";

export function WikiImagePreview({
  url,
  caption,
  children,
}: {
  url: string;
  caption: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const preview = useRef<HTMLSpanElement>(null);
  const hide = () => preview.current?.hidePopover?.();
  function show(button: HTMLButtonElement) {
    const box = preview.current;
    if (!box?.showPopover || !window.matchMedia("(hover:hover)").matches)
      return;
    const rect = button.getBoundingClientRect();
    box.showPopover();
    box.style.left =
      Math.max(
        8,
        rect.right + box.offsetWidth + 12 < window.innerWidth
          ? rect.right + 6
          : rect.left - box.offsetWidth - 6,
      ) + "px";
    box.style.top =
      Math.max(
        8,
        Math.min(rect.top, window.innerHeight - box.offsetHeight - 8),
      ) + "px";
  }
  return (
    <>
      <button
        type="button"
        className="block size-full min-h-11 cursor-zoom-in overflow-hidden"
        aria-label={"Ampliar " + caption}
        onMouseEnter={(e) => show(e.currentTarget)}
        onMouseLeave={hide}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) show(e.currentTarget);
        }}
        onBlur={hide}
        onKeyDown={(e) => {
          if (e.key === "Escape") hide();
        }}
        onClick={() => {
          hide();
          setOpen(true);
        }}
      >
        {children}
      </button>
      <span
        aria-hidden
        ref={preview}
        popover="manual"
        className="pointer-events-none fixed inset-auto m-0 size-60 max-h-[50dvh] max-w-[44vw] border border-[var(--border)] bg-[var(--bg-surface)] p-1 shadow-xl"
      >
        <img
          src={url}
          loading="lazy"
          alt=""
          className="size-full object-contain"
        />
      </span>
      {open &&
        createPortal(
          <GalleryViewer
            images={[{ id: "preview", url, caption }]}
            id="preview"
            select={() => {}}
            close={() => setOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}
