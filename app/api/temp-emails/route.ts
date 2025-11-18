import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import TempEmail from "@/models/TempEmail";

export async function GET() {
  try {
    await dbConnect();

    // Get all temp emails sorted by creation date (newest first)
    const tempEmails = await TempEmail.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      success: true,
      emails: tempEmails,
      count: tempEmails.length,
    });
  } catch (error: any) {
    console.error("Error fetching temp emails:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch temp emails",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
