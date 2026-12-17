import { NextResponse, NextRequest } from "next/server";
import connectToDatabase from "@/lib/db";
import InstituteStudent from "@/models/InstituteStudent";
import { verifyApiAuth } from "@/utils/authGuard";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: 401 },
      );
    }

    let filter: any = {};
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope");

    if (auth.user.role === "COUNSELOR") {
      if (scope === "admissions") {
        // Counselors can view all counselors' confirmed admissions
        filter = { status: { $in: ["Admission", "Enrolled"] } };
      } else {
        // On Leads, each counselor only sees their own leads
        const userIdStr = (auth.user as any).userId?.toString();
        const userName =
          (auth.user as any).name || req.cookies.get("userName")?.value;
        const orConditions: any[] = [];
        if (userIdStr) orConditions.push({ counselorId: userIdStr });
        if (userName) orConditions.push({ counselorName: userName });
        filter = orConditions.length > 0 ? { $or: orConditions } : { _id: null };
      }
    } else if (auth.user.role === "ADMIN" || auth.user.role === "ACADEMIC") {
      const filterCounselorId = searchParams.get("counselorId");
      const filterCounselorName = searchParams.get("counselorName");
      if (filterCounselorId && filterCounselorId !== "ALL") {
        filter.counselorId = filterCounselorId;
      } else if (filterCounselorName && filterCounselorName !== "ALL") {
        filter.counselorName = filterCounselorName;
      }
    } else {
      filter = { _id: null };
    }

    // URL Query Filters
    const search = searchParams.get("search");
    const course = searchParams.get("course");
    const status = searchParams.get("status");
    const branch = searchParams.get("branch");
    const source = searchParams.get("source");

    if (course && course !== "ALL") {
      filter.course = course;
    }

    if (branch && branch !== "ALL") {
      filter.branch = branch;
    }

    if (status && status !== "ALL") {
      filter.status = status;
    }

    if (source && source !== "ALL") {
      filter.enquiredFrom = source;
    }

    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search.trim(), "i");
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { mobile: searchRegex },
          { city: searchRegex },
          { course: searchRegex },
        ],
      });
    }

    const students = await InstituteStudent.find(filter).sort({
      createdAt: -1,
    });
    return NextResponse.json(students, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching institute students:", error);
    return NextResponse.json(
      { error: "Failed to fetch institute students" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(req);
    if (auth.error || !auth.user) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const {
      firstName,
      middleName,
      lastName,
      parentName,
      mobile,
      branch,
      alternateMobile,
      parentEmail,
      address,
      dob,
      gender,
      course,
      qualification,
      fatherOccupation,
      institutionName,
      city,
      enquiredFrom,
      status,
      remark,
      courseFee,
      paidAmount,
      paymentMode,
      transactionId,
      batchTiming,
      nextDueDate,
    } = body;

    // Validate required fields
    if (!firstName || !firstName.trim()) {
      return NextResponse.json(
        { error: "First name is required" },
        { status: 400 },
      );
    }

    if (!mobile || !mobile.trim()) {
      return NextResponse.json(
        { error: "Mobile number is required" },
        { status: 400 },
      );
    }

    if (!course || !course.trim()) {
      return NextResponse.json(
        { error: "Course selection is required" },
        { status: 400 },
      );
    }

    const counselorId = (auth.user as any).userId?.toString() || "";
    const counselorName =
      (auth.user as any).name ||
      req.cookies.get("userName")?.value ||
      "Counselor";
    const counselorRole = auth.user.role;

    const initialRemarkHistory = [];
    if (remark && remark.trim() !== "") {
      initialRemarkHistory.push({
        remark: remark.trim(),
        updatedAt: new Date(),
        status: status || "New Lead",
        updatedBy: counselorName,
      });
    }

    const numFee = Number(courseFee) || 0;
    const numPaid = Number(paidAmount) || 0;
    const initialPayments: any[] = [];
    if (numPaid > 0) {
      initialPayments.push({
        amount: numPaid,
        paymentMode: paymentMode || "Cash",
        transactionId: transactionId || "",
        date: new Date(),
        remark: remark || "Initial Admission Payment",
        recordedBy: counselorName,
        nextDueDate: nextDueDate ? new Date(nextDueDate) : undefined,
      });
    }

    const newStudent = await InstituteStudent.create({
      firstName: firstName.trim(),
      middleName: middleName ? middleName.trim() : "",
      lastName: lastName ? lastName.trim() : "",
      parentName: parentName ? parentName.trim() : "",
      mobile: mobile.trim(),
      branch: branch ? branch.trim() : "",
      alternateMobile: alternateMobile ? alternateMobile.trim() : "",
      parentEmail: parentEmail ? parentEmail.trim().toLowerCase() : "",
      address: address ? address.trim() : "",
      dob: dob || "",
      gender: gender || "",
      course: course.trim(),
      qualification: qualification ? qualification.trim() : "",
      fatherOccupation: fatherOccupation ? fatherOccupation.trim() : "",
      institutionName: institutionName ? institutionName.trim() : "",
      city: city ? city.trim() : "",
      enquiredFrom: enquiredFrom ? enquiredFrom.trim() : "Walk-in",
      status: status || "New Lead",
      counselorId,
      counselorName,
      counselorRole,
      remark: remark ? remark.trim() : "",
      remarkUpdatedAt: remark ? new Date() : undefined,
      remarkHistory: initialRemarkHistory,
      courseFee: numFee,
      paidAmount: numPaid,
      remainingAmount: Math.max(0, numFee - numPaid),
      batchTiming: batchTiming ? batchTiming.trim() : "",
      nextDueDate: nextDueDate ? new Date(nextDueDate) : undefined,
      admissionDate: status === "Admission" ? new Date() : undefined,
      payments: initialPayments,
    });

    return NextResponse.json(newStudent, { status: 201 });
  } catch (error: any) {
    console.error("Error creating institute student enquiry:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create institute enquiry" },
      { status: 500 },
    );
  }
}
