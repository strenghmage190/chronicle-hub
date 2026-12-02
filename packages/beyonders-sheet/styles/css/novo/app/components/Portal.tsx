import { type ReactNode } from "react";
import ReactDOM from "react-dom";

type PortalProps = {
  children: ReactNode;
};

function Portal({ children }: PortalProps) {
  if (typeof document === "undefined") {
    return <>{children}</>;
  }

  return ReactDOM.createPortal(children, document.querySelector(".beyonders-sheet") ?? document.body);
}

export default Portal;
