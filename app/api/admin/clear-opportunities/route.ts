import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST() {
  try {
    // Clear all opportunities from admin dashboard
    await redis.set("admin:opportunities", [])

    // Clear all projects from projects page
    await redis.set("aiesec:projects", [])

    return NextResponse.json({
      success: true,
      message: "All opportunities cleared successfully",
    })
  } catch (error) {
    console.error("Error clearing opportunities:", error)
    return NextResponse.json({ error: "Failed to clear opportunities" }, { status: 500 })
  }
}
