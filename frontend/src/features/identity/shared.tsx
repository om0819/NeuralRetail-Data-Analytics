import Image from "next/image";
import Link from "next/link";
const messages: Record<string, string> = {
  offline: "Service unavailable. Check the connection and try again.",
  invalid: "Check the required fields and formats.",
  register:
    "Could not create this account. Check your details or try signing in.",
  login: "Check your credentials and confirm your email before signing in.",
  sent: "Check your inbox for a verification code. Enter your email and the code below.",
  code: "That code is invalid or expired. Request a new one.",
  password:
    "Could not update your password. Request a new code and try a different password.",
  limit: "Too many attempts. Please wait before trying again.",
  reset: "Password updated. Sign in with your new password.",
  bye: "Signed out successfully.",
  local: "Local session cleared. Remote revocation could not be confirmed.",
  expired: "Your session expired. Sign in again.",
  denied: "This workspace is unavailable or your access changed.",
  saved: "Changes saved.",
  created: "Workspace created.",
  deleted: "Workspace hidden and marked for deletion.",
  confirm: "The name must match exactly.",
  member: "Enter a verified account email that is not already a member.",
};
export function Notice({ code }: { code?: string }) {
  if (!code || !Object.hasOwn(messages, code)) return null;
  return (
    <p role="status" className="notice">
      {messages[code]}
    </p>
  );
}
export function Logo() {
  return (
    <Link href="/" className="brand">
      <Image unoptimized width={34} height={34} src="/icon.svg" alt="" />
      NeuralRetail
    </Link>
  );
}
