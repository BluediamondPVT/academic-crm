import { NextResponse, NextRequest } from 'next/server';
import connectToDatabase from '@/lib/db';
import University from '@/models/University';
import { verifyApiAuth } from '@/utils/authGuard';
import { ROLES } from '@/config/roles';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const university = await University.findById(id);

    if (!university) {
      return NextResponse.json({ error: 'University not found' }, { status: 404 });
    }

    return NextResponse.json(university, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching university:', error);
    return NextResponse.json({ error: 'Failed to fetch university' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user || auth.user.role !== ROLES.ADMIN) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const {
      name,
      aggregation,
      location,
      contactPersonMobile,
      modeOfLearning,
      payout,
      websiteUrl,
      courses,
    } = body;

    const rawAgg = body.aggregator || body.aggregation;
    const formattedAggregator = typeof rawAgg === 'object' && rawAgg !== null ? {
      name: rawAgg.name?.trim() || '',
      email: rawAgg.email?.trim() || '',
      number: rawAgg.number?.trim() || '',
      location: rawAgg.location?.trim() || '',
      whatsapp: rawAgg.whatsapp?.trim() || '',
    } : {
      name: typeof rawAgg === 'string' ? rawAgg.trim() : '',
      email: '',
      number: '',
      location: '',
      whatsapp: '',
    };

    const updatedUniversity = await University.findByIdAndUpdate(
      id,
      {
        name,
        aggregator: formattedAggregator,
        aggregation: formattedAggregator,
        location,
        contactPersonMobile,
        modeOfLearning,
        payout,
        websiteUrl,
        courses,
      },
      { new: true, runValidators: true }
    );

    if (!updatedUniversity) {
      return NextResponse.json({ error: 'University not found' }, { status: 404 });
    }

    return NextResponse.json(updatedUniversity, { status: 200 });
  } catch (error: any) {
    console.error('Error updating university:', error);
    return NextResponse.json({ error: error.message || 'Failed to update university' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) { 
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user || auth.user.role !== ROLES.ADMIN) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }
    
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const deleted = await University.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: 'University not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'University deleted successfully' }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting university:', error);
    return NextResponse.json({ error: 'Failed to delete university' }, { status: 500 });
  }
}

