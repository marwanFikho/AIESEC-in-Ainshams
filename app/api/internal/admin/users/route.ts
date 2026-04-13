import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

let redis: Redis | null = null

try {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    redis = new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    })
  }
} catch (error) {
  console.error("Failed to initialize Redis:", error)
}

export async function GET() {
  try {
    if (!redis) {
      console.error("[v0] Redis not initialized")
      return NextResponse.json(
        {
          error: "Database connection failed",
          users: [],
          active: [],
          pending: [],
          details: "Redis is not available",
        },
        { status: 503 },
      )
    }

    console.log("[v0] Fetching users from Redis...")

    const users: any[] = []
    const pendingUsers: any[] = []

    // Method 1: Check main internal_users hash directly (no keys() call)
    try {
      if (!redis) throw new Error("Redis not available")
      
      console.log("[v0] Attempting to fetch internal_users hash...")
      const mainUsers = await redis.hgetall("internal_users")
      if (mainUsers && Object.keys(mainUsers).length > 0) {
        console.log(`📊 Found ${Object.keys(mainUsers).length} users in internal_users hash`)

        for (const [email, userData] of Object.entries(mainUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData
            if (user && user.fullName) {
              const isActive = user.approved === true || user.approved === "true" || user.status === "active"

              const userObj = {
                ...user,
                email,
                id: `internal:users:${email.replace("@", "_").replace(".", "_")}`,
                approved: isActive,
                assignedMM: user.assignedMM || (user.assignedToMM ? await getUserNameById(user.assignedToMM) : null),
                assignedVP: user.assignedVP || (user.assignedToVP ? await getUserNameById(user.assignedToVP) : null),
              }

              users.push(userObj)
              if (!isActive) {
                pendingUsers.push(userObj)
              }

              console.log(`👤 ${userObj.fullName} (${userObj.role}) - ${isActive ? "Active" : "Pending"}`)
            }
          } catch (parseError) {
            console.error(`❌ Error parsing user ${email}:`, parseError)
          }
        }
      }
    } catch (error) {
      console.log("No internal_users hash found:", error)
    }

    const activeUsers = users.filter((user) => user.approved)

    console.log(
      `✅ FINAL COUNT - Total: ${users.length}, Active: ${activeUsers.length}, Pending: ${pendingUsers.length}`,
    )
    console.log(
      "[v0] All users found:",
      users.map((u) => `${u.fullName} (${u.email}) - ${u.role} - ${u.approved ? "Active" : "Pending"}`),
    )

    return NextResponse.json({
      users: users,
      active: activeUsers,
      pending: pendingUsers,
      debug: {
        foundUsers: users.length,
        activeUsers: activeUsers.length,
        pendingUsers: pendingUsers.length,
      },
    })
  } catch (error) {
    console.error("❌ Error fetching users:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch users",
        users: [],
        active: [],
        pending: [],
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

// Helper function to get user name by ID
async function getUserNameById(userId: string): Promise<string | null> {
  try {
    if (!redis) {
      console.error("Redis not available for getUserNameById")
      return null
    }

    // Try direct hash lookup first
    try {
      const userData = await redis.hgetall(userId)
      if (userData && userData.fullName) {
        return userData.fullName
      }
    } catch (error) {
      console.error(`Error fetching ${userId}:`, error)
    }

    // Try main hash lookup
    try {
      const allUsers = await redis.hgetall("internal_users")
      if (allUsers) {
        for (const [email, data] of Object.entries(allUsers)) {
          const user = typeof data === "string" ? JSON.parse(data) : data
          const userIdFromEmail = `internal:users:${email.replace("@", "_").replace(".", "_")}`
          if (userIdFromEmail === userId || user.id === userId) {
            return user.fullName || null
          }
        }
      }
    } catch (error) {
      console.error(`❌ Error fetching user name for ${userId}:`, error)
      return null
    }

    return null
  } catch (error) {
    console.error(`❌ Error fetching user name for ${userId}:`, error)
    return null
  }
}
