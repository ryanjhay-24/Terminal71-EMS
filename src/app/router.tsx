import { createBrowserRouter } from "react-router-dom";
import { publicRoutes } from "@/routes/public.routes";
import { authRoutes } from "@/routes/auth.routes";
import { adminRoutes } from "@/routes/admin.routes";
import { userRoutes } from "@/routes/user.routes";
import { applicantRoutes } from "@/routes/applicant.routes";

export const router = createBrowserRouter([
  ...publicRoutes,
  ...authRoutes,
  ...adminRoutes,
  ...userRoutes,
  ...applicantRoutes,
]);
