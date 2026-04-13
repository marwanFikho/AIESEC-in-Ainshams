"use client"

import { useState, useEffect } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ChevronDown,
  Users,
  Globe,
  Award,
  Target,
  ArrowRight,
  MapPin,
  Briefcase,
  LogIn,
  Crown,
  Calendar,
  TrendingUp,
  Star,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { GlobalPartnershipMap } from "@/components/global-partnership-map"

interface Stats {
  members: number
  projects: number
  countries: number
  yearsOfImpact: number
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    members: 100,
    projects: 10000,
    countries: 50,
    yearsOfImpact: 10,
  })

  const { scrollY } = useScroll()
  const y1 = useTransform(scrollY, [0, 300], [0, -50])
  const y2 = useTransform(scrollY, [0, 300], [0, -100])
  const opacity = useTransform(scrollY, [0, 200], [1, 0])

  useEffect(() => {
    // Fetch real-time stats from Redis
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/stats")
        if (response.ok) {
          const data = await response.json()
          // Ensure we have valid numbers with updated defaults
          setStats({
            members: Number(data.members) || 100,
            projects: Number(data.projects) || 10000,
            countries: Number(data.countries) || 50,
            yearsOfImpact: Number(data.yearsOfImpact) || 10,
          })
        } else {
          console.warn("Stats API returned non-OK status, using updated defaults")
        }
      } catch (error) {
        console.warn("Failed to fetch stats, using updated defaults:", error)
        // Keep updated default stats if fetch fails
      }
    }

    fetchStats()
    // Update stats every 30 seconds
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const statsData = [
    { number: `${stats.yearsOfImpact}+`, label: "Years of Impact", icon: Calendar },
    { number: `${stats.members}+`, label: "Active Members", icon: Users },
    { number: `${stats.countries}+`, label: "Partner Countries", icon: Globe },
    { number: `${Math.floor(stats.projects / 1000)}K+`, label: "Life-Changing Exchanges", icon: Target },
    { number: "1.2K+", label: "Alumni Network", icon: Star },
    { number: "#1", label: "Global Ranking", icon: Crown },
  ]

  const opportunities = [
    {
      title: "Global Volunteer",
      description: "Make a positive impact through volunteer work abroad while developing leadership skills",
      icon: Users,
      color: "from-green-500 to-emerald-600",
      image: "/images/volunteer-project.jpg",
    },
    {
      title: "Global Talent",
      description: "Gain professional experience in international companies across the globe",
      icon: Briefcase,
      color: "from-blue-500 to-cyan-600",
      image: "/images/internship-office.jpg",
    },
    {
      title: "Global Teacher",
      description: "Teach and inspire students around the world while experiencing different cultures",
      icon: Award,
      color: "from-purple-500 to-violet-600",
      image: "/images/teaching-program.jpg",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Navigation />

      {/* Internal Tool Access Button - Fixed Position */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2, duration: 0.6 }}
        className="fixed bottom-6 right-6 z-40"
      >
        <Link href="/internal">
          <Button
            size="lg"
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-full shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 group"
          >
            <LogIn className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
            Internal Tool
          </Button>
        </Link>
      </motion.div>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden pt-16">
        {/* Animated Background Elements */}
        <motion.div
          style={{ y: y1 }}
          className="absolute top-20 left-10 w-32 h-32 bg-blue-200/30 rounded-full blur-xl"
        />
        <motion.div
          style={{ y: y2 }}
          className="absolute top-40 right-20 w-48 h-48 bg-indigo-200/30 rounded-full blur-xl"
        />
        <motion.div
          style={{ y: y1 }}
          className="absolute bottom-20 left-1/4 w-24 h-24 bg-cyan-200/30 rounded-full blur-xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <Badge className="bg-gradient-to-r from-amber-100 to-orange-100 text-orange-700 px-6 py-3 rounded-full text-lg font-semibold mb-4">
                Number One Globally This Term
              </Badge>

              <motion.h1
                className="text-5xl lg:text-7xl font-bold leading-tight"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
              >
                <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 bg-clip-text text-transparent">
                  AIESEC
                </span>
                <br />
                <span className="text-gray-800">in Ain Shams</span>
              </motion.h1>

              <motion.h2
                className="text-2xl lg:text-3xl font-semibold text-gray-700"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
              >
                Number One AIESEC Entity Globally in 2025
              </motion.h2>

              <motion.p
                className="text-lg text-gray-600 leading-relaxed max-w-lg"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
              >
                Located in Cairo, Egypt's capital, we are one of the most rapidly growing entities in the AIESEC
                network. Since 2015, we have achieved extraordinary 9000% growth recognized by AIESEC International and
                now lead globally with over 10,000 life-changing exchanges worldwide.
              </motion.p>

              <motion.div
                className="flex flex-wrap gap-4 text-sm text-gray-600"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span>Cairo, Egypt</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span>9000% Growth Recognition</span>
                </div>
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-orange-600" />
                  <span>Global Number One Ranking</span>
                </div>
              </motion.div>
            </div>

            <motion.div
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
            >
              <Link href="/about">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group"
                >
                  Discover Our Story
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/projects">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-4 rounded-full transition-all duration-300 bg-transparent"
                >
                  Explore Opportunities
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 lg:grid-cols-3 gap-4 pt-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
            >
              {statsData.slice(0, 6).map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="text-center group"
                  whileHover={{ scale: 1.05 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + index * 0.1 }}
                >
                  <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 shadow-lg group-hover:shadow-xl transition-all duration-300">
                    <stat.icon className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-800">{stat.number}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Content - Image */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Image%202025-07-06%20at%2021.10.22_7414ce80.jpg-MDPOOCAvqE4f7dY8gr7SRoatt6ALXL.jpeg"
                alt="AIESEC Nexus Team - 11th Generation"
                width={800}
                height={600}
                className="w-full h-auto object-cover"
                priority
              />

              {/* Floating Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                className="absolute top-6 left-6"
              >
                <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 text-lg font-semibold shadow-lg">
                  Global Number One Ranking
                </Badge>
              </motion.div>

              {/* Team Image Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-transparent" />

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY }}
                className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-lg"
              />
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Number.POSITIVE_INFINITY }}
                className="absolute -bottom-6 -left-6 w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-lg"
              />
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div style={{ opacity }} className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            className="flex flex-col items-center text-blue-600 cursor-pointer"
          >
            <span className="text-sm font-medium mb-2">Scroll Down</span>
            <ChevronDown className="h-6 w-6" />
          </motion.div>
        </motion.div>
      </section>

      {/* Opportunities Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-4">GLOBAL OPPORTUNITIES</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              Over 10,000 Life-Changing
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Exchanges Worldwide
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Join the number one global AIESEC entity and discover transformative opportunities that have changed the
              lives of thousands of young leaders from Cairo to every corner of the world.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {opportunities.map((opportunity, index) => (
              <motion.div
                key={opportunity.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 group-hover:border-blue-200">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={opportunity.image || "/placeholder.svg"}
                      alt={opportunity.title}
                      width={400}
                      height={300}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div
                      className={`absolute top-4 right-4 w-12 h-12 rounded-full bg-gradient-to-r ${opportunity.color} flex items-center justify-center`}
                    >
                      <opportunity.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="p-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">{opportunity.title}</h3>
                    <p className="text-gray-600 mb-6">{opportunity.description}</p>
                    <Link href="/projects">
                      <Button
                        variant="outline"
                        className="group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 bg-transparent"
                      >
                        Learn More
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link href="/projects">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-full"
              >
                View All Opportunities
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Global Partnership Map Section */}
      <GlobalPartnershipMap />

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-white">
              Ready to Join the
              <br />
              Number One Global AIESEC Entity?
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              From Cairo to the world - join our community of 100+ active members and 1.2K+ alumni who have experienced
              transformative leadership development through over 10,000 global exchanges. Be part of the organization
              that achieved 9000% growth and continues to set new standards in youth leadership.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-full">
                  Start Your Journey
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/egypt">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-full bg-transparent"
                >
                  Discover Egypt
                  <MapPin className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
