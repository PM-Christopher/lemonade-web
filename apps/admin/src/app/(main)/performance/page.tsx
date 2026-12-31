import { requireAdminPermission } from "@/features/authentication/requirePermission.server";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import PerformanceClient from "./PerformanceClient";

export default async function PerformancePage() {
  await requireAdminPermission(ADMIN_PERMISSIONS.performanceView);

  return <PerformanceClient />;
}
