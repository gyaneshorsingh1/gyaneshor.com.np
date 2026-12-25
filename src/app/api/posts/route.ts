import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { listApiPosts, upsertApiPost, type UpsertPostInput } from "@/lib/github-posts";
import { getSessionFromRequest } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await listApiPosts();
    return NextResponse.json({ ok: true, mode: result.mode, posts: result.posts });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to load posts." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as UpsertPostInput;
    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json({ ok: false, error: "Post title is required." }, { status: 400 });
    }

    const { mode, post } = await upsertApiPost(body);
    try {
      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath(`/blog/${post.slug}`);
    } catch {
      // safe in dev/serverless
    }
    return NextResponse.json({
      ok: true,
      mode,
      post,
      message:
        mode === "github"
          ? `Committed content/posts/${post.slug}.md to GitHub (Vercel will redeploy shortly).`
          : `Saved locally: content/posts/${post.slug}.md`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save post." },
      { status: 500 }
    );
  }
}
