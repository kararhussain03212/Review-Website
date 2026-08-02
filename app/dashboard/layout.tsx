import { Suspense } from "react";
import type { Metadata } from "next";
import { Sidebar } from "@/components/dashboard/shell/Sidebar";
import { Header } from "@/components/dashboard/shell/Header";
import { MobileNav } from "@/components/dashboard/shell/MobileNav";
import { RequireAuth } from "@/components/auth/RequireAuth";

export const metadata: Metadata = {
  title: "Dashboard — ReviewHub",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <RequireAuth>
        <div className="flex min-h-dvh w-full bg-muted/30">
          <Sidebar />
          <MobileNav />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">{children}</main>
          </div>
        </div>
      </RequireAuth>
    </Suspense>
  );
}
