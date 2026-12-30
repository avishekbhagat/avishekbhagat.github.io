"""Fetch Food Asylum's Instagram reels and numbers for the site.

Runs daily in GitHub Actions (see .github/workflows/instagram.yml).
Needs one repository secret, IG_TOKEN: a long-lived Instagram User access token
from the Meta app's "API setup with Instagram login" page.

Writes data/instagram.json and saves reel covers as images/reel-<code>.jpg.
"""
import json, os, re, sys, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

API = "https://graph.instagram.com/v21.0"
TOKEN = os.environ.get("IG_TOKEN", "").strip()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LATEST_N, TOP_N, MAX_MEDIA = 10, 6, 500


def get(url, params=None):
    params = dict(params or {}, access_token=TOKEN)
    full = url + ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(full, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:  # re-raise without the URL, which contains the token
        raise RuntimeError(f"Instagram API error {e.code} on {url.split('?')[0].replace(TOKEN, '***')}") from None


def safe(fn, default=None):
    try:
        return fn()
    except Exception as e:  # insights can be missing for some posts; never fail the whole run for that
        print("  skipped:", type(e).__name__, getattr(e, "code", ""), file=sys.stderr)
        return default


def title_from(caption):
    first = (caption or "").strip().split("\n")[0]
    first = re.sub(r"[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F]", "", first)  # emoji
    first = re.sub(r"@([\w.]+)", lambda m: m.group(1).replace("_", " ").replace(".", " ").strip().title(), first)
    first = re.sub(r"\s+", " ", first).strip(" -:!.")
    return (first[:52].rsplit(" ", 1)[0] + "…") if len(first) > 54 else first


def code_from(permalink):
    m = re.search(r"/(?:reel|p)/([^/]+)/", permalink or "")
    return m.group(1) if m else None


def main():
    if not TOKEN:
        sys.exit("IG_TOKEN secret is missing. Add it in Settings > Secrets and variables > Actions.")

    # Keep the long-lived token alive (extends it another 60 days).
    safe(lambda: get("https://graph.instagram.com/refresh_access_token", {"grant_type": "ig_refresh_token"}))

    me = get(f"{API}/me", {"fields": "username,followers_count,follows_count,media_count"})
    print("Account:", me.get("username"))

    media, url = [], f"{API}/me/media"
    params = {"fields": "id,caption,media_type,media_product_type,permalink,thumbnail_url,media_url,timestamp,like_count,comments_count", "limit": 50}
    while url and len(media) < MAX_MEDIA:
        page = get(url, params)
        media += page.get("data", [])
        url, params = page.get("paging", {}).get("next"), None
        if url:  # the next link already carries the token and fields
            url = re.sub(r"([?&])access_token=[^&]*&?", r"\1", url)

    reels = []
    for m in media:
        if m.get("media_product_type") != "REELS":
            continue
        ins = safe(lambda: get(f"{API}/{m['id']}/insights", {"metric": "views,reach,shares,saved"}), {"data": []})
        vals = {d["name"]: (d.get("values") or [{}])[0].get("value", 0) for d in ins.get("data", [])}
        reels.append({
            "code": code_from(m.get("permalink")), "url": m.get("permalink"), "title": title_from(m.get("caption")),
            "date": m.get("timestamp", "")[:10], "views": int(vals.get("views", 0) or 0), "reach": int(vals.get("reach", 0) or 0),
            "likes": int(m.get("like_count", 0) or 0), "comments": int(m.get("comments_count", 0) or 0),
            "shares": int(vals.get("shares", 0) or 0), "saves": int(vals.get("saved", 0) or 0),
            "thumb": m.get("thumbnail_url") or m.get("media_url"),
        })
    print("Reels found:", len(reels))

    # Account reach and engagement over the last 30 days (needs insights permission).
    until = datetime.now(timezone.utc); since = until - timedelta(days=30)
    acct = safe(lambda: get(f"{API}/me/insights", {"metric": "reach,accounts_engaged", "period": "day", "metric_type": "total_value",
                                                   "since": int(since.timestamp()), "until": int(until.timestamp())}), {"data": []})
    totals = {d["name"]: d.get("total_value", {}).get("value") for d in acct.get("data", [])}

    latest = reels[:LATEST_N]
    top = sorted(reels, key=lambda r: r["views"], reverse=True)[:TOP_N]
    views = [r["views"] for r in reels if r["views"]]

    os.makedirs(os.path.join(ROOT, "images"), exist_ok=True)
    for r in {r["code"]: r for r in latest + top}.values():
        if not (r["code"] and r["thumb"]):
            continue
        path = os.path.join(ROOT, "images", f"reel-{r['code']}.jpg")
        if os.path.exists(path):
            continue
        safe(lambda: urllib.request.urlretrieve(r["thumb"], path))

    strip = lambda r: {k: v for k, v in r.items() if k != "thumb"}
    data = {
        "updated": until.strftime("%Y-%m-%d"),
        "followers": me.get("followers_count"), "following": me.get("follows_count"), "posts": me.get("media_count"),
        "reels": len(reels), "totalViews": sum(views), "avgViews": round(sum(views) / len(views)) if views else None,
        "topViews": max(views) if views else None,
        "reach30": totals.get("reach"), "engaged30": totals.get("accounts_engaged"),
        "latest": [strip(r) for r in latest], "top": [strip(r) for r in top],
    }
    out = os.path.join(ROOT, "data", "instagram.json")
    old = json.load(open(out)) if os.path.exists(out) else {}
    if {k: v for k, v in old.items() if k != "updated"} == {k: v for k, v in data.items() if k != "updated"}:
        print("Nothing new."); return
    json.dump(data, open(out, "w"), indent=2, ensure_ascii=False)
    print("Wrote", out)


if __name__ == "__main__":
    main()
