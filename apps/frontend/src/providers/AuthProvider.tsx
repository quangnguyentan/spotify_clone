"use client";
import { axiosInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatStore } from "@/stores/useChatStore";
import { useAuth, useUser } from "@clerk/clerk-react";
import { Loader } from "lucide-react";
import { useEffect, useState } from "react";

const updateApiToken = (token: string | null) => {
  if (token)
    axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete axiosInstance.defaults.headers.common["Authorization"];
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { getToken, userId, isLoaded: isAuthLoaded } = useAuth();
  const { user, isLoaded: isUserLoaded } = useUser();
  const [loading, setLoading] = useState(true);
  const { checkAdminStatus } = useAuthStore();
  const { initSocket, disconnectSocket } = useChatStore();

  useEffect(() => {
    let isActive = true;
    if (!isAuthLoaded || !isUserLoaded) {
      return;
    }

    const initializeAuth = async () => {
      try {
        const token = await getToken();
        if (!isActive) return;
        updateApiToken(token);

        if (token && userId) {
          if (user) {
            try {
              await axiosInstance.post("/auth/callback", {
                fullName: user.fullName ?? user.username ?? "Spotify User",
                imageUrl: user.imageUrl,
              });
            } catch {
              console.error("Failed to sync authenticated user.");
            }
          }
          await checkAdminStatus();
          if (isActive) initSocket(userId);
        } else {
          disconnectSocket();
        }
      } catch {
        console.error("Unable to initialize authentication.");
        updateApiToken(null);
        disconnectSocket();
      } finally {
        if (isActive) setLoading(false);
      }
    };

    void initializeAuth();

    return () => {
      isActive = false;
      disconnectSocket();
    };
  }, [
    getToken,
    userId,
    user?.fullName,
    user?.imageUrl,
    user?.username,
    isAuthLoaded,
    isUserLoaded,
    checkAdminStatus,
    initSocket,
    disconnectSocket,
  ]);

  if (loading)
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader className="size-8 text-emerald-500 animate-spin" />
      </div>
    );

  return <>{children}</>;
};
export default AuthProvider;
