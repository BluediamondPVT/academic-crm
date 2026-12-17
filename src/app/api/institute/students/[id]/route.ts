import { NextResponse, NextRequest } from "next/server";
import connectToDatabase from "@/lib/db";
import InstituteStudent from "@/models/InstituteStudent";
import { verifyApiAuth } from "@/utils/authGuard";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const student = await InstituteStudent.findById(id);
    if (!student) {
      return NextResponse.json(
        { error: "Institute student not found" },
        { status: 404 },
      );
    }

    if (auth.user.role === "COUNSELOR") {
      const userIdStr = (auth.user as any).userId?.toString();
      const userName =
        (auth.user as any).name || req.cookies.get("userName")?.value;
      const isOwner =
        (userIdStr && student.counselorId?.toString() === userIdStr) ||
        (userName && student.counselorName === userName);
      const isAdmission =
        student.status === "Admission" || student.status === "Enrolled";
      if (!isOwner && !isAdmission) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else if (!["ADMIN", "ACADEMIC"].includes(auth.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(student, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching institute student:", error);
    return NextResponse.json(
      { error: "Failed to fetch institute student" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const student = await InstituteStudent.findById(id);
    if (!student) {
      return NextResponse.json(
        { error: "Institute student not found" },
        { status: 404 },
      );
    }

    const userName =
      (auth.user as any).name ||
      req.cookies.get("userName")?.value ||
      "Counselor";

    if (auth.user.role === "COUNSELOR") {
      const userIdStr = (auth.user as any).userId?.toString();
      const isOwner =
        (userIdStr && student.counselorId?.toString() === userIdStr) ||
        student.counselorName === userName;
      const isAdmission =
        student.status === "Admission" || student.status === "Enrolled";
      if (!isOwner && !isAdmission) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else if (!["ADMIN", "ACADEMIC"].includes(auth.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    if (auth.user.role === "COUNSELOR") {
      delete body.counselorId;
      delete body.counselorName;
      delete body.counselorRole;
    }

    // Check if status or remark is being updated to append history
    const isStatusChanged = body.status && body.status !== student.status;
    const isRemarkChanged = body.remark && body.remark !== student.remark;

    if (isStatusChanged || isRemarkChanged) {
      student.remarkHistory = student.remarkHistory || [];
      student.remarkHistory.push({
        remark: body.remark || student.remark || "Status updated",
        status: body.status || student.status,
        updatedAt: new Date(),
        updatedBy: userName,
      });
      student.remarkUpdatedAt = new Date();
    }

    // Apply allowed fields update
    const updatableFields = [
      "firstName",
      "middleName",
      "lastName",
      "parentName",
      "mobile",
      "branch",
      "alternateMobile",
      "parentEmail",
      "address",
      "dob",
      "gender",
      "course",
      "qualification",
      "fatherOccupation",
      "institutionName",
      "city",
      "enquiredFrom",
      "status",
      "remark",
      "courseFee",
      "paidAmount",
      "remainingAmount",
      "batchTiming",
      "nextDueDate",
      "admissionDate",
    ];

    for (const field of updatableFields) {
      if (body[field] !== undefined) {
        (student as any)[field] = body[field];
      }
    }

    // Set admissionDate if transitioning to Admission
    if (body.status === "Admission" && !student.admissionDate) {
      student.admissionDate = new Date();
    }

    // Handle payment transaction / installment
    if (body.paymentTransaction && Number(body.paymentTransaction.amount) > 0) {
      student.payments = student.payments || [];
      const payAmount = Number(body.paymentTransaction.amount) || 0;
      student.payments.push({
        paymentType: body.paymentTransaction.paymentType || "Installment",
        amount: payAmount,
        paymentMode: body.paymentTransaction.paymentMode || "UPI",
        transactionId: body.paymentTransaction.transactionId || "",
        date: body.paymentTransaction.date ? new Date(body.paymentTransaction.date) : new Date(),
        nextDueDate: body.paymentTransaction.nextDueDate ? new Date(body.paymentTransaction.nextDueDate) : undefined,
        remark: body.paymentTransaction.remark || "",
        recordedBy: userName,
      });

      // Recalculate total paid & remaining amount
      const totalPaidSoFar = student.payments.reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0);
      student.paidAmount = totalPaidSoFar;
      if (student.courseFee !== undefined && student.courseFee !== null) {
        student.remainingAmount = Math.max(0, Number(student.courseFee) - totalPaidSoFar);
      }
      if (body.paymentTransaction.nextDueDate) {
        student.nextDueDate = new Date(body.paymentTransaction.nextDueDate);
      }
    }

    await student.save();
    return NextResponse.json(student, { status: 200 });
  } catch (error: any) {
    console.error("Error updating institute student:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update institute student" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const student = await InstituteStudent.findById(id);
    if (!student) {
      return NextResponse.json(
        { error: "Institute student not found" },
        { status: 404 },
      );
    }

    if (!["ADMIN", "ACADEMIC", "COUNSELOR"].includes(auth.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    } else if (auth.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only administrators can delete student records" },
        { status: 403 },
      );
    }

    await InstituteStudent.findByIdAndDelete(id);
    return NextResponse.json(
      { message: "Institute student deleted successfully" },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Error deleting institute student:", error);
    return NextResponse.json(
      { error: "Failed to delete institute student" },
      { status: 500 },
    );
  }
}
