import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { memberEmail, submissionIndex, updatedData } = await request.json()

    if (!memberEmail || submissionIndex === undefined || !updatedData) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const submissionKey = `submissions:${memberEmail.replace(/[@.]/g, "_")}`
    console.log(`Editing submission for ${memberEmail}, index ${submissionIndex}`)

    // Get all submissions
    const submissions = await redis.lrange(submissionKey, 0, -1)
    console.log(`Found ${submissions.length} submissions`)

    if (submissionIndex >= submissions.length || submissionIndex < 0) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    // Parse the submission to edit
    let submissionToEdit
    try {
      const rawSubmission = submissions[submissionIndex]
      submissionToEdit = typeof rawSubmission === "string" ? JSON.parse(rawSubmission) : rawSubmission
    } catch (parseError) {
      console.error("Error parsing submission:", parseError)
      return NextResponse.json({ error: "Invalid submission data" }, { status: 500 })
    }

    // Update with new data
    const updatedSubmission = {
      ...submissionToEdit,
      marketResearch: Number.parseInt(updatedData.marketResearch) || submissionToEdit.marketResearch || 0,
      visits: Number.parseInt(updatedData.visits) || submissionToEdit.visits || 0,
      phoneCalls: Number.parseInt(updatedData.phoneCalls) || submissionToEdit.phoneCalls || 0,
      slots: Number.parseInt(updatedData.slots) || submissionToEdit.slots || 0,
      comments: updatedData.comments || submissionToEdit.comments || "",
      lastEditedBy: "MM",
      lastEditedAt: new Date().toISOString(),
    }

    // Replace the submission at the specific index
    await redis.lset(submissionKey, submissionIndex, JSON.stringify(updatedSubmission))

    console.log(`Successfully updated submission for ${memberEmail}`)
    return NextResponse.json({
      success: true,
      message: "Submission updated successfully",
      updatedSubmission,
    })
  } catch (error) {
    console.error("Error editing submission:", error)
    return NextResponse.json(
      {
        error: "Failed to edit submission",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
