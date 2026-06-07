import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { StoreProvider } from "./store";
import { ThemeProvider } from "@/hooks/useTheme";
import { ToastProvider } from "@/hooks/useToast";
import { ConfirmProvider } from "@/hooks/useConfirm";

export function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <ToastProvider>
          <ConfirmProvider>
            <RouterProvider router={router} />
          </ConfirmProvider>
        </ToastProvider>
      </StoreProvider>
    </ThemeProvider>
  );
}
