import { Outlet } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { AuthProvider } from "../../context/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useUserProfile } from "../../hooks/useQueries";
import { LoginPage } from "../../pages/LoginPage";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppLayout() {
  const [, setSearchQuery] = useState("");
  const { data: profile } = useUserProfile();
  const userName = profile?.name ?? "Maya Sharma";
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!identity) {
    return (
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar — hidden on mobile, shown on md+ */}
        <div className="hidden md:flex">
          <Sidebar />
        </div>

        {/* Main area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <TopBar userName={userName} onSearch={setSearchQuery} />
          <main className="flex-1 overflow-y-auto bg-background">
            <Outlet />
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
