import { NextResponse } from "next/server"

// Mock data for when Redis is unavailable
const mockSubmissions = [
  {
    date: "2025-01-09",
    marketResearch: 4,
    visits: 2,
    phoneCalls: 8,
    slots: 0,
    comments: "Great progress on market research today",
    userId: "user_jana",
    userName: "Jana",
  },
  {
    date: "2025-01-08",
    marketResearch: 2,
    visits: 1,
    phoneCalls: 5,
    slots: 1,
    comments: "Good day overall",
    userId: "user_jana",
    userName: "Jana",
  },
]

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") || "user_jana"

    // Try Redis first if available
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      try {
        const { Redis } = await import("@upstash/redis")
        const redis = new Redis({
          url: process.env.KV_REST_API_URL,
          token: process.env.KV_REST_API_TOKEN,
        })

        const keys = await redis.keys(`internal:submission:${userId}:*`)
        if (keys.length > 0) {
          const submissions = []
          for (const key of keys) {
            const submission = await redis.hgetall(key)
            if (submission) {
              submissions.push({
                date: submission.date,
                marketResearch: Number.parseInt(submission.marketResearch) || 0,
                visits: Number.parseInt(submission.visits) || 0,
                phoneCalls: Number.parseInt(submission.phoneCalls) || 0,
                slots: Number.parseInt(submission.slots) || 0,
                comments: submission.comments || "",
                userId: submission.userId,
                userName: submission.userName,
              })
            }
          }

          submissions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          return NextResponse.json(submissions)
        }
      } catch (redisError) {
        console.warn("Redis unavailable, using mock data:", redisError.message)
      }
    }

    // Return mock data when Redis is unavailable
    return NextResponse.json(mockSubmissions)
  } catch (error) {
    console.error("Error fetching submissions:", error)
    return NextResponse.json(mockSubmissions)
  }
}
