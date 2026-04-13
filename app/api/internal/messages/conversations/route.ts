import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const withUserId = searchParams.get("withUserId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // If withUserId is provided, get messages for that specific conversation
    if (withUserId) {
      const conversationKey = `messages:${userId}:${withUserId}`
      const messages = await redis.lrange(conversationKey, 0, -1)

      const parsedMessages = messages
        .map((msg) => {
          try {
            return typeof msg === "string" ? JSON.parse(msg) : msg
          } catch {
            return null
          }
        })
        .filter(Boolean)
        .reverse() // Reverse to show oldest first

      // Mark messages as read
      const conversationMeta = `conversation:${userId}:${withUserId}`
      await redis.hset(conversationMeta, { unreadCount: 0 })

      return NextResponse.json({ messages: parsedMessages })
    }

    // Get all conversations for the user
    const allUsers = await redis.hgetall("internal_users")
    if (!allUsers) {
      return NextResponse.json({ conversations: [] })
    }

    const conversations = []

    // Find all conversation keys for this user
    const allKeys = await redis.keys(`conversation:${userId}:*`)

    for (const key of allKeys) {
      const otherUserId = key.replace(`conversation:${userId}:`, "")

      // Get conversation metadata
      const conversationMeta = await redis.hgetall(key)

      if (conversationMeta && conversationMeta.lastMessage) {
        // Find the other user's details
        let otherUserData = null
        for (const [email, userData] of Object.entries(allUsers)) {
          const user = typeof userData === "string" ? JSON.parse(userData) : userData
          const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`

          if (userKey === otherUserId) {
            otherUserData = user
            break
          }
        }

        if (otherUserData) {
          conversations.push({
            userId: otherUserId,
            userName: otherUserData.fullName,
            userRole: otherUserData.role,
            latestMessage: conversationMeta.lastMessage,
            timestamp: conversationMeta.lastMessageTime,
            unreadCount: Number.parseInt(conversationMeta.unreadCount) || 0,
          })
        }
      }
    }

    // Sort by latest message time
    conversations.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    return NextResponse.json({ conversations })
  } catch (error) {
    console.error("Error fetching conversations:", error)
    return NextResponse.json({ error: "Failed to fetch conversations" }, { status: 500 })
  }
}
