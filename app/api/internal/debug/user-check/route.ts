import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"
import bcrypt from "bcryptjs"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email") || "mahmoudmohamady@aiesec.net"

    console.log(`🔍 Debugging user: ${email}`)

    const results = {
      email,
      timestamp: new Date().toISOString(),
      methods: {},
    }

    // Method 1: Check main hash
    const userData = await redis.hget("internal_users", email)
    results.methods.mainHash = {
      found: !!userData,
      data: userData ? (typeof userData === "string" ? JSON.parse(userData) : userData) : null,
    }

    // Method 2: Check individual user key
    const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`
    const individualUser = await redis.hgetall(userKey)
    results.methods.individualKey = {
      key: userKey,
      found: !!(individualUser && Object.keys(individualUser).length > 0),
      data: individualUser,
    }

    // Method 3: Check all keys containing email
    const allKeys = await redis.keys("*")
    const matchingKeys = allKeys.filter(
      (key) => key.includes(email.replace("@", "_").replace(".", "_")) || key.includes(email),
    )
    results.methods.keySearch = {
      allKeysCount: allKeys.length,
      matchingKeys,
      matchingData: {},
    }

    // Get data from matching keys
    for (const key of matchingKeys) {
      try {
        const keyData = await redis.hgetall(key)
        if (keyData && Object.keys(keyData).length > 0) {
          results.methods.keySearch.matchingData[key] = keyData
        }
      } catch (error) {
        results.methods.keySearch.matchingData[key] = { error: error.message }
      }
    }

    // Method 4: Search all users
    const allUsers = await redis.hgetall("internal_users")
    results.methods.allUsersSearch = {
      totalUsers: allUsers ? Object.keys(allUsers).length : 0,
      userFound: false,
      userData: null,
    }

    if (allUsers) {
      for (const [userEmail, userData] of Object.entries(allUsers)) {
        if (userEmail === email) {
          results.methods.allUsersSearch.userFound = true
          results.methods.allUsersSearch.userData = typeof userData === "string" ? JSON.parse(userData) : userData
          break
        }
      }
    }

    return NextResponse.json(results, { status: 200 })
  } catch (error) {
    console.error("❌ Debug error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { email, newPassword } = await request.json()

    if (!email || !newPassword) {
      return NextResponse.json({ error: "Email and newPassword required" }, { status: 400 })
    }

    console.log(`🔧 Resetting password for: ${email}`)

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // Try to find and update user
    let updated = false

    // Method 1: Update in main hash
    const userData = await redis.hget("internal_users", email)
    if (userData) {
      const user = typeof userData === "string" ? JSON.parse(userData) : userData
      user.password = hashedPassword
      user.status = "active"
      user.approved = true
      await redis.hset("internal_users", { [email]: JSON.stringify(user) })
      updated = true
      console.log(`✅ Updated password in main hash for: ${email}`)
    }

    // Method 2: Update individual key
    const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`
    const individualUser = await redis.hgetall(userKey)
    if (individualUser && Object.keys(individualUser).length > 0) {
      await redis.hset(userKey, {
        password: hashedPassword,
        status: "active",
        approved: "true",
      })
      updated = true
      console.log(`✅ Updated password in individual key for: ${email}`)
    }

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: `Password reset successfully for ${email}`,
      hashedPassword: hashedPassword.substring(0, 20) + "...",
    })
  } catch (error) {
    console.error("❌ Password reset error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
