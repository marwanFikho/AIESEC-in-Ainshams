import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { message } = await request.json()

    // Get user from session/auth (simplified for demo)
    const memberId = "internal:users:member1" // This should come from auth

    const feedbackRequest = {
      memberId,
      message,
      timestamp: Date.now(),
      date: new Date().toISOString().split("T")[0],
    }

    // Add to MM's feedback requests queue
    await redis.lpush("internal:feedback_requests", JSON.stringify(feedbackRequest))

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error sending feedback request:", error)
    return NextResponse.json({ error: "Failed to send feedback request" }, { status: 500 })
  }
}
