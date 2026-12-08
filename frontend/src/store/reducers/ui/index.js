import { UI } from "../../utilities.js";
import { KEYS, readValue } from "../../../services/api/index.js";

/* Sidebar state is restored from storage when the store is created. */
const saved = readValue(KEYS.ui, null);

const initialState = {
  toast: null,
  sidebarOpen: false,
  sidebarCollapsed: Boolean(saved && saved.sidebarCollapsed),
};

export default function uiReducer(state = initialState, action) {
  switch (action.type) {
    case UI.SHOWTOAST:
      return {
        ...state,
        toast: {
          id: (action.payload && action.payload.id) || `toast-${Date.now()}`,
          message: (action.payload && action.payload.message) || "",
          tone: (action.payload && action.payload.tone) || "success",
        },
      };
    case UI.HIDETOAST:
      return { ...state, toast: null };

    case UI.TOGGLESIDEBAR:
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case UI.OPENSIDEBAR:
      return { ...state, sidebarOpen: true };
    case UI.CLOSESIDEBAR:
      return { ...state, sidebarOpen: false };

    case UI.SETSIDEBARCOLLAPSED:
      return { ...state, sidebarCollapsed: Boolean(action.payload) };
    case UI.TOGGLESIDEBARCOLLAPSED:
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };

    default:
      return state;
  }
}
