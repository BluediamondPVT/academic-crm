import { NextResponse, NextRequest } from "next/server";
import connectToDatabase from "@/lib/db";
import Task from "@/models/Task";
import { verifyApiAuth } from "@/utils/authGuard";
import { ROLES } from "@/config/roles";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(request);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const task = await Task.findById(id)
      .populate("assignee", "name email role")
      .populate("assignedBy", "name email role");

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const isAssignee = auth.user.userId === (task.assignee?._id || task.assignee)?.toString();
    const isAdmin = auth.user.role === ROLES.ADMIN;
    if (!isAssignee && !isAdmin) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to view this task" }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: task }, { status: 200 });
  } catch (error) {
    console.error("Error fetching single task:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const auth = await verifyApiAuth(request);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: taskId } = await params;
    const body = await request.json();
    const { status } = body;

    const task = await Task.findById(taskId);
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const isAssignee = auth.user.userId === task.assignee?.toString();
    const isAdmin = auth.user.role === ROLES.ADMIN;
    if (!isAssignee && !isAdmin) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to update this task" }, { status: 403 });
    }

    // Only Admin can modify metadata (title, description, priority, dueDate, assignee)
    if (isAdmin) {
      if (body.title && typeof body.title === "string") task.title = body.title.trim();
      if (body.description) task.description = body.description;
      if (body.priority && ['LOW', 'MEDIUM', 'HIGH'].includes(body.priority)) {
        task.priority = body.priority;
      }
      if (body.dueDate) task.dueDate = new Date(body.dueDate);
    }

    // Both Admin and Assignee can update task progress status
    if (status && ['PENDING', 'IN_PROGRESS', 'COMPLETED'].includes(status)) {
      task.status = status;
    }

    await task.save();

    const updatedTask = await Task.findById(taskId)
      .populate("assignee", "name email role")
      .populate("assignedBy", "name email role");

    return NextResponse.json({ success: true, message: "Task updated successfully", data: updatedTask }, { status: 200 });
  } catch (error) {
    console.error("Error updating single task:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
