import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireAuth } from '@/lib/auth-session';
import { uploadFile } from '@/lib/r2';

const MAX_BYTES = 50 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireAuth(session);

    const form = await req.formData();
    const file = form.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'File exceeds the 50 MB limit' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await uploadFile(buffer, file.name);

    return NextResponse.json({
      url: result.url,
      key: result.key,
      name: result.name,
      size: file.size,
      type: result.contentType,
    });
  } catch (err) {
    if ((err as Error).message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('File upload error:', err);
    const message = err instanceof Error ? err.message : 'Failed to upload file';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
