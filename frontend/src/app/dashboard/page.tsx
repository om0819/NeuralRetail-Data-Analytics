import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Users,
  Settings2,
  UserRound,
  LogOut,
  Plus,
  Check,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { api } from "@/features/identity/server";
import { change, logout } from "@/features/identity/actions";
import { Logo, Notice } from "@/features/identity/shared";
import { Submit } from "@/features/identity/submit";
import "../identity.css";

type Workspace = {
  id: string;
  name: string;
  business_type: string;
  description: string | null;
  role: string;
};
type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string;
};
type Member = {
  id: string;
  user_id: string;
  role: string;
  full_name: string | null;
};
async function read<T>(path: string): Promise<T | null> {
  const response = await api(path);
  if (response.status === 401) redirect("/login?notice=expired");
  if (response.status === 404 || response.status === 403)
    redirect("/dashboard?notice=denied");
  if (!response.ok) return null;
  return (await response.json()).data;
}
function Hidden({
  wid,
  action,
  mid,
}: {
  wid?: string;
  action: string;
  mid?: string;
}) {
  return (
    <>
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="wid" value={wid ?? ""} />
      <input type="hidden" name="mid" value={mid ?? ""} />
    </>
  );
}
function Editor({ w }: { w?: Workspace }) {
  return (
    <section>
      <h2>{w ? "Workspace details" : "Create workspace"}</h2>
      <form action={change}>
        <Hidden wid={w?.id} action={w ? "update" : "create"} />
        <label>
          Workspace name
          <input
            required
            name="name"
            maxLength={100}
            defaultValue={w?.name}
            placeholder="Your business name"
          />
        </label>
        <label>
          Business type
          <select
            name="business_type"
            defaultValue={w?.business_type ?? "other"}
          >
            {[
              "retail",
              "wholesale",
              "ecommerce",
              "restaurant",
              "distribution",
              "other",
            ].map((k) => (
              <option key={k} value={k}>
                {k === "ecommerce"
                  ? "E-commerce"
                  : k[0].toUpperCase() + k.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Description
          <textarea
            name="description"
            rows={3}
            maxLength={500}
            defaultValue={w?.description ?? ""}
          />
        </label>
        <Submit>{w ? "Save changes" : "Create workspace"}</Submit>
      </form>
    </section>
  );
}
function Roles({ role }: { role?: string }) {
  return (
    <select
      aria-label="Member role"
      name="role"
      defaultValue={role ?? "viewer"}
    >
      <option value="viewer">Viewer</option>
      <option value="analyst">Analyst</option>
      <option value="admin">Admin</option>
    </select>
  );
}
function Members({
  w,
  members,
  uid,
  manage,
}: {
  w: Workspace;
  members: Member[];
  uid: string;
  manage: boolean;
}) {
  return (
    <>
      {manage && (
        <section>
          <h2>Add a member</h2>
          <p>
            Use the email of an existing verified NeuralRetail account. Access
            starts immediately.
          </p>
          <form action={change} className="inline-form">
            <Hidden action="add" wid={w.id} />
            <input
              aria-label="Member email"
              name="email"
              type="email"
              placeholder="teammate@company.com"
              required
            />
            <Roles />
            <Submit>Add member</Submit>
          </form>
          <small>
            Viewers can read. Analysts can work with datasets when enabled.
            Admins can also manage settings and members.
          </small>
        </section>
      )}
      <section>
        <h2>Team members · {members.length}</h2>
        {members.map((m) => (
          <div className="member" key={m.id}>
            <div>
              <strong>
                {m.full_name || "Member"}
                {m.user_id === uid ? " (you)" : ""}
              </strong>
              <small>
                {m.user_id.slice(0, 8)} · {m.role}
              </small>
            </div>
            {manage && m.role !== "owner" && m.user_id !== uid && (
              <>
                <form action={change} className="inline-form">
                  <Hidden wid={w.id} mid={m.id} action="role" />
                  <Roles role={m.role} />
                  <Submit>Save</Submit>
                </form>
                <details>
                  <summary>Remove</summary>
                  <form action={change}>
                    <Hidden wid={w.id} mid={m.id} action="remove" />
                    <Submit danger>Confirm removal</Submit>
                  </form>
                </details>
              </>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; tab?: string; notice?: string }>;
}) {
  const { id, tab, notice } = await searchParams;
  const [user, list] = await Promise.all([
    read<Profile>("/users/me"),
    read<Workspace[]>("/workspaces"),
  ]);
  if (!user || !list)
    return (
      <div className="identity unavailable">
        <Logo />
        <Notice code="offline" />
        <Link href="/dashboard">Retry</Link>
        <form action={logout}>
          <Submit>Sign out</Submit>
        </form>
      </div>
    );
  const w = list.find((x) => x.id === id) ?? list[0];
  if (id && id !== w?.id) redirect("/dashboard?notice=denied");
  const manage = w && ["owner", "admin"].includes(w.role);
  const current =
    tab === "profile"
      ? "profile"
      : !w || tab === "new"
        ? "new"
        : tab === "members"
          ? "members"
          : tab === "settings" && manage
            ? "settings"
            : "home";
  const path = (t: string) => "/dashboard?tab=" + t + (w ? "&id=" + w.id : "");
  const team =
    w && ["members", "home"].includes(current)
      ? await read<Member[]>("/workspaces/" + w.id + "/members")
      : [];
  const title =
    current === "profile"
      ? "Your profile"
      : current === "new"
        ? "Set up a workspace"
        : current === "settings"
          ? "Workspace settings"
          : current === "members"
            ? "Members"
            : w.name;
  return (
    <div className="identity hub">
      <header>
        <Logo />
        <form action={logout}>
          <button className="leave">
            <LogOut />
            Sign out
          </button>
        </form>
      </header>
      <main>
        <nav>
          <h3>Workspaces</h3>
          {list.map((item) => (
            <Link
              key={item.id}
              className={w?.id === item.id && current !== "new" ? "chosen" : ""}
              href={"/dashboard?id=" + item.id}
            >
              <Building2 />
              <span>{item.name}</span>
              {item.id === w?.id && current !== "new" && <Check />}
            </Link>
          ))}
          <Link href={path("new")}>
            <Plus />
            New workspace
          </Link>
          <h3>Manage</h3>
          {w && (
            <Link
              href={path("members")}
              aria-current={current === "members" ? "page" : undefined}
            >
              <Users />
              Members
            </Link>
          )}
          {manage && (
            <Link
              href={path("settings")}
              aria-current={current === "settings" ? "page" : undefined}
            >
              <Settings2 />
              Settings
            </Link>
          )}
          <Link
            href={path("profile")}
            aria-current={current === "profile" ? "page" : undefined}
          >
            <UserRound />
            Profile
          </Link>
        </nav>
        <article>
          <div className="heading">
            <h1>{title}</h1>
            {w && current !== "new" && current !== "profile" && (
              <span className="badge">
                <ShieldCheck size={16} />
                {w.role}
              </span>
            )}
          </div>
          <Notice code={notice} />
          {current === "new" && <Editor />}
          {current === "profile" && (
            <section>
              <h2>Account details</h2>
              <div className="account">
                {user.avatar_url && (
                  <span
                    className="avatar"
                    style={{
                      backgroundImage:
                        "url(" + JSON.stringify(user.avatar_url) + ")",
                    }}
                  />
                )}
                <p>{user.email}</p>
              </div>
              <form action={change}>
                <Hidden action="profile" wid={w?.id} />
                <label>
                  Full name
                  <input
                    name="name"
                    required
                    maxLength={100}
                    defaultValue={user.full_name ?? ""}
                  />
                </label>
                <label>
                  Profile image URL
                  <input
                    name="avatar"
                    type="url"
                    placeholder="https://…"
                    maxLength={2048}
                    defaultValue={user.avatar_url ?? ""}
                  />
                </label>
                <Submit>Save profile</Submit>
              </form>
              <Link href="/forgot-password">Reset password</Link>
            </section>
          )}
          {current === "home" && (
            <>
              <section className="welcome">
                <Building2 size={30} />
                <h2>Workspace details</h2>
                <p>{w.description || "Your business workspace is ready."}</p>
                <small>Business type · {w.business_type}</small>
                {manage && (
                  <Link href={path("settings")}>
                    Edit details <ArrowRight size={16} />
                  </Link>
                )}
                <div className="signal" aria-hidden>
                  {Array.from({ length: 24 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        height:
                          Math.round(
                            48 +
                              30 * Math.sin(i * 0.32) +
                              12 * Math.sin(i * 0.73),
                          ) + "%",
                      }}
                    />
                  ))}
                </div>
              </section>
              <section>
                <h2>Workspace access</h2>
                <p>
                  {team
                    ? team.length +
                      " " +
                      (team.length === 1 ? "member" : "members")
                    : "Member list unavailable"}
                </p>
                <Link href={path("members")}>
                  View members <ArrowRight size={16} />
                </Link>
              </section>
              <section>
                <h2>No datasets yet</h2>
                <p>
                  Data uploads aren’t available yet. You can set up your team
                  and review workspace permissions.
                </p>
              </section>
            </>
          )}
          {current === "members" &&
            (team ? (
              <Members w={w} members={team} uid={user.id} manage={manage} />
            ) : (
              <Notice code="offline" />
            ))}
          {current === "settings" && (
            <>
              <Editor w={w} />
              {w.role === "owner" && (
                <section>
                  <details>
                    <summary>Delete workspace</summary>
                    <p>
                      All members will lose access immediately. Records will be
                      marked for deletion. Type the exact workspace name to
                      confirm.
                    </p>
                    <form action={change}>
                      <Hidden action="delete" wid={w.id} />
                      <label>
                        Confirm {w.name}
                        <input name="confirm" required autoComplete="off" />
                      </label>
                      <Submit danger>Request deletion</Submit>
                    </form>
                  </details>
                </section>
              )}
            </>
          )}
        </article>
      </main>
    </div>
  );
}
