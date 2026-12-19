import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getPreviewState,
  persistPreviewState,
  randomId,
  seedNewUserData,
  sha256Hex,
  type PreviewUserRecord,
} from "@/lib/v2-preview-runtime/store";

export const REFRESH_COOKIE_NAME = "lenz_refresh_token";
const ACCESS_TTL_SEC = 900; // 15 minutes
const REFRESH_TTL_SEC = 14 * 24 * 3600; // 14 days
const STEP_UP_MAX_AGE_SEC = 600; // 10 minutes
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 32;

const globalSecretHolder = globalThis as unknown as {
  __lenzPreviewTokenSecret?: string;
};

function getTokenSecret(): string {
  const fromEnv = process.env.AUTH_TOKEN_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  if (!globalSecretHolder.__lenzPreviewTokenSecret) {
    globalSecretHolder.__lenzPreviewTokenSecret = crypto
      .createHash("sha256")
      .update(`lenz-preview-secret:${process.cwd()}`)
      .digest("hex");
  }
  return globalSecretHolder.__lenzPreviewTokenSecret;
}

export function validatePasswordStrength(password: string): string | null {
  if (!password || password.length < 10) {
    return "گذرواژه باید حداقل ۱۰ کاراکتر باشد.";
  }
  if (password.length > 128) {
    return "گذرواژه نمی‌تواند بیش از ۱۲۸ کاراکتر باشد.";
  }
  const classes = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  if (classes < 3) {
    return "گذرواژه باید حداقل شامل ۳ گروه از حروف کوچک، بزرگ، اعداد و علائم باشد.";
  }
  return null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export function verifyPassword(password: string, encoded: string): boolean {
  try {
    const parts = encoded.split("$");
    if (parts.length !== 6 || parts[0] !== "scrypt") return false;
    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const salt = Buffer.from(parts[4], "base64url");
    const expected = Buffer.from(parts[5], "base64url");
    const derived = crypto.scryptSync(password, salt, expected.length, { N, r, p });
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export interface VerifiedTokenPayload {
  uid: string;
  email: string;
  displayName: string;
  systemRole: "admin" | "member";
  sid: string;
  authTime: number;
  iat: number;
  exp: number;
}

export function issueAccessToken(user: PreviewUserRecord, sessionId: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.displayName,
      role: user.systemRole,
      sid: sessionId,
      auth_time: user.lastAuthAt || now,
      iat: now,
      exp: now + ACCESS_TTL_SEC,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getTokenSecret())
    .update(`${header}.${payload}`)
    .digest("base64url");
  return `${header}.${payload}.${sig}`;
}

export function verifyAccessToken(token: string): VerifiedTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payloadB64, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getTokenSecret())
      .update(`${header}.${payloadB64}`)
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== "number" || payload.exp <= now) return null;
    const uid = String(payload.sub || "");
    const sid = String(payload.sid || "");
    const state = getPreviewState();
    const user = state.users[uid];
    const session = state.sessions[sid];
    if (!user || !user.isActive || !session || session.revokedAt !== null || session.expiresAt <= now) {
      return null;
    }
    return {
      uid: user.id,
      email: user.email,
      displayName: user.displayName,
      systemRole: user.systemRole,
      sid: session.id,
      authTime: typeof payload.auth_time === "number" ? payload.auth_time : user.lastAuthAt,
      iat: Number(payload.iat || now),
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function requirePreviewUser(request: NextRequest): { user: VerifiedTokenPayload } | { error: NextResponse } {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return {
      error: NextResponse.json(
        { detail: "احراز هویت الزامی است.", code: "AUTH_REQUIRED" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  const verified = verifyAccessToken(token);
  if (!verified) {
    return {
      error: NextResponse.json(
        { detail: "نشست شما منقضی شده است. لطفاً مجدداً وارد شوید.", code: "TOKEN_EXPIRED" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  return { user: verified };
}

export function requireFreshPreviewUser(request: NextRequest): { user: VerifiedTokenPayload } | { error: NextResponse } {
  const base = requirePreviewUser(request);
  if ("error" in base) return base;
  const now = Math.floor(Date.now() / 1000);
  if (now - base.user.authTime > STEP_UP_MAX_AGE_SEC) {
    return {
      error: NextResponse.json(
        {
          detail: "برای این عملیات حساس، تأیید هویت مجدد الزامی است.",
          code: "STEP_UP_REQUIRED",
        },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
  return base;
}

function setRefreshCookie(resp: NextResponse, request: NextRequest, refreshToken: string): void {
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  resp.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    path: "/api/v2/auth",
    maxAge: REFRESH_TTL_SEC,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
  });
}

function clearRefreshCookie(resp: NextResponse): void {
  resp.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/api/v2/auth",
    maxAge: 0,
    sameSite: "lax",
  });
}

function serializeUser(user: PreviewUserRecord) {
  return {
    uid: user.id,
    email: user.email,
    displayName: user.displayName,
    systemRole: user.systemRole,
    authTime: user.lastAuthAt,
    createdAt: user.createdAt,
  };
}

function createSessionAndToken(request: NextRequest, user: PreviewUserRecord) {
  const state = getPreviewState();
  const refreshToken = crypto.randomBytes(32).toString("base64url");
  const sessionId = randomId("sess");
  const nowSec = Math.floor(Date.now() / 1000);
  state.sessions[sessionId] = {
    id: sessionId,
    userId: user.id,
    refreshTokenHash: sha256Hex(refreshToken),
    userAgent: (request.headers.get("user-agent") || "").slice(0, 240),
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
    expiresAt: nowSec + REFRESH_TTL_SEC,
    revokedAt: null,
    createdAt: new Date().toISOString(),
  };
  persistPreviewState();
  const accessToken = issueAccessToken(user, sessionId);
  return { accessToken, refreshToken, sessionId };
}

export async function handlePreviewAuthRoute(
  request: NextRequest,
  subPath: string
): Promise<NextResponse | null> {
  const method = request.method.toUpperCase();
  const state = getPreviewState();
  const allowRegistration =
    (process.env.ALLOW_SELF_REGISTRATION ?? "true").trim().toLowerCase() !== "false";

  if (subPath === "/auth/bootstrap-status" && method === "GET") {
    const userCount = Object.keys(state.users).length;
    const hasSessionCookie = Boolean(request.cookies.get(REFRESH_COOKIE_NAME)?.value?.trim());
    return NextResponse.json(
      {
        needsBootstrap: userCount === 0,
        allowSelfRegistration: allowRegistration,
        userCount,
        hasSessionCookie,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (subPath === "/auth/bootstrap-admin" && method === "POST") {
    if (Object.keys(state.users).length > 0) {
      return NextResponse.json(
        { detail: "مدیر اولیه سامانه قبلاً ایجاد شده است." },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const email = String(body.email || "").trim().toLowerCase();
    const displayName = String(body.displayName || body.display_name || "").trim() || "مدیر سامانه";
    const password = String(body.password || "");
    if (!email.includes("@") || email.length < 5) {
      return NextResponse.json({ detail: "نشانی ایمیل معتبر نیست." }, { status: 400 });
    }
    const pwErr = validatePasswordStrength(password);
    if (pwErr) {
      return NextResponse.json({ detail: pwErr }, { status: 400 });
    }
    const nowSec = Math.floor(Date.now() / 1000);
    const user: PreviewUserRecord = {
      id: randomId("usr"),
      email,
      displayName: displayName.slice(0, 120),
      passwordHash: hashPassword(password),
      systemRole: "admin",
      isActive: true,
      lastAuthAt: nowSec,
      createdAt: new Date().toISOString(),
    };
    state.users[user.id] = user;
    seedNewUserData(user.id);
    const { accessToken, refreshToken } = createSessionAndToken(request, user);
    const resp = NextResponse.json(
      {
        accessToken,
        expiresIn: ACCESS_TTL_SEC,
        user: serializeUser(user),
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
    setRefreshCookie(resp, request, refreshToken);
    return resp;
  }

  if (subPath === "/auth/register" && method === "POST") {
    if (Object.keys(state.users).length === 0) {
      return NextResponse.json(
        { detail: "ابتدا حساب مدیر اولیه سامانه را ایجاد کنید." },
        { status: 409 }
      );
    }
    if (!allowRegistration) {
      return NextResponse.json(
        { detail: "ثبت‌نام آزاد توسط مدیر سامانه غیرفعال شده است." },
        { status: 403 }
      );
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const email = String(body.email || "").trim().toLowerCase();
    const displayName = String(body.displayName || body.display_name || "").trim() || email.split("@")[0];
    const password = String(body.password || "");
    if (!email.includes("@") || email.length < 5) {
      return NextResponse.json({ detail: "نشانی ایمیل معتبر نیست." }, { status: 400 });
    }
    if (Object.values(state.users).some((u) => u.email === email)) {
      return NextResponse.json({ detail: "این نشانی ایمیل قبلاً ثبت شده است." }, { status: 409 });
    }
    const pwErr = validatePasswordStrength(password);
    if (pwErr) {
      return NextResponse.json({ detail: pwErr }, { status: 400 });
    }
    const nowSec = Math.floor(Date.now() / 1000);
    const user: PreviewUserRecord = {
      id: randomId("usr"),
      email,
      displayName: displayName.slice(0, 120),
      passwordHash: hashPassword(password),
      systemRole: "member",
      isActive: true,
      lastAuthAt: nowSec,
      createdAt: new Date().toISOString(),
    };
    state.users[user.id] = user;
    seedNewUserData(user.id);
    const { accessToken, refreshToken } = createSessionAndToken(request, user);
    const resp = NextResponse.json(
      {
        accessToken,
        expiresIn: ACCESS_TTL_SEC,
        user: serializeUser(user),
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
    setRefreshCookie(resp, request, refreshToken);
    return resp;
  }

  if (subPath === "/auth/login" && method === "POST") {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = Object.values(state.users).find((u) => u.email === email);
    if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { detail: "ایمیل یا گذرواژه نادرست است." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
    user.lastAuthAt = Math.floor(Date.now() / 1000);
    seedNewUserData(user.id);
    const { accessToken, refreshToken } = createSessionAndToken(request, user);
    const resp = NextResponse.json(
      {
        accessToken,
        expiresIn: ACCESS_TTL_SEC,
        user: serializeUser(user),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
    setRefreshCookie(resp, request, refreshToken);
    return resp;
  }

  if (subPath === "/auth/refresh" && method === "POST") {
    const rawCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value || "";
    if (!rawCookie) {
      return NextResponse.json({ detail: "کوکی نشست یافت نشد." }, { status: 401 });
    }
    const tokenHash = sha256Hex(rawCookie);
    const nowSec = Math.floor(Date.now() / 1000);
    const existing = Object.values(state.sessions).find(
      (s) => s.refreshTokenHash === tokenHash
    );
    if (!existing || existing.revokedAt !== null || existing.expiresAt <= nowSec) {
      const resp = NextResponse.json({ detail: "نشست منقضی یا ابطال شده است." }, { status: 401 });
      clearRefreshCookie(resp);
      return resp;
    }
    const user = state.users[existing.userId];
    if (!user || !user.isActive) {
      return NextResponse.json({ detail: "حساب کاربری غیرفعال است." }, { status: 401 });
    }
    // Rotate refresh token on every refresh
    existing.revokedAt = nowSec;
    const { accessToken, refreshToken } = createSessionAndToken(request, user);
    const resp = NextResponse.json(
      {
        accessToken,
        expiresIn: ACCESS_TTL_SEC,
        user: serializeUser(user),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
    setRefreshCookie(resp, request, refreshToken);
    return resp;
  }

  if (subPath === "/auth/logout" && method === "POST") {
    const rawCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value || "";
    if (rawCookie) {
      const tokenHash = sha256Hex(rawCookie);
      const sess = Object.values(state.sessions).find((s) => s.refreshTokenHash === tokenHash);
      if (sess) {
        sess.revokedAt = Math.floor(Date.now() / 1000);
        persistPreviewState();
      }
    }
    const resp = NextResponse.json({ loggedOut: true }, { headers: { "Cache-Control": "no-store" } });
    clearRefreshCookie(resp);
    return resp;
  }

  if (subPath === "/auth/logout-all" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const nowSec = Math.floor(Date.now() / 1000);
    let revokedCount = 0;
    for (const s of Object.values(state.sessions)) {
      if (s.userId === auth.user.uid && s.revokedAt === null) {
        s.revokedAt = nowSec;
        revokedCount += 1;
      }
    }
    persistPreviewState();
    const resp = NextResponse.json({ loggedOutAll: true, revokedSessions: revokedCount });
    clearRefreshCookie(resp);
    return resp;
  }

  if (subPath === "/auth/me" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const user = state.users[auth.user.uid];
    if (!user) return NextResponse.json({ detail: "کاربر یافت نشد." }, { status: 404 });
    return NextResponse.json({ user: serializeUser(user) });
  }

  if (subPath === "/auth/reauth" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const password = String(body.password || "");
    const user = state.users[auth.user.uid];
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ detail: "گذرواژه وارد شده نادرست است." }, { status: 401 });
    }
    user.lastAuthAt = Math.floor(Date.now() / 1000);
    persistPreviewState();
    const accessToken = issueAccessToken(user, auth.user.sid);
    return NextResponse.json({
      accessToken,
      expiresIn: ACCESS_TTL_SEC,
      user: serializeUser(user),
    });
  }

  if (subPath === "/auth/change-password" && method === "POST") {
    const auth = requireFreshPreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const currentPassword = String(body.currentPassword || body.current_password || "");
    const newPassword = String(body.newPassword || body.new_password || "");
    const user = state.users[auth.user.uid];
    if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
      return NextResponse.json({ detail: "گذرواژه فعلی نادرست است." }, { status: 401 });
    }
    const pwErr = validatePasswordStrength(newPassword);
    if (pwErr) return NextResponse.json({ detail: pwErr }, { status: 400 });
    user.passwordHash = hashPassword(newPassword);
    user.lastAuthAt = Math.floor(Date.now() / 1000);
    const nowSec = Math.floor(Date.now() / 1000);
    for (const s of Object.values(state.sessions)) {
      if (s.userId === user.id && s.id !== auth.user.sid && s.revokedAt === null) {
        s.revokedAt = nowSec;
      }
    }
    persistPreviewState();
    const accessToken = issueAccessToken(user, auth.user.sid);
    return NextResponse.json({
      changed: true,
      accessToken,
      expiresIn: ACCESS_TTL_SEC,
      user: serializeUser(user),
    });
  }

  return null;
}
