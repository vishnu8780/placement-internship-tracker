import { type ReactNode, createContext, useContext } from "react";
import type { UserRole } from "../backend.d";
import { useIsAdmin, useUserRole } from "../hooks/useQueries";

interface AuthContextValue {
  isAdmin: boolean;
  role: UserRole | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  isAdmin: false,
  role: null,
  isLoading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: isAdmin = false, isLoading: adminLoading } = useIsAdmin();
  const { data: role = null, isLoading: roleLoading } = useUserRole();

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        role: role as UserRole | null,
        isLoading: adminLoading || roleLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
