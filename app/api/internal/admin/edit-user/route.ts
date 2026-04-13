import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { email, userData } = await request.json()

    if (!email || !userData) {
      return NextResponse.json({ error: "Email and user data are required" }, { status: 400 })
    }

    // Update user in hash structure
    await redis.hset("internal_users", { [email]: JSON.stringify(userData) })

    // Also update in individual key structure if it exists
    const userKey = `internal:users:${email.replace(/[@.]/g, "_")}`
    const existingUser = await redis.hgetall(userKey)

    if (existingUser && Object.keys(existingUser).length > 0) {
      await redis.hset(userKey, userData)
    }

    console.log(`Updated user ${email}:`, userData)

    return NextResponse.json({ message: "User updated successfully" })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
}
