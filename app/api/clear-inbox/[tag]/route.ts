import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Email from "@/models/Email";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tag: string }> }
) {
  try {
    await dbConnect();
    const { tag } = await params;

    // Delete all messages for this tag
    const result = await Email.deleteMany({ tag });

    return NextResponse.json({
      success: true,
      message: `Deleted ${result.deletedCount} messages`,
      deletedCount: result.deletedCount,
    });
  } catch (error: any) {
    console.error("Error clearing inbox:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to clear inbox",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
