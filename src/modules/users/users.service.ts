import api from "../../lib/axios";

export interface ApiUser {
  uid: string;
  email: string;
  name: string;
  department: string;
  rank: string;
  totalStars: number;
  role: string;
  accountStatus: string;
}

export interface UpdateUserPayload {
  name?: string;
  department?: string;
  rank?: string;
}

export const usersService = {
  me: () => api.get<ApiUser>("/users/me").then((r) => r.data),
  list: () => api.get<ApiUser[]>("/users").then((r) => r.data),
  update: (uid: string, payload: UpdateUserPayload) =>
    api.put<ApiUser>(`/users/${uid}`, payload).then((r) => r.data),
  remove: (uid: string) => api.delete(`/users/${uid}`).then((r) => r.data),
};
