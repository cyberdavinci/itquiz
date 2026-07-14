import { NextRequest, NextResponse } from "next/server";
import { requireAuth, getSession } from "@/lib/auth-session";
import { uploadPreviewZip } from "@/lib/r2";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);

    const form = await req.formData();
    const file = form.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".zip")) {
      return NextResponse.json({ error: "Only .zip archives are supported" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await uploadPreviewZip(buffer);

    return NextResponse.json({
      previewId: result.previewId,
      url: result.url,
      files: result.files,
    });
  } catch (err) {
    console.error("Preview upload error:", err);
    const message = err instanceof Error ? err.message : "Failed to upload preview";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
