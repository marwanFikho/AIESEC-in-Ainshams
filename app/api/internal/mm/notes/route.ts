import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { memberId, notes } = await request.json()

    // Update member's notes
    await redis.hset(memberId, { notes })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error saving notes:", error)
    return NextResponse.json({ error: "Failed to save notes" }, { status: 500 })
  }
}
