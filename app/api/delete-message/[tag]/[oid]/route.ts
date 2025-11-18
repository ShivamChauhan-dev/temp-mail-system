import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Email from "@/models/Email";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tag: string; oid: string }> }
) {
  try {
    await dbConnect();
    const { tag, oid } = await params;

    // Delete specific email message
    const result = await Email.findOneAndDelete({ tag, oid });

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          error: "Message not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error: any) {
    console.error("Error deleting message:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete message",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
