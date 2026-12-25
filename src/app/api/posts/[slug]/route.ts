import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { deleteApiPost, getApiPost, upsertApiPost, type UpsertPostInput } from "@/lib/github-posts";
import { getSessionFromRequest } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    const post = await getApiPost(slug);
    if (!post) {
      return NextResponse.json({ ok: false, error: "Post not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, post });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to fetch post." },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    const body = (await req.json()) as UpsertPostInput;
    const { mode, post } = await upsertApiPost({ ...body, slug: body.slug || slug }, slug);
    try {
      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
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
          ? `Updated content/posts/${post.slug}.md on GitHub (Vercel will redeploy shortly).`
          : `Updated locally: content/posts/${post.slug}.md`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to update post." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    const result = await deleteApiPost(slug);
    if (!result.deleted) {
      return NextResponse.json({ ok: false, error: "Post not found." }, { status: 404 });
    }
    try {
      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
    } catch {
      // safe in dev/serverless
    }
    return NextResponse.json({
      ok: true,
      mode: result.mode,
      message:
        result.mode === "github"
          ? `Deleted content/posts/${slug}.md from GitHub.`
          : `Deleted local post: content/posts/${slug}.md`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to delete post." },
      { status: 500 }
    );
  }
}
