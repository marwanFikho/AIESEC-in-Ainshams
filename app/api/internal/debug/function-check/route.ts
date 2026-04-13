import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET() {
  try {
    console.log("🔍 DEBUG: Checking all users and their functions...")

    const allUsers = []

    // Check main internal_users hash
    try {
      const mainUsers = await redis.hgetall("internal_users")
      if (mainUsers && Object.keys(mainUsers).length > 0) {
        for (const [email, userData] of Object.entries(mainUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData
            if (user && user.fullName) {
              allUsers.push({
                name: user.fullName,
                email: email,
                function: user.function,
                role: user.role,
                status: user.status,
                approved: user.approved,
                source: "internal_users_hash",
              })
            }
          } catch (parseError) {
            console.error(`Error parsing user ${email}:`, parseError)
          }
        }
      }
    } catch (error) {
      console.log("No internal_users hash found")
    }

    // Check individual user keys
    const allKeys = await redis.keys("internal:users:*")
    for (const userKey of allKeys) {
      try {
        const userData = await redis.hgetall(userKey)
        if (userData && userData.fullName) {
          // Check if we already have this user
          const existingUser = allUsers.find((u) => u.email === userData.email)
          if (!existingUser) {
            allUsers.push({
              name: userData.fullName,
              email: userData.email,
              function: userData.function,
              role: userData.role,
              status: userData.status,
              approved: userData.approved,
              source: "direct_key",
            })
          }
        }
      } catch (error) {
        console.error(`Error processing key ${userKey}:`, error)
      }
    }

    // Group by function
    const byFunction = {}
    allUsers.forEach((user) => {
      const func = user.function || "NO_FUNCTION"
      if (!byFunction[func]) {
        byFunction[func] = []
      }
      byFunction[func].push(user)
    })

    console.log("📊 Users by function:", byFunction)

    return NextResponse.json({
      totalUsers: allUsers.length,
      allUsers: allUsers,
      byFunction: byFunction,
      debug: {
        message: "Check console for detailed logs",
      },
    })
  } catch (error) {
    console.error("Error in function check:", error)
    return NextResponse.json({ error: "Failed to check functions" }, { status: 500 })
  }
}
