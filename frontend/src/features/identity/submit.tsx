"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
export function Submit({
  children,
  danger = false,
}: {
  children: React.ReactNode;
  danger?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={danger ? "danger" : ""}>
      {pending ? "Working…" : children}
    </Button>
  );
}
export function Password({ login }: { login: boolean }) {
  const [shown, set] = useState(false);
  return (
    <div>
      <label htmlFor="password">
        {login ? "Password" : "Password (12 characters minimum)"}
      </label>
      <div className="secret">
        <input
          id="password"
          name="password"
          autoComplete={login ? "current-password" : "new-password"}
          type={shown ? "text" : "password"}
          minLength={login ? 1 : 12}
          maxLength={256}
          required
        />
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={() => set(!shown)}
        >
          {shown ? <EyeOff /> : <Eye />}
        </button>
      </div>
    </div>
  );
}
