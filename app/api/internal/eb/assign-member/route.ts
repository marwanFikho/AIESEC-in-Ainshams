import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { memberId, mmId } = await request.json()

    console.log(`🔄 ASSIGNMENT REQUEST: member=${memberId}, MM=${mmId}`)

    // Enhanced user search across ALL storage methods
    const allUsers = new Map()

    // Method 1: Search main internal_users hash
    try {
      const hashUsers = await redis.hgetall("internal_users")
      if (hashUsers && Object.keys(hashUsers).length > 0) {
        console.log(`📊 Found ${Object.keys(hashUsers).length} users in internal_users hash`)

        for (const [email, userData] of Object.entries(hashUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData
            if (user && user.email) {
              const userKey = `internal:users:${email.replace(/[@.]/g, "_")}`
              allUsers.set(userKey, { ...user, email, id: userKey })
              allUsers.set(email, { ...user, email, id: userKey }) // Also store by email
              console.log(`✅ Indexed user: ${user.fullName} (${email}) -> ${userKey}`)
            }
          } catch (error) {
            console.log(`❌ Error parsing user ${email}:`, error)
          }
        }
      }
    } catch (error) {
      console.log(`⚠️ Error accessing internal_users hash:`, error)
    }

    // Method 2: Search individual user keys
    try {
      const allKeys = await redis.keys("internal:users:*")
      console.log(`🔍 Found ${allKeys.length} individual user keys`)

      for (const key of allKeys) {
        try {
          const userData = await redis.hgetall(key)
          if (userData && userData.email && userData.fullName) {
            const userObj = { ...userData, id: key }
            allUsers.set(key, userObj)
            allUsers.set(userData.email, userObj) // Also store by email
            console.log(`✅ Indexed direct key: ${userData.fullName} (${userData.email}) -> ${key}`)
          }
        } catch (error) {
          console.log(`❌ Error fetching user from key ${key}:`, error)
        }
      }
    } catch (error) {
      console.log(`❌ Error searching individual user keys:`, error)
    }

    console.log(`📊 Total unique users indexed: ${allUsers.size}`)

    // Find member and MM using multiple lookup methods
    let memberData = null
    let mmData = null
    let memberEmail = null
    let mmEmail = null

    // Try to find member by ID, email, or partial match
    console.log(`🔍 Searching for member: ${memberId}`)

    // Direct ID lookup
    if (allUsers.has(memberId)) {
      memberData = allUsers.get(memberId)
      memberEmail = memberData.email
      console.log(`✅ Found member by ID: ${memberData.fullName}`)
    } else {
      // Search by email or name pattern
      for (const [key, user] of allUsers.entries()) {
        if (
          user.role === "Member" &&
          (key === memberId ||
            user.email === memberId ||
            key.includes(memberId.replace(/[@.]/g, "_")) ||
            user.id === memberId)
        ) {
          memberData = user
          memberEmail = user.email
          console.log(`✅ Found member by pattern match: ${user.fullName} (${user.email})`)
          break
        }
      }
    }

    // Try to find MM by ID, email, or partial match
    console.log(`🔍 Searching for MM: ${mmId}`)

    if (allUsers.has(mmId)) {
      mmData = allUsers.get(mmId)
      mmEmail = mmData.email
      console.log(`✅ Found MM by ID: ${mmData.fullName}`)
    } else {
      // Search by email or name pattern
      for (const [key, user] of allUsers.entries()) {
        if (
          user.role === "MM" &&
          (key === mmId || user.email === mmId || key.includes(mmId.replace(/[@.]/g, "_")) || user.id === mmId)
        ) {
          mmData = user
          mmEmail = user.email
          console.log(`✅ Found MM by pattern match: ${user.fullName} (${user.email})`)
          break
        }
      }
    }

    // Validation
    if (!memberData || !memberEmail) {
      console.log(`❌ MEMBER NOT FOUND: ${memberId}`)
      console.log(
        `Available members:`,
        Array.from(allUsers.values())
          .filter((u) => u.role === "Member")
          .map((u) => `${u.fullName} (${u.email}) -> ${u.id}`),
      )
      return NextResponse.json(
        {
          error: "Member not found",
          debug: {
            searchedFor: memberId,
            availableMembers: Array.from(allUsers.values())
              .filter((u) => u.role === "Member")
              .map((u) => ({ name: u.fullName, email: u.email, id: u.id })),
          },
        },
        { status: 404 },
      )
    }

    if (!mmData || !mmEmail) {
      console.log(`❌ MM NOT FOUND: ${mmId}`)
      console.log(
        `Available MMs:`,
        Array.from(allUsers.values())
          .filter((u) => u.role === "MM")
          .map((u) => `${u.fullName} (${u.email}) -> ${u.id}`),
      )
      return NextResponse.json(
        {
          error: "Middle Manager not found",
          debug: {
            searchedFor: mmId,
            availableMMs: Array.from(allUsers.values())
              .filter((u) => u.role === "MM")
              .map((u) => ({ name: u.fullName, email: u.email, id: u.id })),
          },
        },
        { status: 404 },
      )
    }

    console.log(`✅ ASSIGNMENT READY:`)
    console.log(`   Member: ${memberData.fullName} (${memberEmail})`)
    console.log(`   MM: ${mmData.fullName} (${mmEmail})`)

    // Remove member from previous MM if assigned
    if (memberData.assignedToMM || memberData.assignedMM || memberData.assignedMMEmail) {
      console.log(`🔄 Removing member from previous MM`)

      // Find and update previous MM
      for (const [key, user] of allUsers.entries()) {
        if (
          user.role === "MM" &&
          (user.id === memberData.assignedToMM ||
            user.email === memberData.assignedMM ||
            user.fullName === memberData.assignedMM ||
            user.email === memberData.assignedMMEmail)
        ) {
          const currentCount = Number.parseInt(user.memberCount || "0")
          const updatedPreviousMM = {
            ...user,
            memberCount: Math.max(0, currentCount - 1),
          }

          // Save updated previous MM to both storage methods
          try {
            await redis.hset("internal_users", {
              [user.email]: JSON.stringify(updatedPreviousMM),
            })

            if (user.id && user.id.startsWith("internal:users:")) {
              await redis.hset(user.id, updatedPreviousMM)
            }

            console.log(`✅ Updated previous MM ${user.fullName} member count to: ${updatedPreviousMM.memberCount}`)
          } catch (error) {
            console.log(`❌ Error updating previous MM:`, error)
          }
          break
        }
      }
    }

    // Update member with new MM assignment
    const updatedMember = {
      ...memberData,
      assignedToMM: mmData.id, // Store MM ID for system use
      assignedMM: mmData.fullName, // Store MM NAME for display consistency
      assignedMMEmail: mmEmail, // Store MM email for reference
      assignedAt: new Date().toISOString(),
    }

    // Update MM with incremented member count
    const currentMemberCount = Number.parseInt(mmData.memberCount || "0")
    const updatedMM = {
      ...mmData,
      memberCount: currentMemberCount + 1,
    }

    // Save both updates to Redis using both storage methods
    try {
      // Update in main hash
      await redis.hset("internal_users", {
        [memberEmail]: JSON.stringify(updatedMember),
        [mmEmail]: JSON.stringify(updatedMM),
      })

      // Update in individual keys if they exist
      if (memberData.id && memberData.id.startsWith("internal:users:")) {
        await redis.hset(memberData.id, updatedMember)
      }

      if (mmData.id && mmData.id.startsWith("internal:users:")) {
        await redis.hset(mmData.id, updatedMM)
      }

      console.log(`✅ ASSIGNMENT SUCCESSFUL:`)
      console.log(`   ${memberData.fullName} -> ${mmData.fullName}`)
      console.log(`   MM member count: ${updatedMM.memberCount}`)
    } catch (error) {
      console.log(`❌ Error saving updates to Redis:`, error)
      return NextResponse.json({ error: "Failed to save assignment" }, { status: 500 })
    }

    // Trigger assignment sync
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/internal/sync/assignments`, {
        method: "POST",
      })
      console.log(`✅ Triggered assignment sync`)
    } catch (error) {
      console.log(`❌ Sync trigger failed:`, error)
    }

    return NextResponse.json({
      success: true,
      message: `Successfully assigned ${memberData.fullName} to ${mmData.fullName}`,
      assignment: {
        member: {
          name: memberData.fullName,
          email: memberEmail,
          id: memberData.id,
        },
        mm: {
          name: mmData.fullName,
          email: mmEmail,
          id: mmData.id,
          newMemberCount: updatedMM.memberCount,
        },
      },
    })
  } catch (error) {
    console.error("❌ ASSIGNMENT ERROR:", error)
    return NextResponse.json(
      {
        error: "Failed to assign member",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
