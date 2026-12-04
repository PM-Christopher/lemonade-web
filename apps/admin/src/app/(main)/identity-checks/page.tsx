import { requireAdminPermission } from "@/features/authentication/requirePermission.server";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import IdentityChecksClient from "./IdentityChecksClient";

export default async function IdentityChecksPage() {
  await requireAdminPermission(ADMIN_PERMISSIONS.identityView);

  return <IdentityChecksClient />;
}
