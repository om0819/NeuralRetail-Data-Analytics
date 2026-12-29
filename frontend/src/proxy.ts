import { NextRequest, NextResponse } from "next/server";
import {
  auth,
  session,
  access,
  refresh,
  flags,
  sessionCookies,
} from "./features/identity/session";
export async function proxy(request: NextRequest) {
  if (request.cookies.get(access)?.value) return NextResponse.next();
  const token = request.cookies.get(refresh)?.value;
  if (token) {
    const response = await auth("/token?grant_type=refresh_token", {
      refresh_token: token,
    });
    if (!response || response.status >= 500)
      return NextResponse.redirect(
        new URL("/login?notice=offline", request.url),
        303,
      );
    if (response.ok) {
      const value = session.safeParse(await response.json());
      if (value.success) {
        const updates = sessionCookies(value.data);
        for (const c of updates) request.cookies.set(c.name, c.value);
        const out = NextResponse.next({
          request: { headers: request.headers },
        });
        for (const c of updates) out.cookies.set({ ...c, ...flags });
        return out;
      }
    }
  }
  return NextResponse.redirect(new URL("/login", request.url), 303);
}
export const config = { matcher: "/dashboard/:path*" };
