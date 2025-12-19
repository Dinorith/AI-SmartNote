import { createBrowserRouter } from "react-router";
import { Dashboard } from "./pages/Dashboard";
import { AddNote } from "./pages/AddNote";
import { EditNote } from "./pages/EditNote";
import { NoteDetail } from "./pages/NoteDetail";
import { Search } from "./pages/Search";
import { Settings } from "./pages/Settings";
import { Layout } from "./components/Layout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "add-note", Component: AddNote },
      { path: "edit-note/:id", Component: EditNote },
      { path: "note/:id", Component: NoteDetail },
      { path: "search", Component: Search },
      { path: "settings", Component: Settings },
    ],
  },
]);
