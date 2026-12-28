import { createContext } from "react";

// The desk and its portalled dialogs share the preferences of this campaign view.
export const OrdemAppearance = createContext({
  dark: false, focus: false,
  togglePaper: () => {}, toggleFocus: () => {},
});
