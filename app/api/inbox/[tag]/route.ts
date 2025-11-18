import { NextResponse } from "next/server";
import axios from "axios";
import dbConnect from "@/lib/mongodb";
import Email from "@/models/Email";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ tag: string }> }
) {
  try {
    await dbConnect();

    const { tag } = await params;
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

    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "20";

    // Fetch from TestMail API
    const response = await axios.get("https://api.testmail.app/api/json", {
      params: {
        apikey: apiKey,
        namespace: namespace,
        tag: tag,
        livequery: false, // Changed to false to avoid long waits
        limit: limit,
      },
    });

    const emails = response.data.emails || [];

    // Save new emails to MongoDB
    if (emails.length > 0) {
      for (const email of emails) {
        try {
          await Email.findOneAndUpdate(
            { oid: email.oid },
            {
              oid: email.oid,
              tag: tag,
              from: email.from,
              subject: email.subject,
              text: email.text,
              html: email.html,
              timestamp: email.timestamp,
            },
            { upsert: true, new: true }
          );
        } catch (err) {
          console.error("Error saving email:", err);
        }
      }
    }

    // Get emails from MongoDB (this persists across refreshes)
    const savedEmails = await Email.find({ tag })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .lean();

    return NextResponse.json({
      success: true,
      emails: savedEmails,
      count: savedEmails.length,
    });
  } catch (error: any) {
    console.error(
      "Error fetching inbox:",
      error.response?.data || error.message
    );
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch inbox",
        details: error.response?.data || error.message,
      },
      { status: 500 }
    );
  }
}
