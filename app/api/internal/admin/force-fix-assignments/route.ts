import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST() {
  try {
    console.log("🚨 EMERGENCY FIX - FORCE ASSIGNING ALL MMs TO VPs")

    // Get ALL users from ALL possible locations
    const allKeys = await redis.keys("*")
    const users = new Map()

    // Method 1: Main hash
    try {
      const mainUsers = await redis.hgetall("internal_users")
      if (mainUsers) {
        for (const [email, userData] of Object.entries(mainUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData
            if (user && user.fullName) {
              users.set(email, { ...user, email, source: "main_hash" })
            }
          } catch (e) {
            console.error(`Error parsing main hash user ${email}:`, e)
          }
        }
      }
    } catch (e) {
      console.log("No main hash found")
    }

    // Method 2: Individual keys
    const directUserKeys = allKeys.filter((key) => key.startsWith("internal:users:"))
    for (const userKey of directUserKeys) {
      try {
        const userData = await redis.hgetall(userKey)
        if (userData && userData.fullName && userData.email) {
          const email = userData.email
          if (!users.has(email)) {
            users.set(email, { ...userData, email, source: "individual_key", keyPath: userKey })
          }
        }
      } catch (e) {
        console.error(`Error processing ${userKey}:`, e)
      }
    }

    const allUsers = Array.from(users.values())
    console.log(`📊 Found ${allUsers.length} total users`)

    // Separate by role
    const vps = allUsers.filter((user) => user.role === "EB")
    const mms = allUsers.filter((user) => user.role === "MM")

    console.log(`📋 VPs: ${vps.length}, MMs: ${mms.length}`)

    // Log all VPs
    console.log("🎯 Available VPs:")
    vps.forEach((vp) => {
      console.log(`  - ${vp.fullName} (${vp.function}) - Email: ${vp.email}`)
    })

    // Log all MMs
    console.log("🎯 MMs to assign:")
    mms.forEach((mm) => {
      console.log(`  - ${mm.fullName} (${mm.function}) - Email: ${mm.email}`)
    })

    const assignments = []
    const updates = {}

    // FORCE ASSIGN EVERY MM TO MATCHING VP
    for (const mm of mms) {
      if (!mm.function) {
        console.log(`⚠️ MM ${mm.fullName} has no function - skipping`)
        continue
      }

      // Find matching VP by function
      const matchingVP = vps.find((vp) => vp.function === mm.function)

      if (matchingVP) {
        // Create assignment
        const assignment = {
          assignedToVP: `internal:users:${matchingVP.email.replace("@", "_").replace(".", "_")}`,
          assignedVP: matchingVP.fullName,
          isAssignedToVP: true,
        }

        // Update MM data
        const updatedMM = { ...mm, ...assignment }

        // Save to main hash
        updates[mm.email] = JSON.stringify(updatedMM)

        // Also update individual key if it exists
        if (mm.keyPath) {
          try {
            await redis.hset(mm.keyPath, assignment)
            console.log(`✅ Updated individual key: ${mm.keyPath}`)
          } catch (e) {
            console.error(`Error updating individual key ${mm.keyPath}:`, e)
          }
        }

        assignments.push({
          mm: mm.fullName,
          mmFunction: mm.function,
          vp: matchingVP.fullName,
          vpFunction: matchingVP.function,
          success: true,
        })

        console.log(
          `✅ FORCE ASSIGNED: ${mm.fullName} (${mm.function}) → ${matchingVP.fullName} (${matchingVP.function})`,
        )
      } else {
        assignments.push({
          mm: mm.fullName,
          mmFunction: mm.function,
          reason: `No VP found with function: ${mm.function}`,
          success: false,
        })

        console.log(`❌ NO VP FOUND for ${mm.fullName} with function: ${mm.function}`)
      }
    }

    // Apply all main hash updates
    if (Object.keys(updates).length > 0) {
      await redis.hset("internal_users", updates)
      console.log(`💾 Applied ${Object.keys(updates).length} updates to main hash`)
    }

    // Update VP MM counts
    const vpUpdates = {}
    for (const vp of vps) {
      const assignedMMs = assignments.filter((a) => a.success && a.vp === vp.fullName)
      const updatedVP = { ...vp, mmCount: assignedMMs.length }
      vpUpdates[vp.email] = JSON.stringify(updatedVP)

      console.log(`📊 VP ${vp.fullName} (${vp.function}) now has ${assignedMMs.length} MMs`)
    }

    if (Object.keys(vpUpdates).length > 0) {
      await redis.hset("internal_users", vpUpdates)
      console.log(`💾 Updated VP counts`)
    }

    const successful = assignments.filter((a) => a.success).length
    const failed = assignments.filter((a) => !a.success).length

    return NextResponse.json({
      success: true,
      message: `EMERGENCY FIX COMPLETE! ${successful} MMs assigned, ${failed} failed`,
      assignments,
      summary: {
        totalUsers: allUsers.length,
        vps: vps.length,
        mms: mms.length,
        successful,
        failed,
      },
    })
  } catch (error) {
    console.error("❌ EMERGENCY FIX ERROR:", error)
    return NextResponse.json(
      {
        error: "Emergency fix failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
