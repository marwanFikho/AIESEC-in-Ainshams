import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    console.log(`🔍 Attempting to remove user: ${email}`)

    // Generate all possible user key variations
    const emailKey = email.replace(/[@.]/g, "_")
    const possibleKeys = [
      `internal:users:${emailKey}`,
      `internal:users:${email}`,
      `user:${emailKey}`,
      `user:${email}`,
      emailKey,
      email,
    ]

    console.log(`🔍 Checking possible keys:`, possibleKeys)

    let userData = null
    let foundKey = null

    // Try to find the user in any of the possible locations
    for (const key of possibleKeys) {
      try {
        const data = await redis.hgetall(key)
        if (data && Object.keys(data).length > 0) {
          userData = data
          foundKey = key
          console.log(`✅ Found user at key: ${key}`, data)
          break
        }
      } catch (error) {
        console.log(`❌ Key ${key} not found or error:`, error)
      }
    }

    // Also check the main internal_users hash
    if (!userData) {
      try {
        const hashData = await redis.hget("internal_users", email)
        if (hashData) {
          userData = typeof hashData === "string" ? JSON.parse(hashData) : hashData
          foundKey = "internal_users"
          console.log(`✅ Found user in internal_users hash:`, userData)
        }
      } catch (error) {
        console.log(`❌ Error checking internal_users hash:`, error)
      }
    }

    // If still not found, search all keys containing the email
    if (!userData) {
      console.log(`🔍 Searching all Redis keys for: ${email}`)
      try {
        const allKeys = await redis.keys("*")
        for (const key of allKeys) {
          if (key.includes(email) || key.includes(emailKey)) {
            try {
              const data = await redis.hgetall(key)
              if (data && Object.keys(data).length > 0 && (data.email === email || data.email?.includes(email))) {
                userData = data
                foundKey = key
                console.log(`✅ Found user in key search: ${key}`, data)
                break
              }
            } catch (error) {
              console.log(`❌ Error checking key ${key}:`, error)
            }
          }
        }
      } catch (error) {
        console.log(`❌ Error searching all keys:`, error)
      }
    }

    if (!userData) {
      console.log(`❌ User ${email} not found in any Redis location`)
      return NextResponse.json({ error: "User not found in any Redis location" }, { status: 404 })
    }

    console.log(`🗑️ Removing user: ${userData.fullName} (${email}) from key: ${foundKey}`)

    // Handle assignment cleanup based on role
    if (userData.role === "Member" && userData.assignedToMM) {
      console.log(`🔄 Removing member assignment from MM: ${userData.assignedToMM}`)
      try {
        const mmData = await redis.hgetall(userData.assignedToMM)
        if (mmData) {
          const currentCount = Number.parseInt(mmData.memberCount || "0")
          await redis.hset(userData.assignedToMM, { memberCount: Math.max(0, currentCount - 1) })
        }
      } catch (error) {
        console.log(`❌ Error updating MM member count:`, error)
      }
    }

    if (userData.role === "MM") {
      console.log(`🔄 Reassigning members from MM: ${userData.fullName}`)
      try {
        const allKeys = await redis.keys("*")
        for (const key of allKeys) {
          try {
            const user = await redis.hgetall(key)
            if (user && user.assignedToMM === foundKey) {
              await redis.hdel(key, "assignedToMM")
              console.log(`✅ Unassigned member: ${user.fullName}`)
            }
          } catch (error) {
            console.log(`❌ Error checking/updating key ${key}:`, error)
          }
        }
      } catch (error) {
        console.log(`❌ Error reassigning members:`, error)
      }
    }

    if (userData.role === "EB") {
      console.log(`🔄 Reassigning MMs from VP: ${userData.fullName}`)
      try {
        const allKeys = await redis.keys("*")
        for (const key of allKeys) {
          try {
            const user = await redis.hgetall(key)
            if (user && user.assignedToVP === foundKey) {
              await redis.hdel(key, "assignedToVP", "assignedVP", "isAssignedToVP")
              console.log(`✅ Unassigned MM: ${user.fullName}`)
            }
          } catch (error) {
            console.log(`❌ Error checking/updating key ${key}:`, error)
          }
        }
      } catch (error) {
        console.log(`❌ Error reassigning MMs:`, error)
      }
    }

    // Remove user from ALL possible locations
    const removalPromises = []

    // Remove from the found key
    if (foundKey === "internal_users") {
      removalPromises.push(redis.hdel("internal_users", email))
    } else {
      removalPromises.push(redis.del(foundKey))
    }

    // Remove from all other possible locations (just in case)
    for (const key of possibleKeys) {
      if (key !== foundKey) {
        removalPromises.push(redis.del(key).catch(() => {})) // Ignore errors for non-existent keys
      }
    }

    // Remove from internal_users hash if not already done
    if (foundKey !== "internal_users") {
      removalPromises.push(redis.hdel("internal_users", email).catch(() => {}))
    }

    // Remove from pending approvals
    removalPromises.push(redis.lrem("internal:pending_approvals", 0, foundKey).catch(() => {}))

    // Clean up messages
    try {
      const messageKeys = await redis.keys(`messages:*${foundKey}*`)
      for (const key of messageKeys) {
        removalPromises.push(redis.del(key).catch(() => {}))
      }
      removalPromises.push(redis.del(`unread:${foundKey}`).catch(() => {}))
    } catch (error) {
      console.log(`❌ Error cleaning up messages:`, error)
    }

    // Execute all removals
    await Promise.all(removalPromises)

    // Trigger assignment sync
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/internal/sync/assignments`, {
        method: "POST",
      })
    } catch (error) {
      console.log(`❌ Error triggering sync:`, error)
    }

    console.log(`✅ Successfully removed user: ${email}`)

    return NextResponse.json({
      success: true,
      message: `User ${userData.fullName} removed successfully from all locations and assignments updated`,
    })
  } catch (error) {
    console.error("❌ Error removing user:", error)
    return NextResponse.json({ error: "Failed to remove user" }, { status: 500 })
  }
}
