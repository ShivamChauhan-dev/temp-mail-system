import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import TempEmail from "@/models/TempEmail";
import Email from "@/models/Email";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tag: string }> }
) {
  try {
    await dbConnect();
    const { tag } = await params;

    // Delete the temp email
    await TempEmail.findOneAndDelete({ tag });

    // Delete all associated emails
    await Email.deleteMany({ tag });

    return NextResponse.json({
      success: true,
      message: "Email and all messages deleted successfully",
    });
  } catch (error: any) {
    console.error("Error deleting email:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete email",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
