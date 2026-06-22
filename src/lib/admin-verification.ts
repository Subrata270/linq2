export type VerificationStatus = "verified" | "pending";

export type VerificationFilter = "all" | VerificationStatus;

export function getVerificationStatus(user: {
  email: string | null;
  phone: string | null;
}): VerificationStatus {
  const hasEmail = Boolean(user.email?.trim());
  const hasPhone = Boolean(user.phone?.trim());
  return hasEmail && hasPhone ? "verified" : "pending";
}
