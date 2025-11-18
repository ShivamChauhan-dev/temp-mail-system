import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ tag: string; messageId: string }> }
) {
  try {
    const { tag, messageId } = await params;
    const apiKey = process.env.TESTMAIL_API_KEY;
    const namespace = process.env.TESTMAIL_NAMESPACE;

    if (!apiKey || !namespace) {
      return NextResponse.json(
        {
          success: false,
          error: "Server configuration error",
        },
        { status: 500 }
      );
    }

    const response = await axios.get("https://api.testmail.app/api/json", {
      params: {
        apikey: apiKey,
        namespace: namespace,
        tag: tag,
        livequery: true,
      },
    });

    const emails = response.data.emails || [];
    const message = emails.find((email: any) => email.oid === messageId);

    if (message) {
      return NextResponse.json({
        success: true,
        message: message,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Message not found",
        },
        { status: 404 }
      );
    }
  } catch (error: any) {
    console.error(
      "Error fetching message:",
      error.response?.data || error.message
    );
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch message",
        details: error.response?.data || error.message,
      },
      { status: 500 }
    );
  }
}
