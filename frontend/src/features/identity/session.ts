import { z } from "zod";
export const session = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().positive(),
});
export const flags = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure:
    process.env.NODE_ENV === "production" && process.env.LOCAL_HTTP !== "1",
};
export const access = "nr_access",
  refresh = "nr_refresh";
export function sessionCookies(value: z.infer<typeof session>) {
  return [
    {
      name: access,
      value: value.access_token,
      maxAge: Math.max(1, value.expires_in - 60),
    },
    { name: refresh, value: value.refresh_token, maxAge: 60 * 60 * 24 * 30 },
  ];
}
export async function auth(path: string, body: object, token?: string) {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY,
    base = process.env.SUPABASE_AUTH_URL;
  if (!key || !base) return null;
  try {
    return await fetch(base.replace(/\/$/, "") + path, {
      method: path === "/user" ? "PUT" : "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    return null;
  }
}
