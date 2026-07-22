import { http } from "@/lib/http";
import type { UserResponse } from "@/types";

export const usersService = {
  me: () => http.get<UserResponse>("/api/v1/users/me").then((r) => r.data),
};
