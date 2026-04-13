import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { fromUserId, toUserId, message, type = "direct" } = await request.json()

    if (!fromUserId || !toUserId || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const messageData = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      fromUserId,
      toUserId,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false,
    }

    // Create conversation keys for both users
    const conversationKey1 = `messages:${fromUserId}:${toUserId}`
    const conversationKey2 = `messages:${toUserId}:${fromUserId}`

    // Store message in both conversation threads
    await redis.lpush(conversationKey1, JSON.stringify(messageData))
    await redis.lpush(conversationKey2, JSON.stringify(messageData))

    // Update conversation metadata
    const conversationMeta1 = `conversation:${fromUserId}:${toUserId}`
    const conversationMeta2 = `conversation:${toUserId}:${fromUserId}`

    await redis.hset(conversationMeta1, {
      lastMessage: message,
      lastMessageTime: messageData.timestamp,
      unreadCount: 0, // Sender has no unread
    })

    await redis.hset(conversationMeta2, {
      lastMessage: message,
      lastMessageTime: messageData.timestamp,
      unreadCount: await redis.hincrby(conversationMeta2, "unreadCount", 1),
    })

    console.log(`Message sent from ${fromUserId} to ${toUserId}`)

    return NextResponse.json({
      success: true,
      messageId: messageData.id,
      timestamp: messageData.timestamp,
    })
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
