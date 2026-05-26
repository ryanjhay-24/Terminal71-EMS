import { create } from "zustand";
import type { AuthState, UserProfile } from "../types/auth.types";

function safeParseUser(raw: string | null): UserProfile | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    // Corrupted localStorage shouldn't prevent the app from rendering.
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("t71_token"),
  user: safeParseUser(localStorage.getItem("t71_user")),
  isAuthenticated: !!localStorage.getItem("t71_token"),
  isLoading: false,

  setToken: (token) => {
    if (token) {
      localStorage.setItem("t71_token", token);
      set({ token, isAuthenticated: true });
    } else {
      localStorage.removeItem("t71_token");
      set({ token: null, isAuthenticated: false });
    }
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem("t71_user", JSON.stringify(user));
      set({ user });
    } else {
      localStorage.removeItem("t71_user");
      set({ user: null });
    }
  },

  logout: () => {
    localStorage.removeItem("t71_token");
    localStorage.removeItem("t71_user");
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
