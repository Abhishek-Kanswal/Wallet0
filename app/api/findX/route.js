export const runtime = "nodejs"; // ✅ REQUIRED for fs, cheerio, axios

import axios from "axios";
import * as cheerio from "cheerio";
import { URL } from "url";
import fs from "fs";
import path from "path";

// ------------------ profile cache ------------------

const PROFILE_PATH = path.join(process.cwd(), "lib", "xprofile.json");

function loadProfiles() {
  try {
    if (fs.existsSync(PROFILE_PATH)) {
      const data = JSON.parse(fs.readFileSync(PROFILE_PATH, "utf-8"));
      return data.profiles || {};
    }
  } catch (e) {
    console.error("Error loading xprofile.json:", e.message);
  }
  return {};
}

function findCachedProfile(url) {
  const profiles = loadProfiles();
  const root = getRootDomain(url);

  if (profiles[root]) {
    return profiles[root];
  }
  return null;
}

// ------------------ helpers ------------------

function getRootDomain(url) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  const parts = host.split(".");
  return parts.length >= 2 ? parts.slice(-2).join(".") : host;
}

function normalizeX(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)twitter\.com$|(^|\.)x\.com$/.test(u.hostname)) return null;

    const user = u.pathname.split("/")[1];
    if (!user || ["share", "home", "intent", "i", "login"].includes(user)) {
      return null;
    }

    return user.toLowerCase();
  } catch {
    return null;
  }
}

async function fetchHTML(url) {
  return axios
    .get(url, {
      timeout: 15000,
      maxRedirects: 5,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
      },
    })
    .then((r) => r.data);
}

function scan(html, projectKey, weight, found) {
  const $ = cheerio.load(html);

  $("a[href]").each((_, el) => {
    const u = normalizeX($(el).attr("href"));
    if (!u) return;

    let s = 10 * weight;
    if ($(el).closest("footer,header,nav").length) s += 20 * weight;
    if (u.includes(projectKey)) s += 30 * weight;

    found[u] = (found[u] || 0) + s;
  });

  $("meta").each((_, el) => {
    const u = normalizeX($(el).attr("content"));
    if (!u) return;

    let s = 30 * weight;
    if (u.includes(projectKey)) s += 30 * weight;

    found[u] = (found[u] || 0) + s;
  });

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const j = JSON.stringify(JSON.parse($(el).text()));
      const m = j.match(/https?:\/\/(x|twitter)\.com\/([A-Za-z0-9_]+)/i);
      if (!m) return;

      const u = m[2].toLowerCase();
      let s = 40 * weight;
      if (u.includes(projectKey)) s += 30 * weight;

      found[u] = (found[u] || 0) + s;
    } catch {}
  });
}

// ------------------ main engine ------------------

async function findX(url) {
  const start = process.hrtime.bigint();

  const root = getRootDomain(url);
  const projectKey = root.split(".")[0].toLowerCase();

  // ✅ cache first
  const cached = findCachedProfile(url);
  if (cached) {
    const end = process.hrtime.bigint();
    const ms = Number(end - start) / 1e6;

    return {
      xAccount: cached.xAccount,
      rootDomain: root,
      project: cached.project || projectKey,
      confidence: cached.confidence || "cached",
      timeMs: Math.round(ms),
      source: "xprofile.json",
    };
  }

  const rootURL = "https://" + root;
  const found = {};

  const [appHTML, rootHTML] = await Promise.all([
    fetchHTML(url).catch(() => null),
    fetchHTML(rootURL).catch(() => null),
  ]);

  if (appHTML) scan(appHTML, projectKey, 1, found);
  if (rootHTML) scan(rootHTML, projectKey, 2, found);

  let best = null;
  for (const u in found) {
    if (!best || found[u] > best.score) {
      best = { user: u, score: found[u] };
    }
  }

  const end = process.hrtime.bigint();
  const ms = Number(end - start) / 1e6;

  return {
    xAccount: best ? "https://x.com/" + best.user : null,
    rootDomain: root,
    project: projectKey,
    confidence:
      !best
        ? "none"
        : best.score > 80
        ? "very-high"
        : best.score > 50
        ? "high"
        : best.score > 30
        ? "medium"
        : "low",
    timeMs: Math.round(ms),
  };
}

// ------------------ API handler ------------------

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url");

  if (!url) {
    return Response.json(
      { error: "Missing url parameter" },
      { status: 400 }
    );
  }

  try {
    const result = await findX(url);
    return Response.json(result);
  } catch (e) {
    return Response.json(
      { error: "Internal error", message: e.message },
      { status: 500 }
    );
  }
}
