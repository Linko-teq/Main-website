import { getLinkoteqModuleProposal } from "./catalog.ts";
import { getModuleReadiness } from "./readiness.ts";

export type InternalModuleViewerRole = "owner" | "employee";

export type InternalViewerAuthInput = {
  email?: string | null;
  emailConfirmedAt?: string | null;
  appMetadata?: Record<string, unknown> | null;
  isOwnerRpc?: boolean;
  platformPermissions?: unknown;
  commandCenterGrants?: unknown;
  profileRole?: string | null;
};

export type InternalVerificationPayload = {
  slug: string;
  role: InternalModuleViewerRole;
  deployedRevision: string | null;
  readiness: {
    engineBlobSha: string;
    sourceCommit: string;
    engineFiles: readonly string[];
    testSuite: string;
    testEvidence: string;
  } | null;
  identity: {
    sourceType: string;
    sourceName: string;
    sourceUrl: string;
    referenceUrl: string;
    version: string;
    sourceCommit: string;
    validation: string;
    lastValidation: string;
    evidence: {
      testCount: number;
      source: string;
      expected: string;
      actual: string;
      tolerance: string;
      engineBlobSha: string;
      status: string;
      untested: string;
      contractUrl: string;
    };
  } | null;
};

const OWNER_EMAIL = "dehghani.pmp@gmail.com";
const ACTIVE_EMPLOYEE_APP_ROLES = new Set(["employee", "owner", "admin"]);
const ACTIVE_EMPLOYEE_PROFILE_ROLES = new Set(["employee", "admin", "manager"]);

/**
 * Resolves whether an authenticated account is an active Linkoteq owner or employee.
 * Strictly fail-closed:
 * - Unauthenticated, unconfirmed email, inactive_employee, and client accounts return null.
 * - Never trusts user-editable signup metadata (`user_metadata`).
 */
export function resolveInternalModuleViewer(
  input: InternalViewerAuthInput | null | undefined,
): InternalModuleViewerRole | null {
  if (!input || !input.emailConfirmedAt) return null;

  const appRole =
    typeof input.appMetadata?.role === "string" ? input.appMetadata.role.toLowerCase() : "";
  const appUserType =
    typeof input.appMetadata?.user_type === "string"
      ? input.appMetadata.user_type.toLowerCase()
      : "";

  if (appRole === "inactive_employee" || appUserType === "inactive_employee") {
    return null;
  }

  const normalizedEmail = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (normalizedEmail === OWNER_EMAIL || input.isOwnerRpc === true) {
    return "owner";
  }

  if (appRole === "client" || appUserType === "client") {
    return null;
  }

  const hasAppEmployeeRole =
    ACTIVE_EMPLOYEE_APP_ROLES.has(appRole) || ACTIVE_EMPLOYEE_APP_ROLES.has(appUserType);

  const hasPlatformPermissions =
    Array.isArray(input.platformPermissions) && input.platformPermissions.length > 0;

  const hasCommandCenterGrants =
    Array.isArray(input.commandCenterGrants) && input.commandCenterGrants.length > 0;

  const normalizedProfileRole =
    typeof input.profileRole === "string" ? input.profileRole.trim().toLowerCase() : "";
  const hasEmployeeProfileRole = ACTIVE_EMPLOYEE_PROFILE_ROLES.has(normalizedProfileRole);

  if (
    hasAppEmployeeRole ||
    hasPlatformPermissions ||
    hasCommandCenterGrants ||
    hasEmployeeProfileRole
  ) {
    return "employee";
  }

  return null;
}

export function isValidModuleSlugParam(slug: string | null | undefined): slug is string {
  if (!slug || slug.length > 120) return false;
  return /^[a-z0-9][a-z0-9/_-]*$/.test(slug) && !slug.includes("..");
}

export function buildInternalVerificationPayload(
  slug: string,
  role: InternalModuleViewerRole,
  deployedRevision: string | null,
): InternalVerificationPayload | null {
  const proposal = getLinkoteqModuleProposal(slug);
  const readiness = getModuleReadiness(slug);

  if (!proposal?.identity && !readiness) {
    return null;
  }

  return {
    slug,
    role,
    deployedRevision: deployedRevision?.trim() || null,
    readiness: readiness
      ? {
          engineBlobSha: readiness.engineBlobSha,
          sourceCommit: readiness.sourceCommit,
          engineFiles: readiness.engineFiles,
          testSuite: readiness.testSuite,
          testEvidence: readiness.testEvidence,
        }
      : null,
    identity: proposal?.identity
      ? {
          sourceType: proposal.identity.sourceType,
          sourceName: proposal.identity.sourceName,
          sourceUrl: proposal.identity.sourceUrl,
          referenceUrl: proposal.identity.referenceUrl,
          version: proposal.identity.version,
          sourceCommit: proposal.identity.sourceCommit,
          validation: proposal.identity.validation,
          lastValidation: proposal.identity.lastValidation,
          evidence: proposal.identity.evidence,
        }
      : null,
  };
}
