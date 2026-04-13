import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const functionName = url.searchParams.get("function")
    const vpUserId = url.searchParams.get("vpUserId")

    if (!functionName) {
      return NextResponse.json({ error: "Function parameter required" }, { status: 400 })
    }

    console.log("🔍 Fetching team for function:", functionName, "VP User ID:", vpUserId)

    // Get all users from both storage methods
    const members = []
    let assignedMMs = []

    // If we have the VP user ID, get their assigned MMs
    if (vpUserId) {
      const mmKeys = await redis.lrange(`internal:eb:${vpUserId}:mms`, 0, -1)
      console.log("📋 Assigned MM keys for VP:", mmKeys)
      assignedMMs = mmKeys
    }

    // Method 1: Check main internal_users hash
    try {
      const mainUsers = await redis.hgetall("internal_users")
      if (mainUsers && Object.keys(mainUsers).length > 0) {
        console.log(`📊 Found ${Object.keys(mainUsers).length} users in internal_users hash`)

        for (const [email, userData] of Object.entries(mainUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData

            // Enhanced function matching - case insensitive and trimmed
            const userFunction = user.function?.toString().trim().toUpperCase()
            const targetFunction = functionName.toString().trim().toUpperCase()

            console.log(
              `👤 Checking ${user.fullName}: userFunction="${userFunction}", targetFunction="${targetFunction}", role="${user.role}", status="${user.status}"`,
            )

            if (user && userFunction === targetFunction && user.status === "active" && user.role !== "EB") {
              const { password, ...userWithoutPassword } = user
              userWithoutPassword.id = `internal:users:${email.replace("@", "_").replace(".", "_")}`
              userWithoutPassword.email = email

              // Check if this MM is assigned to the VP
              if (user.role === "MM") {
                const isAssigned = assignedMMs.includes(userWithoutPassword.id) || user.assignedToVP === vpUserId
                userWithoutPassword.isAssignedToVP = isAssigned

                // Count members assigned to this MM
                const memberCount = await redis.llen(`internal:mm:${userWithoutPassword.id}:members`)
                userWithoutPassword.memberCount = memberCount

                console.log(`🔧 MM ${user.fullName} - Assigned to VP: ${isAssigned}, Member Count: ${memberCount}`)
              }

              // Check if this member is assigned to any MM
              if (user.role === "Member") {
                userWithoutPassword.assignedToMM = user.assignedToMM || null
                userWithoutPassword.assignedMM = user.assignedMM || null
                userWithoutPassword.assignedMMEmail = user.assignedMMEmail || null

                console.log(
                  `👥 Member ${user.fullName} - assignedToMM: ${userWithoutPassword.assignedToMM}, assignedMM: ${userWithoutPassword.assignedMM}`,
                )
              }

              members.push(userWithoutPassword)
              console.log(`✅ Added ${user.fullName} (${user.role}) to team`)
            } else {
              console.log(`❌ Skipped ${user.fullName}: function mismatch or inactive`)
            }
          } catch (parseError) {
            console.error(`❌ Error parsing user ${email}:`, parseError)
          }
        }
      }
    } catch (error) {
      console.log("⚠️ No internal_users hash found:", error)
    }

    // Method 2: Check individual user keys (internal:users:*)
    const allKeys = await redis.keys("internal:users:*")
    console.log(`🔍 Found ${allKeys.length} direct user keys`)

    for (const userKey of allKeys) {
      try {
        const userData = await redis.hgetall(userKey)
        if (userData && Object.keys(userData).length > 0 && userData.fullName) {
          // Check if we already have this user
          const existingUser = members.find((u) => u.email === userData.email)
          if (!existingUser) {
            // Enhanced function matching
            const userFunction = userData.function?.toString().trim().toUpperCase()
            const targetFunction = functionName.toString().trim().toUpperCase()

            console.log(
              `👤 Direct key check ${userData.fullName}: userFunction="${userFunction}", targetFunction="${targetFunction}"`,
            )

            if (userFunction === targetFunction && userData.status === "active" && userData.role !== "EB") {
              const isActive =
                userData.status === "active" || userData.approved === true || userData.approved === "true"

              const userObj = {
                ...userData,
                id: userKey,
                approved: isActive,
              }

              // Check MM assignments
              if (userData.role === "MM") {
                const isAssigned = assignedMMs.includes(userKey) || userData.assignedToVP === vpUserId
                userObj.isAssignedToVP = isAssigned
                const memberCount = await redis.llen(`internal:mm:${userKey}:members`)
                userObj.memberCount = memberCount
              }

              // Check member assignments
              if (userData.role === "Member") {
                userObj.assignedToMM = userData.assignedToMM || null
                userObj.assignedMM = userData.assignedMM || null
                userObj.assignedMMEmail = userData.assignedMMEmail || null
              }

              members.push(userObj)
              console.log(`✅ Added ${userData.fullName} (${userData.role}) from direct key`)
            }
          }
        }
      } catch (error) {
        console.error(`❌ Error processing user key ${userKey}:`, error)
      }
    }

    console.log(`📊 FINAL RESULTS for function ${functionName}:`)
    console.log(`- Total members found: ${members.length}`)
    console.log(`- MMs found: ${members.filter((m) => m.role === "MM").length}`)
    console.log(`- Regular members found: ${members.filter((m) => m.role === "Member").length}`)
    console.log(
      `- Members list:`,
      members.map((m) => `${m.fullName} (${m.role}) - ${m.function}`),
    )

    return NextResponse.json({ members })
  } catch (error) {
    console.error("❌ Error fetching team members:", error)
    return NextResponse.json({ error: "Failed to fetch team members" }, { status: 500 })
  }
}
