import { cookies } from "next/headers";
import { access } from "./session";
export async function api(path: string, method = "GET", body?: object) {
  const token = (await cookies()).get(access)?.value;
  if (!token) return new Response(null, { status: 401 });
  try {
    return await fetch(
      (process.env.API_ORIGIN || "http://127.0.0.1:8100") + "/api/v1" + path,
      {
        method,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(12000),
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
