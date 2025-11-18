import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import TempEmail from "@/models/TempEmail";

export async function POST(request: Request) {
  try {
    await dbConnect();

    const { customTag } = await request.json();
    const namespace = process.env.TESTMAIL_NAMESPACE;

    if (!namespace) {
      return NextResponse.json(
        {
          success: false,
          error: "Server configuration error",
        },
        { status: 500 }
      );
    }

    if (!customTag || customTag.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Custom tag is required",
        },
        { status: 400 }
      );
    }

    // Validate tag (alphanumeric, dots, dashes, underscores only)
    const tagRegex = /^[a-z0-9._-]+$/i;
    if (!tagRegex.test(customTag)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Tag can only contain letters, numbers, dots, dashes, and underscores",
        },
        { status: 400 }
      );
    }

    // Check if tag already exists
    const existing = await TempEmail.findOne({ tag: customTag });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "This tag is already in use",
        },
        { status: 409 }
      );
    }

    const email = `${namespace}.${customTag}@inbox.testmail.app`;

    // Save to MongoDB
    await TempEmail.create({
      email,
      tag: customTag,
    });

    return NextResponse.json({
      success: true,
      email: email,
      tag: customTag,
    });
  } catch (error: any) {
    console.error("Error creating custom email:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create custom email",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
