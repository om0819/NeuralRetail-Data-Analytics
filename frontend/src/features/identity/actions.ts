"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  auth,
  session,
  sessionCookies,
  flags,
  access,
  refresh,
} from "./session";
import { api } from "./server";

function value(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}
export async function authenticate(form: FormData) {
  const view = value(form, "view");
  if (
    ![
      "login",
      "register",
      "forgot-password",
      "reset-password",
      "verify",
    ].includes(view)
  )
    redirect("/login");
  const email = value(form, "email"),
    password = String(form.get("password") ?? ""),
    token = value(form, "code"),
    name = value(form, "name");
  const fail = (reason: string): never =>
    redirect("/" + view + "?notice=" + reason);
  if (!z.email().safeParse(email).success || email.length > 254)
    fail("invalid");
  if (
    ["register", "login", "reset-password"].includes(view) &&
    (!password ||
      password.length > 256 ||
      (view !== "login" && password.length < 12))
  )
    fail("invalid");
  if (view === "register" && (!name || name.length > 100)) fail("invalid");
  if (["verify", "reset-password"].includes(view) && !/^\d{6,10}$/.test(token))
    fail("code");
  const r =
    view === "register"
      ? await auth("/signup", { email, password, data: { full_name: name } })
      : view === "login"
        ? await auth("/token?grant_type=password", { email, password })
        : view === "forgot-password"
          ? await auth("/recover", { email })
          : await auth("/verify", {
              email,
              token,
              type: view === "verify" ? "signup" : "recovery",
            });
  if (!r || r.status >= 500) return fail("offline");
  if (r.status === 429) fail("limit");
  if (view === "forgot-password") redirect("/reset-password?notice=sent");
  if (!r.ok)
    fail(
      view === "login" ? "login" : view === "register" ? "register" : "code",
    );
  const data = session.safeParse(await r.json());
  if (view === "register" && !data.success) redirect("/verify?notice=sent");
  if (!data.success) return fail("code");
  if (view === "reset-password") {
    const result = await auth("/user", { password }, data.data.access_token);
    await auth("/logout", {}, data.data.access_token);
    if (!result?.ok) fail("password");
    redirect("/login?notice=reset");
  }
  const store = await cookies();
  for (const c of sessionCookies(data.data)) store.set({ ...c, ...flags });
  redirect("/dashboard");
}

export async function logout() {
  const store = await cookies();
  let token = store.get(access)?.value;
  const rt = store.get(refresh)?.value;
  if (!token && rt) {
    const result = await auth("/token?grant_type=refresh_token", {
      refresh_token: rt,
    });
    if (result?.ok)
      token = session.safeParse(await result.json()).data?.access_token;
  }
  const response = token ? await auth("/logout?scope=local", {}, token) : null;
  store.delete(access);
  store.delete(refresh);
  redirect(response?.ok ? "/login?notice=bye" : "/login?notice=local");
}

export async function change(form: FormData) {
  const field = (key: string) => value(form, key);
  const action = field("action"),
    wid = field("wid"),
    mid = field("mid");
  const valid = (id: string) => z.uuid().safeParse(id).success;
  if (
    (action !== "create" && action !== "profile" && !valid(wid)) ||
    (["role", "remove"].includes(action) && !valid(mid))
  )
    redirect("/dashboard?notice=invalid");
  const base = "/workspaces/" + wid,
    members = base + "/members",
    workspace = {
      name: field("name"),
      business_type: field("business_type"),
      description: field("description"),
    };
  const tab =
    action === "profile"
      ? "profile"
      : ["role", "add", "remove"].includes(action)
        ? "members"
        : action === "create"
          ? "new"
          : "settings";
  const back = "/dashboard?tab=" + tab + (valid(wid) ? "&id=" + wid : "");
  let r: Response;
  switch (action) {
    case "create":
      r = await api("/workspaces", "POST", workspace);
      break;
    case "update":
      r = await api(base, "PATCH", workspace);
      break;
    case "delete":
      r = await api(base, "DELETE", { name: field("confirm") });
      break;
    case "add":
      r = await api(members, "POST", {
        role: field("role"),
        email: field("email"),
      });
      break;
    case "role":
      r = await api(members + "/" + mid, "PATCH", { role: field("role") });
      break;
    case "remove":
      r = await api(members + "/" + mid, "DELETE");
      break;
    case "profile":
      r = await api("/users/me", "PATCH", {
        full_name: field("name"),
        avatar_url: field("avatar") || null,
      });
      break;
    default:
      redirect("/dashboard");
  }
  if (r.status === 401) redirect("/login?notice=expired");
  if (r.status === 404 || r.status === 403)
    redirect("/dashboard?notice=denied");
  if (!r.ok)
    redirect(
      back +
        "&notice=" +
        (r.status >= 500
          ? "offline"
          : action === "delete"
            ? "confirm"
            : action === "add"
              ? "member"
              : "invalid"),
    );
  if (action === "create")
    redirect("/dashboard?id=" + (await r.json()).data.id + "&notice=created");
  if (action === "delete") redirect("/dashboard?notice=deleted");
  redirect(back + "&notice=saved");
}
