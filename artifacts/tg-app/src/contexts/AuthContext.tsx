import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuthTelegram, useGetMe } from "@workspace/api-client-react";
import type { User } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refetchUser: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  refetchUser: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const authMutation = useAuthTelegram();

  useEffect(() => {
    const existingToken = localStorage.getItem("auth_token");
    if (existingToken) {
      setIsAuthReady(true);
      return;
    }

    // Get referral code from start param if any
    let referralCode: string | null = null;
    try {
      const startParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
      if (startParam) referralCode = startParam;
    } catch {
      // ignore
    }

    const initData = window.Telegram?.WebApp?.initData ?? "";

    authMutation.mutate(
      { data: { initData, referralCode: referralCode ?? undefined } },
      {
        onSuccess: (data) => {
          localStorage.setItem("auth_token", data.token);
          setIsAuthReady(true);
        },
        onError: () => {
          // Still mark ready so app doesn't hang
          setIsAuthReady(true);
        },
      },
    );
  }, []);

  const { data: user, isLoading: userLoading, refetch } = useGetMe({
    query: { enabled: isAuthReady },
  });

  const isLoading = !isAuthReady || (isAuthReady && userLoading);

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        isAuthenticated: !!user,
        refetchUser: refetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

// Augment window type for Telegram
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;
        initDataUnsafe: {
          start_param?: string;
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            photo_url?: string;
          };
        };
        close: () => void;
        expand: () => void;
        ready: () => void;
        HapticFeedback?: {
          impactOccurred: (style: string) => void;
          notificationOccurred: (type: string) => void;
        };
      };
    };
  }
}
