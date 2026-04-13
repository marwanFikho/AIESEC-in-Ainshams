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

    console.log(`🔄 Approving user: ${email}`)

    // Get all users from ALL possible locations
    let allUsers = {}
    let userData = null
    let userLocation = null

    // Method 1: Check main hash
    try {
      const mainUsers = await redis.hgetall("internal_users")
      if (mainUsers && mainUsers[email]) {
        allUsers = mainUsers
        userData = typeof mainUsers[email] === "string" ? JSON.parse(mainUsers[email]) : mainUsers[email]
        userLocation = "main_hash"
        console.log(`✅ Found user in main hash`)
      }
    } catch (e) {
      console.log("No main hash found")
    }

    // Method 2: Check individual key if not found in main hash
    if (!userData) {
      try {
        const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`
        const individualUser = await redis.hgetall(userKey)
        if (individualUser && Object.keys(individualUser).length > 0) {
          userData = individualUser
          userLocation = "individual_key"
          console.log(`✅ Found user in individual key: ${userKey}`)
        }
      } catch (e) {
        console.log("No individual key found")
      }
    }

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const userId = `internal:users:${email.replace("@", "_").replace(".", "_")}`

    // Update user status
    const updatedUser = {
      ...userData,
      approved: true,
      status: "active",
      approvedAt: new Date().toISOString(),
    }

    console.log(
      `👤 User details: ${updatedUser.fullName} - Role: ${updatedUser.role} - Function: ${updatedUser.function}`,
    )

    // AUTOMATIC ASSIGNMENT LOGIC (EXACTLY LIKE MALAK'S CASE)
    if (updatedUser.role === "MM" && updatedUser.function) {
      console.log(`🎯 AUTO-ASSIGNING MM ${updatedUser.fullName} with function ${updatedUser.function}`)

      // Get all users to find matching VP
      let allUsersForMatching = {}

      // Try main hash first
      try {
        const mainUsers = await redis.hgetall("internal_users")
        if (mainUsers) {
          allUsersForMatching = mainUsers
        }
      } catch (e) {
        console.log("No main hash for matching")
      }

      // If no main hash, get all individual keys
      if (Object.keys(allUsersForMatching).length === 0) {
        try {
          const allKeys = await redis.keys("internal:users:*")
          for (const key of allKeys) {
            const keyData = await redis.hgetall(key)
            if (keyData && keyData.email) {
              allUsersForMatching[keyData.email] = keyData
            }
          }
        } catch (e) {
          console.log("Error getting individual keys for matching")
        }
      }

      console.log(`🔍 Searching among ${Object.keys(allUsersForMatching).length} users for matching VP`)

      // Find VP with same function
      let matchingVP = null
      for (const [vpEmail, vpData] of Object.entries(allUsersForMatching)) {
        try {
          const vp = typeof vpData === "string" ? JSON.parse(vpData) : vpData
          console.log(
            `🔍 Checking VP: ${vp.fullName} - Role: ${vp.role} - Function: ${vp.function} - Approved: ${vp.approved}`,
          )

          if (
            vp.role === "EB" &&
            vp.function === updatedUser.function &&
            (vp.approved === true || vp.approved === "true" || vp.status === "active")
          ) {
            matchingVP = {
              ...vp,
              email: vpEmail,
              id: `internal:users:${vpEmail.replace("@", "_").replace(".", "_")}`,
            }
            console.log(`✅ FOUND MATCHING VP: ${matchingVP.fullName} (${matchingVP.function})`)
            break
          }
        } catch (parseError) {
          console.log(`Error parsing VP data for ${vpEmail}:`, parseError)
        }
      }

      if (matchingVP) {
        // Apply assignment (EXACTLY like Malak's case)
        updatedUser.assignedToVP = matchingVP.id
        updatedUser.assignedVP = matchingVP.fullName
        updatedUser.isAssignedToVP = true

        console.log(
          `✅ AUTO-ASSIGNED: ${updatedUser.fullName} (${updatedUser.function}) → ${matchingVP.fullName} (${matchingVP.function})`,
        )
      } else {
        console.log(`❌ NO MATCHING VP FOUND for ${updatedUser.fullName} with function: ${updatedUser.function}`)

        // Log all available VPs for debugging
        console.log("Available VPs:")
        for (const [vpEmail, vpData] of Object.entries(allUsersForMatching)) {
          try {
            const vp = typeof vpData === "string" ? JSON.parse(vpData) : vpData
            if (vp.role === "EB") {
              console.log(`  - ${vp.fullName} (${vp.function}) - Approved: ${vp.approved}`)
            }
          } catch (e) {
            // Skip invalid data
          }
        }
      }
    }

    // Save updated user in the same location where we found it
    if (userLocation === "main_hash") {
      await redis.hset("internal_users", { [email]: JSON.stringify(updatedUser) })
      console.log(`💾 Saved user to main hash`)
    } else if (userLocation === "individual_key") {
      const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`
      await redis.hset(userKey, updatedUser)
      console.log(`💾 Saved user to individual key: ${userKey}`)
    }

    // Remove from pending approvals
    await redis.lrem("internal:pending_approvals", 0, userId)

    console.log(`✅ User approved: ${updatedUser.fullName} (${email})`)

    return NextResponse.json({
      success: true,
      message: `User ${updatedUser.fullName} approved successfully`,
      autoAssigned: !!updatedUser.assignedToVP,
      assignedTo: updatedUser.assignedVP || null,
    })
  } catch (error) {
    console.error("❌ Error approving user:", error)
    return NextResponse.json(
      {
        error: "Failed to approve user",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
