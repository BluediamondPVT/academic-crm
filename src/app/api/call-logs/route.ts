import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import CallLog from '@/models/CallLog';
import User from '@/models/User';
import { verifyApiAuth } from '@/utils/authGuard';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json(
        { error: auth.error || 'Unauthorized' },
        { status: auth.status || 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawPhone = String(body.phoneNumber || '').trim();
    const cleanPhone = rawPhone.replace(/[^\d+]/g, '');

    if (!cleanPhone) {
      return NextResponse.json(
        { error: 'Valid phoneNumber is required' },
        { status: 400 }
      );
    }

    let counselorName = auth.user.name;
    let counselorRole = auth.user.role;

    if (!counselorName) {
      const dbUser = (await User.findById(auth.user.userId)
        .select('name role')
        .lean()) as { name?: string; role?: string } | null;
      counselorName = dbUser?.name || '';
      counselorRole = dbUser?.role || counselorRole;
    }

    const callLog = await CallLog.create({
      counselorId: auth.user.userId,
      counselorName,
      counselorRole,
      leadId: body.leadId ? String(body.leadId) : undefined,
      leadName: body.leadName ? String(body.leadName) : undefined,
      phoneNumber: cleanPhone,
      track: body.track === 'academic' ? 'academic' : 'institute',
      calledAt: new Date(),
    });

    return NextResponse.json({ success: true, callLog }, { status: 201 });
  } catch (error: any) {
    console.error('Error logging call:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to log call' },
      { status: 500 }
    );
  }
}
