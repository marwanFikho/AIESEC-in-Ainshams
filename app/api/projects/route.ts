import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

// Mock data for AIESEC Global Opportunities (similar to their search tool)
const mockProjects = [
  {
    id: "1",
    title: "Sustainable Development in Rural Communities",
    description:
      "Work with local NGOs to implement sustainable development projects in rural Egyptian communities. Focus on education, healthcare, and environmental conservation.",
    location: "Cairo",
    country: "Egypt",
    duration: "6-8 weeks",
    startDate: "2024-07-01",
    endDate: "2024-08-15",
    type: "volunteer",
    skills: ["Project Management", "Community Development", "Arabic", "Leadership"],
    requirements: ["English fluency", "Passion for sustainability", "Cultural sensitivity"],
    image: "/images/volunteer-project.jpg",
    rating: 4.8,
    participants: 45,
    isPopular: true,
    deadline: "2024-05-15",
  },
  {
    id: "2",
    title: "Digital Marketing Internship",
    description:
      "Gain hands-on experience in digital marketing with a leading Egyptian startup. Work on social media campaigns, content creation, and market analysis.",
    location: "Alexandria",
    country: "Egypt",
    duration: "8-12 weeks",
    startDate: "2024-06-15",
    endDate: "2024-09-01",
    type: "internship",
    skills: ["Digital Marketing", "Social Media", "Analytics", "Content Creation"],
    requirements: ["Marketing background", "Creative thinking", "English proficiency"],
    image: "/images/internship-office.jpg",
    rating: 4.6,
    participants: 32,
    isPopular: false,
    deadline: "2024-04-30",
  },
  {
    id: "3",
    title: "English Teaching Program",
    description:
      "Teach English to underprivileged children in Egyptian schools and community centers. Make a lasting impact on young minds while experiencing Egyptian culture.",
    location: "Luxor",
    country: "Egypt",
    duration: "4-6 weeks",
    startDate: "2024-08-01",
    endDate: "2024-09-15",
    type: "teaching",
    skills: ["Teaching", "English", "Patience", "Cultural Awareness"],
    requirements: ["Native English speaker", "Teaching experience preferred", "Love for children"],
    image: "/images/teaching-program.jpg",
    rating: 4.9,
    participants: 28,
    isPopular: true,
    deadline: "2024-06-01",
  },
  {
    id: "4",
    title: "Tech Innovation Hub Internship",
    description:
      "Join a cutting-edge tech company in Cairo working on AI and machine learning solutions for the MENA region.",
    location: "New Cairo",
    country: "Egypt",
    duration: "10-12 weeks",
    startDate: "2024-07-15",
    endDate: "2024-10-01",
    type: "internship",
    skills: ["Programming", "AI/ML", "Python", "Data Analysis"],
    requirements: ["Computer Science background", "Programming skills", "Innovation mindset"],
    image: "/images/tech-innovation.jpg",
    rating: 4.7,
    participants: 18,
    isPopular: false,
    deadline: "2024-05-01",
  },
  {
    id: "5",
    title: "Environmental Conservation Project",
    description:
      "Protect the Red Sea coral reefs and marine life through research and conservation efforts in Hurghada.",
    location: "Hurghada",
    country: "Egypt",
    duration: "6-8 weeks",
    startDate: "2024-09-01",
    endDate: "2024-10-15",
    type: "volunteer",
    skills: ["Marine Biology", "Diving", "Research", "Environmental Science"],
    requirements: ["Swimming ability", "Environmental passion", "Research interest"],
    image: "/images/marine-conservation.jpg",
    rating: 4.8,
    participants: 22,
    isPopular: true,
    deadline: "2024-07-15",
  },
  {
    id: "6",
    title: "Healthcare Support Initiative",
    description:
      "Support healthcare workers in Egyptian hospitals and clinics while learning about the healthcare system in developing countries.",
    location: "Aswan",
    country: "Egypt",
    duration: "8-10 weeks",
    startDate: "2024-06-01",
    endDate: "2024-08-15",
    type: "volunteer",
    skills: ["Healthcare", "Empathy", "Medical Knowledge", "Arabic"],
    requirements: ["Medical/nursing background", "Compassion", "Cultural sensitivity"],
    image: "/images/healthcare-support.jpg",
    rating: 4.5,
    participants: 35,
    isPopular: false,
    deadline: "2024-04-15",
  },
]

export async function GET() {
  try {
    // Try to get projects from Redis cache first
    const cachedProjects = await redis.get("aiesec:projects")

    if (cachedProjects) {
      return NextResponse.json(cachedProjects)
    }

    // If no cache, use mock data and cache it
    await redis.set("aiesec:projects", mockProjects, { ex: 3600 }) // Cache for 1 hour

    return NextResponse.json(mockProjects)
  } catch (error) {
    console.error("Error fetching projects:", error)
    // Return mock data as fallback
    return NextResponse.json(mockProjects)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { project } = body

    // Add new project to Redis
    const existingProjects = (await redis.get("aiesec:projects")) || mockProjects
    const updatedProjects = [...existingProjects, { ...project, id: Date.now().toString() }]

    await redis.set("aiesec:projects", updatedProjects, { ex: 3600 })

    return NextResponse.json({ success: true, project })
  } catch (error) {
    console.error("Error adding project:", error)
    return NextResponse.json({ error: "Failed to add project" }, { status: 500 })
  }
}
