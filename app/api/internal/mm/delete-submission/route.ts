import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { memberEmail, submissionIndex } = await request.json()

    if (!memberEmail || submissionIndex === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const submissionKey = `submissions:${memberEmail.replace(/[@.]/g, "_")}`
    console.log(`Deleting submission for ${memberEmail}, index ${submissionIndex}`)

    // Get all submissions
    const submissions = await redis.lrange(submissionKey, 0, -1)
    console.log(`Found ${submissions.length} submissions`)

    if (submissionIndex >= submissions.length || submissionIndex < 0) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    // Get the submission to delete for logging
    let submissionToDelete
    try {
      const rawSubmission = submissions[submissionIndex]
      submissionToDelete = typeof rawSubmission === "string" ? JSON.parse(rawSubmission) : rawSubmission
      console.log(`Deleting submission from ${submissionToDelete.date}`)
    } catch (parseError) {
      console.error("Error parsing submission to delete:", parseError)
    }

    // Remove the submission at the specific index
    // Redis doesn't have a direct way to remove by index, so we need to:
    // 1. Get all submissions
    // 2. Remove the one at the specified index
    // 3. Clear the list
    // 4. Re-add all remaining submissions

    const remainingSubmissions = submissions.filter((_, index) => index !== submissionIndex)

    // Clear the list
    await redis.del(submissionKey)

    // Re-add remaining submissions if any
    if (remainingSubmissions.length > 0) {
      await redis.lpush(submissionKey, ...remainingSubmissions)
    }

    console.log(`Successfully deleted submission for ${memberEmail}`)
    return NextResponse.json({
      success: true,
      message: "Submission deleted successfully",
      remainingCount: remainingSubmissions.length,
    })
  } catch (error) {
    console.error("Error deleting submission:", error)
    return NextResponse.json(
      {
        error: "Failed to delete submission",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
