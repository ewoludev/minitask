import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { ToastProvider } from "./Toast";

interface AppLayoutProps {
  user: { id: string; name: string; email: string };
  title?: string;
  children: ReactNode;
}

export function AppLayout({ user, title = "Board", children }: AppLayoutProps) {
  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden bg-[#F8F9FC]">
        <Sidebar user={user} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header title={title} user={user} />
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
