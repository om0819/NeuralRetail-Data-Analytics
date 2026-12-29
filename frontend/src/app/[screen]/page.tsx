import Link from "next/link";
import { notFound } from "next/navigation";
import { authenticate } from "@/features/identity/actions";
import { Password, Submit } from "@/features/identity/submit";
import { Logo, Notice } from "@/features/identity/shared";
import "../identity.css";
const titles: Record<string, string> = {
  login: "Sign in",
  register: "Create account",
  "forgot-password": "Send recovery code",
  "reset-password": "Reset password",
  verify: "Verify email",
};
export default async function Auth({
  params,
  searchParams,
}: {
  params: Promise<{ screen: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { screen } = await params;
  if (!Object.hasOwn(titles, screen)) notFound();
  const login = screen === "login",
    register = screen === "register",
    reset = screen === "reset-password";
  return (
    <div className="identity auth-page">
      <Logo />
      <main>
        <div className="auth-art" aria-hidden>
          <div className="signal">
            {Array.from({ length: 38 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    Math.round(
                      44 + 29 * Math.sin(i * 0.29) + 15 * Math.sin(i * 0.67),
                    ) + "%",
                }}
              />
            ))}
          </div>
          <h1>
            One workspace.
            <br />
            <em>A clearer view.</em>
          </h1>
          <p>Bring your team and business data together.</p>
        </div>
        <section>
          <h1>{titles[screen]}</h1>
          <Notice code={(await searchParams).notice} />
          <form action={authenticate}>
            <input type="hidden" name="view" value={screen} />
            {register && (
              <label>
                Full name
                <input
                  required
                  name="name"
                  maxLength={100}
                  autoComplete="name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                placeholder="you@company.com"
              />
            </label>
            {(reset || screen === "verify") && (
              <label>
                Verification code
                <input
                  required
                  name="code"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]{6,10}"
                />
              </label>
            )}
            {(login || register || reset) && <Password login={login} />}
            {login && <Link href="/forgot-password">Forgot password?</Link>}
            <Submit>{titles[screen]}</Submit>
          </form>
          {login ? (
            <>
              <p>
                New to NeuralRetail?{" "}
                <Link href="/register">Create account</Link>
              </p>
              <Link href="/verify">Verify email</Link>
            </>
          ) : (
            <Link href="/login">Back to sign in</Link>
          )}
          {reset && <Link href="/forgot-password">Request another code</Link>}
        </section>
      </main>
    </div>
  );
}
