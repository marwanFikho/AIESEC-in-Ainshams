import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

async function restoreRedisDatabase() {
  console.log("🔄 Starting Redis database restoration...")

  try {
    // Clear existing data first
    console.log("🧹 Clearing existing Redis data...")
    const allKeys = await redis.keys("*")
    if (allKeys.length > 0) {
      await redis.del(...allKeys)
      console.log(`✅ Cleared ${allKeys.length} existing keys`)
    }

    // Restore basic stats
    console.log("📊 Restoring AIESEC stats...")
    await redis.hset("aiesec:stats", {
      members: 100,
      projects: 10000,
      countries: 50,
      yearsOfImpact: 10,
    })

    // Restore user data structure
    console.log("👥 Setting up user data structure...")

    // Create sample users for testing
    const sampleUsers = [
      {
        id: "user_jana",
        name: "Jana",
        email: "jana@aiesec.org",
        role: "member",
        function: "IGV",
        mm: "mm_sarah",
      },
      {
        id: "user_sarah",
        name: "Sarah",
        email: "sarah@aiesec.org",
        role: "mm",
        function: "IGV",
        vp: "vp_ahmed",
      },
      {
        id: "user_ahmed",
        name: "Ahmed",
        email: "ahmed@aiesec.org",
        role: "vp",
        function: "IGV",
      },
    ]

    for (const user of sampleUsers) {
      await redis.hset(`internal:user:${user.id}`, user)
      console.log(`✅ Created user: ${user.name} (${user.role})`)
    }

    // Restore sample submissions for Jana
    console.log("📝 Restoring sample submissions...")
    const sampleSubmissions = [
      {
        date: "2025-01-09",
        marketResearch: 4,
        visits: 2,
        phoneCalls: 8,
        slots: 0,
        comments: "Great progress on market research today",
        userId: "user_jana",
        userName: "Jana",
      },
      {
        date: "2025-01-08",
        marketResearch: 2,
        visits: 1,
        phoneCalls: 5,
        slots: 1,
        comments: "Good day overall",
        userId: "user_jana",
        userName: "Jana",
      },
    ]

    for (const submission of sampleSubmissions) {
      const submissionKey = `internal:submission:${submission.userId}:${submission.date}`
      await redis.hset(submissionKey, submission)
      console.log(`✅ Created submission for ${submission.userName} on ${submission.date}`)
    }

    // Set up assignments
    console.log("🔗 Setting up user assignments...")
    await redis.hset("internal:assignments:members", {
      user_jana: "user_sarah",
    })
    await redis.hset("internal:assignments:mms", {
      user_sarah: "user_ahmed",
    })

    // Restore projects data
    console.log("🚀 Restoring projects data...")
    const sampleProjects = [
      {
        id: "project_1",
        title: "Marine Conservation in Red Sea",
        description: "Join our marine conservation project in the beautiful Red Sea region of Egypt.",
        location: "Hurghada, Egypt",
        duration: "6 weeks",
        type: "Global Volunteer",
        image: "/images/marine-conservation.jpg",
      },
      {
        id: "project_2",
        title: "Tech Innovation Hub",
        description: "Work with cutting-edge technology companies in Cairo's growing tech scene.",
        location: "Cairo, Egypt",
        duration: "8 weeks",
        type: "Global Talent",
        image: "/images/tech-innovation.jpg",
      },
    ]

    for (const project of sampleProjects) {
      await redis.hset(`project:${project.id}`, project)
      console.log(`✅ Created project: ${project.title}`)
    }

    // Add projects to the main projects list
    const projectIds = sampleProjects.map((p) => p.id)
    await redis.sadd("projects:list", ...projectIds)

    console.log("🎉 Redis database restoration completed successfully!")
    console.log("📋 Summary:")
    console.log("  - Stats: ✅ Restored")
    console.log("  - Users: ✅ 3 sample users created")
    console.log("  - Submissions: ✅ 2 sample submissions for Jana")
    console.log("  - Assignments: ✅ User hierarchy established")
    console.log("  - Projects: ✅ 2 sample projects created")

    // Verify the restoration
    console.log("\n🔍 Verifying restoration...")
    const stats = await redis.hgetall("aiesec:stats")
    console.log("Stats:", stats)

    const janaData = await redis.hgetall("internal:user:user_jana")
    console.log("Jana user data:", janaData)

    const janaSubmission = await redis.hgetall("internal:submission:user_jana:2025-01-09")
    console.log("Jana latest submission:", janaSubmission)
  } catch (error) {
    console.error("❌ Error restoring Redis database:", error)
    throw error
  }
}

// Run the restoration
restoreRedisDatabase()
  .then(() => {
    console.log("✅ Database restoration completed successfully!")
  })
  .catch((error) => {
    console.error("❌ Database restoration failed:", error)
    process.exit(1)
  })
