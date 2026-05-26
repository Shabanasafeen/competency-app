import { kv } from '@vercel/kv';
import { NextRequest, NextResponse } from 'next/server';

const EDIT_PASSWORD = process.env.EDIT_PASSWORD || 'noroff2024';

export async function GET() {
  try {
    const teachers = await kv.get<object[]>('teachers') || [];
    const scores = await kv.get<(string | null)[][]>('scores') || [];
    return NextResponse.json({ teachers, scores });
  } catch {
    return NextResponse.json({ teachers: [], scores: [] });
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { password, teachers, scores } = body;

  if (password !== EDIT_PASSWORD) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  }

  await kv.set('teachers', teachers);
  await kv.set('scores', scores);
  return NextResponse.json({ ok: true });
}
