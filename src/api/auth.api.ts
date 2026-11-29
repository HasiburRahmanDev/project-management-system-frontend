import { api } from "@/lib/api-client";
import type { User } from "@/types";
import type {
  TForgotPassword,
  TLogin,
  TRegister,
  TResetPassword,
} from "@/validation";

export const authApi = {
  login: (body: TLogin) =>
    api<{ accessToken: string }>("/auth/login", { method: "POST", body }),
  register: (body: Omit<TRegister, "confirmPassword">) =>
    api<{ user: User }>("/auth/register", { method: "POST", body }),
  google: (tokenId: string) =>
    api("/auth/google", { method: "POST", body: { tokenId } }),
  logout: () => api<null>("/auth/logout", { method: "POST" }),
  me: () => api<User>("/auth/me"),
  forgotPassword: (body: TForgotPassword) =>
    api<null>("/auth/forgot-password", { method: "POST", body }),
  resetPassword: (body: Omit<TResetPassword, "confirmPassword">) =>
    api<null>("/auth/reset-password", { method: "POST", body }),
  uploadProfileImage: (file: File) => {
    const body = new FormData();
    body.append("profileImage", file);
    return api<{ result: User }>("/user/profile-image", {
      method: "PATCH",
      body,
    });
  },
};
