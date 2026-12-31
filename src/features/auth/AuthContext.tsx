import { useEffect, useState, type ReactNode, useCallback, useMemo } from "react";
import { fetchCurrentUser } from "../../api/authApi";
import type { User } from "../../types/api";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Chỉ cần chờ /api/users/me khi đã có token; không có token thì xong ngay từ đầu
  const [isLoading, setIsLoading] = useState(() => localStorage.getItem("accessToken") !== null);

  // Lúc load lại trang: nếu đã có token trong localStorage, gọi /api/users/me để
  // xác nhận token còn hợp lệ và lấy lại thông tin user — quan trọng để test OAuth
  // vì sau khi Google redirect về, trang sẽ reload và mất state React trong bộ nhớ.
  useEffect(() => {
    if (!localStorage.getItem("accessToken")) return;
    fetchCurrentUser()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const setSession = useCallback((accessToken: string, refreshToken: string, user: User) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    setUser(user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, setSession, logout }),
    [user, isLoading, setSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
