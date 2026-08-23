import { apiClient } from "./client";
import type { UserDTO } from "./types";

export interface RegisterRequest {
  email: string;
  displayName: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

/** Where the browser goes to start Google sign-in; proxied to the backend by next.config.ts. */
export const GOOGLE_SIGN_IN_URL = "/api/oauth2/authorization/google";

export const register = (body: RegisterRequest) =>
  apiClient.post<UserDTO>("/api/v1/auth/register", body);

export const login = (body: LoginRequest) =>
  apiClient.post<UserDTO>("/api/v1/auth/login", body);

export const logout = () => apiClient.post<void>("/api/v1/auth/logout");

export const getCurrentUser = () => apiClient.get<UserDTO>("/api/v1/auth/me");
