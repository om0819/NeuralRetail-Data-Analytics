"""Run only against the disposable local GoTrue and PostgreSQL fixture."""

import os, secrets
import httpx
from sqlalchemy import create_engine, text

auth = "http://127.0.0.1:55442"
api = "http://127.0.0.1:8100/api/v1"
assert os.environ.get("SUPABASE_AUTH_URL") == auth
assert "@127.0.0.1:55441/" in os.environ["DATABASE_URL"]


def account():
    mail = secrets.token_hex(9) + "@example.com"
    password = secrets.token_hex(20)
    r = httpx.post(auth + "/signup", json={"email": mail, "password": password})
    r.raise_for_status()
    return (
        httpx.Client(
            base_url=api,
            headers={"Authorization": "Bearer " + r.json()["access_token"]},
        ),
        mail,
        r.json()["user"]["id"],
    )


def check(r, code=200):
    assert r.status_code == code, (r.request.url, code, r.status_code, r.text[:140])
    return r.json().get("data")


a, mail, aid = account()
b, bmail, bid = account()
check(httpx.get(api + "/users/me"), 401)
check(httpx.get(api + "/users/me", headers={"Authorization": "Bearer invalid"}), 401)
assert check(a.patch("/users/me", json={"full_name": "Asha"}))["full_name"] == "Asha"
check(a.patch("/users/me", json={"avatar_url": "javascript:bad"}), 422)
data = dict(name="My Shop", business_type="other")
wid = check(a.post("/workspaces", json=data), 201)["id"]
w = "/workspaces/" + wid
assert check(b.get("/workspaces")) == []
check(b.get(w), 404)
check(b.get(w + "/members"), 404)
check(b.patch(w, json={"name": "Bad"}), 404)
engine = create_engine(os.environ["DATABASE_URL"])
with engine.begin() as db:
    db.exec_driver_sql("SET LOCAL ROLE nr_api")
    db.execute(text("select set_config('request.jwt.claim.sub',:u,true)"), dict(u=bid))
    for table in ("workspaces", "workspace_members", "profiles"):
        query = {
            "workspaces": "select id from workspaces where id=:id",
            "workspace_members": "select id from workspace_members where workspace_id=:id",
            "profiles": "select id from profiles where id=:id",
        }[table]
        assert not db.execute(
            text(query), dict(id=aid if table == "profiles" else wid)
        ).first()
    assert (
        db.execute(
            text("update workspaces set name='outside' where id=:id"), dict(id=wid)
        ).rowcount
        == 0
    )
print("Profile and isolation passed")
m = w + "/members"
owner = check(a.get(m))[0]["id"]
check(a.post(m, json={"email": bmail, "role": "owner"}), 422)
member = check(a.post(m, json={"email": bmail, "role": "viewer"}), 201)["id"]
path = m + "/" + member
for role in ("viewer", "analyst", "admin"):
    check(a.patch(path, json={"role": role}))
    assert check(b.get(w))["role"] == role
    check(b.patch(w, json={"name": "My Shop"}), 200 if role == "admin" else 403)
    check(b.request("DELETE", w, json={"name": "My Shop"}), 403)
    check(b.delete(m + "/" + owner), 403)
    check(b.patch(m + "/" + owner, json={"role": "viewer"}), 403)
check(a.delete(path))
check(b.get(w), 404)
print("Membership and role checks passed")
check(a.request("DELETE", w, json={"name": "Wrong"}), 409)
check(a.request("DELETE", w, json={"name": "My Shop"}), 202)
check(a.get(w), 404)
with engine.begin() as db:
    assert (
        db.execute(
            text("select count(*) from audit_logs where workspace_id=:id"), dict(id=wid)
        ).scalar_one()
        >= 7
    )
httpx.post(
    auth + "/logout", headers={"Authorization": a.headers["Authorization"]}
).raise_for_status()
check(a.get("/users/me"), 401)
print("Deletion, audit and logout checks passed")
