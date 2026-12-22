import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { email, name } = await req.json();

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  const apiKey = process.env.MAILERLITE_API_KEY;
  const groupId = process.env.MAILERLITE_GROUP_ID;

  if (!apiKey) {
    return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 });
  }

  const body: Record<string, unknown> = { email };
  if (name) body.fields = { name };

  // Only include groups if groupId is a valid non-empty number string
  const parsedGroup = groupId ? parseInt(groupId, 10) : NaN;
  if (!isNaN(parsedGroup)) body.groups = [parsedGroup];

  const res = await fetch('https://connect.mailerlite.com/api/subscribers', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error('MailerLite error:', JSON.stringify(err));
    return NextResponse.json({ error: JSON.stringify(err) }, { status: res.status });
  }

  return NextResponse.json({ success: true });
}
