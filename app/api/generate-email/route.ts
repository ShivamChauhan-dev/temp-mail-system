import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import TempEmail from "@/models/TempEmail";

function generateRandomTag() {
  const randomString = Math.random().toString(36).substring(2, 10);
  return randomString;
}

export async function POST() {
  try {
    await dbConnect();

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

    const tag = generateRandomTag();
    const email = `${namespace}.${tag}@inbox.testmail.app`;

    // Save to MongoDB
    await TempEmail.create({
      email,
      tag,
    });

    return NextResponse.json({
      success: true,
      email: email,
      tag: tag,
    });
  } catch (error) {
    console.error("Error generating email:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate email",
      },
      { status: 500 }
    );
  }
}
