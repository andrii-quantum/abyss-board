import { useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { Kanban, Menu } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { BoardFormModal } from "@/features/boards/BoardFormModal";
import { useStore } from "@/app/store";
import { useToast } from "@/hooks/useToast";

/** Context exposed to routed pages so they can open the global "create board" modal. */
export interface LayoutContext {
  openCreateBoard: () => void;
}

export function useLayout(): LayoutContext {
  return useOutletContext<LayoutContext>();
}

export function AppLayout() {
  const { state, actions } = useStore();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const workspace = Object.values(state.workspaces)[0];

  const context: LayoutContext = {
    openCreateBoard: () => setCreateOpen(true),
  };

  return (
    <div className="flex h-full">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onCreateBoard={() => setCreateOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Kanban className="h-4 w-4" />
            </span>
            <span className="font-extrabold tracking-tight text-slate-900 dark:text-white">
              Abyss Board
            </span>
          </span>
        </div>

        <main className="min-h-0 flex-1 overflow-hidden">
          <Outlet context={context} />
        </main>
      </div>

      {workspace && (
        <BoardFormModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSubmit={(values) => {
            actions.addBoard({
              title: values.title,
              description: values.description,
              cover: values.cover,
              workspaceId: workspace.id,
            });
            toast.success("Board created");
          }}
        />
      )}
    </div>
  );
}
