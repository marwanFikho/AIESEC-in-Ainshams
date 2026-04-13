import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST() {
  try {
    console.log("🔄 COMPREHENSIVE ASSIGNMENT SYNC")

    // Get ALL users from ALL locations
    const allKeys = await redis.keys("*")
    const users = new Map()

    // Collect from main hash
    try {
      const mainUsers = await redis.hgetall("internal_users")
      if (mainUsers) {
        for (const [email, userData] of Object.entries(mainUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData
            if (user && user.fullName) {
              users.set(email, { ...user, email })
            }
          } catch (e) {
            console.error(`Error parsing ${email}:`, e)
          }
        }
      }
    } catch (e) {
      console.log("No main hash")
    }

    // Collect from individual keys
    const directUserKeys = allKeys.filter((key) => key.startsWith("internal:users:"))
    for (const userKey of directUserKeys) {
      try {
        const userData = await redis.hgetall(userKey)
        if (userData && userData.email && userData.fullName) {
          const email = userData.email
          if (!users.has(email)) {
            users.set(email, { ...userData, email })
          }
        }
      } catch (e) {
        console.error(`Error processing ${userKey}:`, e)
      }
    }

    const allUsers = Array.from(users.values())
    const vps = allUsers.filter((user) => user.role === "EB")
    const mms = allUsers.filter((user) => user.role === "MM")
    const members = allUsers.filter((user) => user.role === "Member")

    console.log(`📊 Users: ${allUsers.length}, VPs: ${vps.length}, MMs: ${mms.length}, Members: ${members.length}`)

    const updates = {}
    const syncResults = []

    // FORCE ASSIGN ALL MMs
    for (const mm of mms) {
      if (mm.function) {
        const matchingVP = vps.find((vp) => vp.function === mm.function)
        if (matchingVP) {
          const vpId = `internal:users:${matchingVP.email.replace("@", "_").replace(".", "_")}`

          // Update MM
          const updatedMM = {
            ...mm,
            assignedToVP: vpId,
            assignedVP: matchingVP.fullName,
            isAssignedToVP: true,
          }

          updates[mm.email] = JSON.stringify(updatedMM)

          syncResults.push({
            type: "MM_ASSIGNED",
            mm: mm.fullName,
            vp: matchingVP.fullName,
            function: mm.function,
            success: true,
          })

          console.log(`✅ ${mm.fullName} (${mm.function}) → ${matchingVP.fullName}`)
        }
      }
    }

    // Update MM counts for VPs
    for (const vp of vps) {
      const assignedMMs = mms.filter((mm) => {
        const vpId = `internal:users:${vp.email.replace("@", "_").replace(".", "_")}`
        return mm.assignedToVP === vpId || (updates[mm.email] && JSON.parse(updates[mm.email]).assignedToVP === vpId)
      })

      const updatedVP = { ...vp, mmCount: assignedMMs.length }
      updates[vp.email] = JSON.stringify(updatedVP)

      console.log(`📊 VP ${vp.fullName} (${vp.function}) has ${assignedMMs.length} MMs`)
    }

    // Update member counts for MMs
    for (const mm of mms) {
      const mmId = `internal:users:${mm.email.replace("@", "_").replace(".", "_")}`
      const assignedMembers = members.filter((member) => member.assignedToMM === mmId || member.assignedMM === mm.email)

      if (updates[mm.email]) {
        const mmData = JSON.parse(updates[mm.email])
        mmData.memberCount = assignedMembers.length
        updates[mm.email] = JSON.stringify(mmData)
      } else {
        const updatedMM = { ...mm, memberCount: assignedMembers.length }
        updates[mm.email] = JSON.stringify(updatedMM)
      }

      console.log(`📊 MM ${mm.fullName} has ${assignedMembers.length} members`)
    }

    // Apply all updates
    if (Object.keys(updates).length > 0) {
      await redis.hset("internal_users", updates)
      console.log(`💾 Applied ${Object.keys(updates).length} updates`)
    }

    const successful = syncResults.filter((r) => r.success).length

    return NextResponse.json({
      success: true,
      message: `Sync complete! ${successful} assignments made`,
      syncResults,
      updatesApplied: Object.keys(updates).length,
    })
  } catch (error) {
    console.error("❌ Sync error:", error)
    return NextResponse.json(
      {
        error: "Sync failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
