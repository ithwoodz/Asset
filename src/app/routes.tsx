import { createBrowserRouter, Navigate } from "react-router";
import { Root } from "./components/Root";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Dashboard } from "./components/Dashboard";
import { AssetList } from "./components/AssetList";
import { AssetDetail } from "./components/AssetDetail";
import { TicketList } from "./components/TicketList";
import { TicketDetail } from "./components/TicketDetail";
import { UserManagement } from "./components/UserManagement";
import { NotFound } from "./components/NotFound";

export const router = createBrowserRouter([
  { path: "/login", Component: Login },
  { path: "/signup", Component: Signup },
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: "assets", Component: AssetList },
      { path: "assets/:id", Component: AssetDetail },
      { path: "tickets", Component: TicketList },
      { path: "tickets/:id", Component: TicketDetail },
      { path: "users", Component: UserManagement },
      { path: "*", Component: NotFound },
    ],
  },
]);
