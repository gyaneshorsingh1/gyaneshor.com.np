import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  signSessionToken,
  verifyServerCredentials,
} from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { id?: string; password?: string };
    const id = String(body.id || "").trim();
    const password = String(body.password || "");

    if (!id || !password) {
      return NextResponse.json({ ok: false, error: "Admin ID and password are required." }, { status: 400 });
    }

    const valid = verifyServerCredentials(id, password);
    if (!valid) {
      return NextResponse.json({ ok: false, error: "Invalid Admin ID or password." }, { status: 401 });
    }

    const { token, expiresAt } = signSessionToken(id);
    const res = NextResponse.json({ ok: true, id, token, expiresAt });
    res.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Authentication error." },
      { status: 500 }
    );
  }
}
