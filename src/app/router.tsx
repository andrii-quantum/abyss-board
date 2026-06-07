import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./AppLayout";
import { Dashboard } from "@/pages/Dashboard";
import { Board } from "@/pages/Board";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/board/:boardId", element: <Board /> },
      // Any unknown route redirects to the dashboard.
      { path: "*", element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);
