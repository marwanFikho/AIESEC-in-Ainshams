import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { marketResearch, visits, phoneCalls, slots, comments, userId = "user_jana", userName = "Jana" } = body

    const submission = {
      date: new Date().toISOString().split("T")[0],
      marketResearch: Number.parseInt(marketResearch) || 0,
      visits: Number.parseInt(visits) || 0,
      phoneCalls: Number.parseInt(phoneCalls) || 0,
      slots: Number.parseInt(slots) || 0,
      comments: comments || "",
      userId,
      userName,
    }

    // Try Redis first if available
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      try {
        const { Redis } = await import("@upstash/redis")
        const redis = new Redis({
          url: process.env.KV_REST_API_URL,
          token: process.env.KV_REST_API_TOKEN,
        })

        const submissionKey = `internal:submission:${userId}:${submission.date}`
        await redis.hset(submissionKey, submission)

        console.log("✅ Submission saved to Redis:", submission)
        return NextResponse.json({ success: true, message: "Submission saved to Redis" })
      } catch (redisError) {
        console.warn("Redis save failed:", redisError.message)
      }
    }

    // When Redis is unavailable, just return success
    // In a real app, you might want to save to a local database or file
    console.log("📝 Submission received (Redis unavailable):", submission)
    return NextResponse.json({ success: true, message: "Submission received (Redis unavailable)" })
  } catch (error) {
    console.error("Error submitting data:", error)
    return NextResponse.json({ error: "Failed to submit data" }, { status: 500 })
  }
}
