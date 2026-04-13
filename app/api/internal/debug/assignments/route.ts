import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET() {
  try {
    const allKeys = await redis.keys("internal:users:*")
    const users = []
    const assignments = {}

    // Get all users
    for (const key of allKeys) {
      const user = await redis.hgetall(key)
      if (user) {
        const { password, ...userWithoutPassword } = user
        userWithoutPassword.id = key
        users.push(userWithoutPassword)

        // If this is an EB, get their assigned MMs
        if (user.role === "EB") {
          const assignedMMs = await redis.lrange(`internal:eb:${key}:mms`, 0, -1)
          assignments[key] = assignedMMs
        }
      }
    }

    return NextResponse.json({
      users: users.sort((a, b) => a.role.localeCompare(b.role)),
      assignments,
      totalUsers: users.length,
      ebCount: users.filter((u) => u.role === "EB").length,
      mmCount: users.filter((u) => u.role === "MM").length,
      memberCount: users.filter((u) => u.role === "Member").length,
    })
  } catch (error) {
    console.error("Error in debug assignments:", error)
    return NextResponse.json({ error: "Failed to fetch debug info" }, { status: 500 })
  }
}
