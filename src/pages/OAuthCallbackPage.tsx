import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchCurrentUser } from "../api/authApi";
import { useAuth } from "../features/auth/AuthContext";

// Backend (Spring Security success handler) cần redirect về đúng route này, ví dụ:
// http://localhost:5173/oauth/callback?accessToken=xxx&refreshToken=yyy
//
// Nếu bạn cấu hình backend trả token theo cách khác (ví dụ set cookie thay vì query
// param), sửa lại logic đọc token ở đây cho khớp.
export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [fetchError, setFetchError] = useState<string | null>(null);

  const accessToken = searchParams.get("accessToken");
  const refreshToken = searchParams.get("refreshToken");
  const errorParam = searchParams.get("error");

  // Lỗi từ query param tính thẳng lúc render, không cần lưu vào state
  let paramError: string | null = null;
  if (errorParam) {
    paramError = `Backend trả lỗi: ${errorParam}`;
  } else if (!accessToken || !refreshToken) {
    paramError =
      "Không nhận được token từ backend. Kiểm tra lại success handler ở Spring Security.";
  }
  const error = paramError ?? fetchError;

  useEffect(() => {
    if (errorParam || !accessToken || !refreshToken) return;

    localStorage.setItem("accessToken", accessToken);
    fetchCurrentUser()
      .then((user) => {
        setSession(accessToken, refreshToken, user);
        navigate("/", { replace: true });
      })
      .catch((err) => {
        console.error(err);
        setFetchError(
          "Token nhận được nhưng gọi /api/users/me thất bại — xem console để biết chi tiết.",
        );
      });
  }, [accessToken, refreshToken, errorParam, setSession, navigate]);

  return (
    <div
      style={{
        maxWidth: 480,
        margin: "80px auto",
        textAlign: "center",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {error ? (
        <>
          <p style={{ color: "#C0392B", fontWeight: 500 }}>Đăng nhập Google thất bại</p>
          <p style={{ fontSize: 13, color: "#6B6960" }}>{error}</p>
        </>
      ) : (
        <p style={{ color: "#6B6960" }}>Đang xử lý đăng nhập...</p>
      )}
    </div>
  );
}
