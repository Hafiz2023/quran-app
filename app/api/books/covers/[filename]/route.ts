import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export async function GET(
    _request: Request,
    context: { params: Promise<{ filename: string }> }
) {
    const { filename } = await context.params;
    const safeName = path.basename(filename);
    const fullPath = path.join(process.cwd(), 'storage', 'covers', safeName);
    try {
        const buf = await fs.readFile(fullPath);
        const ext = path.extname(safeName).toLowerCase();
        const contentType =
            ext === '.png'
                ? 'image/png'
                : ext === '.webp'
                  ? 'image/webp'
                  : 'image/jpeg';
        return new NextResponse(new Uint8Array(buf), {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=86400',
            },
        });
    } catch {
        return NextResponse.json({ error: 'Cover not found' }, { status: 404 });
    }
}
