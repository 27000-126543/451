import { create } from "zustand";
import type { User, UserRole } from "@/types";
import { seedUsers } from "@/data/seedData";
import { hasAccess, ROLE_ACCESS } from "@/utils";

interface AuthState {
  currentUser: User;
  users: User[];
  switchRole: (role: UserRole, stationId?: string) => void;
  setUser: (u: User) => void;
  canAccess: (route: string) => boolean;
}

const initial: User = seedUsers.find((u) => u.role === "general") ?? seedUsers[0];

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: initial,
  users: seedUsers,
  switchRole: (role, stationId) => {
    const existing = seedUsers.find((u) => u.role === role);
    if (existing) {
      set({
        currentUser: {
          ...existing,
          stationId: stationId ?? existing.stationId,
        },
      });
    }
  },
  setUser: (u) => set({ currentUser: u }),
  canAccess: (route) => hasAccess(get().currentUser.role, route),
}));

export function useRoleLabel(role: UserRole) {
  return ROLE_ACCESS[role].name;
}
