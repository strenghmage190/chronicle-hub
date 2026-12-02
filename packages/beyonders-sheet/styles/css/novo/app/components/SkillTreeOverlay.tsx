import { type ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import "./skilltree-overlay.css";

type SkillTreeOverlayProps = {
  children: ReactNode;
  onClose: () => void;
};

export function SkillTreeOverlay({ children, onClose }: SkillTreeOverlayProps) {
  useEffect(() => {
    const sheet = document.querySelector(".beyonders-sheet");
    sheet?.classList.add("skill-tree-open");

    return () => {
      sheet?.classList.remove("skill-tree-open");
    };
  }, []);

  return (
    <div
      className="skill-tree-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="cosmic-bg">
        <div className="stars-layer stars-layer-1" />
        <div className="stars-layer stars-layer-2" />
        <div className="stars-layer stars-layer-3" />
        <div className="nebula-layer" />
        <div className="shooting-star shooting-star-1" />
        <div className="shooting-star shooting-star-2" />
        <div className="shooting-star shooting-star-3" />
      </div>
      <div
        className="skill-tree-overlay__shell"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="skill-tree-overlay__close"
          onClick={onClose}
          aria-label="Fechar Skill Tree"
          title="Fechar"
        >
          <X className="skill-tree-overlay__close-icon" />
        </button>

        <div className="skill-tree-overlay__content">
          {children}
        </div>
      </div>
    </div>
  );
}

export default SkillTreeOverlay;
