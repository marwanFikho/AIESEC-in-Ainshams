"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Navigation } from "@/components/navigation"
import {
  Users,
  Globe,
  Award,
  Target,
  Heart,
  Lightbulb,
  ArrowRight,
  Star,
  Map,
  Calendar,
  TrendingUp,
  Crown,
  MapPin,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: "Activating Leadership",
      description:
        "We believe every young person has leadership potential waiting to be unlocked through meaningful experiences.",
      color: "from-red-500 to-pink-500",
    },
    {
      icon: Globe,
      title: "Embracing Diversity",
      description: "We celebrate cultural differences and create inclusive environments where everyone can thrive.",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Lightbulb,
      title: "Striving for Excellence",
      description: "We continuously improve ourselves and our programs to deliver exceptional experiences.",
      color: "from-yellow-500 to-orange-500",
    },
    {
      icon: Heart,
      title: "Acting Sustainably",
      description: "We take responsibility for our impact on society and the environment in everything we do.",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: Target,
      title: "Living Integrity",
      description: "We are honest, transparent, and authentic in all our interactions and decisions.",
      color: "from-purple-500 to-violet-500",
    },
    {
      icon: Users,
      title: "Enjoying Participation",
      description: "We create fun, engaging experiences that bring out the best in everyone involved.",
      color: "from-indigo-500 to-blue-500",
    },
  ]

  const achievements = [
    { number: "10+", label: "Years of Impact", icon: Calendar },
    { number: "100+", label: "Active Members", icon: Users },
    { number: "10K+", label: "Life-Changing Exchanges", icon: Globe },
    { number: "1.2K+", label: "Alumni Network", icon: Star },
    { number: "#1", label: "Globally This Term", icon: Crown },
    { number: "#1", label: "Nationally in Egypt", icon: Award },
  ]

  const timeline = [
    {
      year: "2015",
      title: "Foundation & Extraordinary Growth",
      description:
        "AIESEC in ASU was established and recognized by AIESEC International for extraordinary 9000% growth in one peak, demonstrating our potential to contribute significantly to AIESEC's global mission.",
      highlight: true,
    },
    {
      year: "2016-2018",
      title: "Market Leadership Development",
      description:
        "Became one of the fastest-growing entities in the network, establishing strong exchange functions and partnerships worldwide.",
    },
    {
      year: "2019-2021",
      title: "National Excellence",
      description:
        "Achieved number one ranking nationally in Egypt and became a benchmark for other entities across the country.",
    },
    {
      year: "2022-2024",
      title: "Global Recognition & Expansion",
      description:
        "Expanded internationally and gained recognition as a top-performing entity globally, reaching over 10,000 life-changing exchanges.",
    },
    {
      year: "2025",
      title: "Global Leadership Achievement",
      description:
        "Ranked number one globally this term with 100+ active members, 1.2K+ alumni network, and continuing to grow while aiming for even greater impact.",
      highlight: true,
    },
  ]

  // Placeholder for current EB - will be updated when you provide images
  const currentEB = [
    {
      name: "To be updated",
      role: "Local Committee President",
      function: "President",
      image: "/placeholder.svg?height=300&width=300",
      description: "Leading Nexus - 11th Generation",
    },
    // More EB members will be added when you provide their images
  ]

  // Placeholder for previous generations - will be updated when you provide data
  const previousGenerations = [
    {
      generation: "10th Generation",
      year: "2024-2025",
      name: "Previous Generation Name",
      members: [
        { name: "To be updated", role: "LCP" },
        // More members will be added when you provide data
      ],
    },
    // More generations will be added when you provide historical data
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            {/* AIESEC Logo with Fire Effects */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative flex justify-center mb-8"
            >
              {/* Fire Effect Background - Much Smaller */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48">
                <div className="w-full h-full bg-gradient-to-r from-orange-500/20 via-red-500/30 to-yellow-500/20 rounded-full blur-md animate-pulse"></div>
                <div className="absolute inset-3 bg-gradient-to-r from-red-600/30 via-orange-600/40 to-amber-500/30 rounded-full blur-sm animate-pulse delay-75"></div>
                <div className="absolute inset-6 bg-gradient-to-r from-amber-400/40 via-orange-500/50 to-red-500/40 rounded-full blur-xs animate-pulse delay-150"></div>
              </div>

              {/* Logo */}
              <div className="relative z-10">
                <Image
                  src="/images/aiesec-logo-official.png"
                  alt="AIESEC in Ain Shams University Official Logo"
                  width={160}
                  height={160}
                  className="rounded-full shadow-2xl border-4 border-amber-400/50"
                />
              </div>

              {/* Additional Fire Particles */}
              <div className="absolute top-4 left-4 w-3 h-3 bg-orange-500 rounded-full animate-bounce delay-300 opacity-70"></div>
              <div className="absolute top-2 right-6 w-2 h-2 bg-red-500 rounded-full animate-bounce delay-500 opacity-60"></div>
              <div className="absolute bottom-4 left-6 w-2 h-2 bg-amber-500 rounded-full animate-bounce delay-700 opacity-80"></div>
              <div className="absolute bottom-2 right-4 w-3 h-3 bg-yellow-500 rounded-full animate-bounce delay-900 opacity-70"></div>
              <div className="absolute top-8 left-12 w-2 h-2 bg-yellow-400 rounded-full animate-bounce delay-1100 opacity-60"></div>
              <div className="absolute bottom-8 right-12 w-2 h-2 bg-orange-400 rounded-full animate-bounce delay-1300 opacity-70"></div>
            </motion.div>
            <Badge className="bg-gradient-to-r from-amber-100 to-orange-100 text-orange-700 px-6 py-3 rounded-full mb-6 text-lg font-semibold">
              Number One Globally This Term
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-800 mb-6">
              Leading Youth Leadership
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Movement in Egypt
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed mb-8">
              AIESEC in Ain Shams University, located in Cairo - the capital of Egypt, is one of the most rapidly
              growing entities in the AIESEC network. Since our establishment in 2015, we have achieved extraordinary
              growth of 9000% in just one peak, recognized by AIESEC International for our significant contribution to
              the global mission through our exceptional market in exchange functions.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-600" />
                <span>Cairo, Egypt - Capital City</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-600" />
                <span>Established 2015</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-orange-600" />
                <span>9000% Growth Recognition</span>
              </div>
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-purple-600" />
                <span>Global Number One Ranking 2025</span>
              </div>
            </div>
          </motion.div>

          {/* Achievements Grid */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-16"
          >
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="text-center group"
              >
                <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 shadow-lg group-hover:shadow-xl transition-all duration-300 border border-white/20">
                  <achievement.icon className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                  <div className="text-2xl lg:text-3xl font-bold text-gray-800 mb-1">{achievement.number}</div>
                  <div className="text-sm text-gray-600">{achievement.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <Image
                src="/images/team-collaboration.jpg"
                alt="AIESEC team collaboration"
                width={600}
                height={500}
                className="rounded-2xl shadow-xl"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div>
                <Badge className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-4">OUR PURPOSE</Badge>
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-6">
                  From Cairo to the World
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {" "}
                    Transforming Lives
                  </span>
                </h2>
              </div>

              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                    <Target className="mr-3 h-6 w-6 text-blue-600" />
                    Our Mission
                  </h3>
                  <p className="text-gray-700">
                    To activate leadership potential in youth through learning experiences in a global environment that
                    create positive impact on society, connecting Egypt to the world through transformative exchanges
                    and leadership development.
                  </p>
                </div>

                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                    <Star className="mr-3 h-6 w-6 text-indigo-600" />
                    Our Vision
                  </h3>
                  <p className="text-gray-700">
                    Peace and fulfillment of humankind's potential by activating leadership qualities in youth, making
                    Egypt a global hub for leadership development and cross-cultural understanding.
                  </p>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                    <Crown className="mr-3 h-6 w-6 text-green-600" />
                    Our Achievement
                  </h3>
                  <p className="text-gray-700">
                    Recognized by AIESEC International for 9000% growth and now ranked number one globally in 2025, we
                    continue to set new standards with over 10,000 life-changing exchanges worldwide and a thriving
                    community of 1.2K+ alumni.
                  </p>
                </div>
              </div>

              <Link href="/projects">
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-8 py-3 rounded-full hover:shadow-lg transition-all duration-300">
                  Explore Our Programs
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full mb-4">OUR VALUES</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              What Drives Us
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Every Day
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our values guide everything we do, from the programs we create to the relationships we build across the
              globe, ensuring we maintain our position as the world's leading youth development organization.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group"
              >
                <Card className="h-full hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-8 text-center">
                    <div
                      className={`w-16 h-16 rounded-full bg-gradient-to-r ${value.color} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <value.icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">{value.title}</h3>
                    <p className="text-gray-600">{value.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-4">OUR JOURNEY</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              Ten Years of
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Extraordinary Growth
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From our establishment in 2015 to becoming the number one AIESEC entity globally in 2025, with over 10,000
              life-changing exchanges worldwide and a thriving community of leaders.
            </p>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>

            <div className="space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: index * 0.2 }}
                  viewport={{ once: true }}
                  className={`flex items-center ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}
                >
                  <div className={`w-1/2 ${index % 2 === 0 ? "pr-8 text-right" : "pl-8 text-left"}`}>
                    <Card
                      className={`${
                        item.highlight
                          ? "bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200"
                          : "bg-white"
                      } shadow-lg hover:shadow-xl transition-all duration-300`}
                    >
                      <CardContent className="p-6">
                        <div
                          className={`text-2xl font-bold ${
                            item.highlight ? "text-orange-600" : "text-blue-600"
                          } mb-2 flex items-center ${index % 2 === 0 ? "justify-end" : "justify-start"}`}
                        >
                          {item.highlight && <Crown className="h-6 w-6 mr-2" />}
                          {item.year}
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
                        <p className="text-gray-600">{item.description}</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Timeline dot */}
                  <div
                    className={`relative z-10 w-6 h-6 ${
                      item.highlight
                        ? "bg-gradient-to-r from-amber-500 to-orange-500"
                        : "bg-gradient-to-r from-blue-600 to-indigo-600"
                    } rounded-full border-4 border-white shadow-lg`}
                  ></div>

                  <div className="w-1/2"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Team Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full mb-4">MEET THE TEAM</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              Nexus - Eleventh Generation
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Executive Board 2025-2026
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Meet the exceptional leaders driving our number one global ranking and continuing our legacy of excellence
              from Cairo to the world. The Nexus generation represents the pinnacle of leadership development and
              innovation.
            </p>
          </motion.div>

          {/* Current EB - Nexus Achievement Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            {/* Awards Achievement Banner */}
            <div className="relative mb-12">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="relative rounded-3xl overflow-hidden shadow-2xl"
              >
                <Image
                  src="/images/nexus-awards-momentum.jpg"
                  alt="Nexus EB celebrating 6 awards at Momentum'25"
                  width={1200}
                  height={600}
                  className="w-full h-96 object-cover"
                />

                {/* Celebration Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Achievement Badge */}
                <div className="absolute top-6 left-6">
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg">
                    🏆 6 Awards Winner
                  </div>
                </div>

                {/* Main Achievement Text */}
                <div className="absolute bottom-8 left-8 right-8 text-white">
                  <div className="flex items-center gap-4 mb-4">
                    <Crown className="h-8 w-8 text-amber-400" />
                    <h3 className="text-3xl lg:text-4xl font-bold">Nexus - Eleventh Generation</h3>
                  </div>
                  <p className="text-xl lg:text-2xl font-semibold mb-2">Momentum'25 Champions - 6 Awards Achievement</p>
                  <p className="text-lg opacity-90 max-w-3xl">
                    Our current Executive Board continues to break records and set new standards of excellence. At
                    Momentum'25, the Nexus generation proved their exceptional leadership by winning 6 prestigious
                    awards, further cementing our position as the number one AIESEC entity globally.
                  </p>
                </div>

                {/* Floating Achievement Icons */}
                <div className="absolute top-1/2 right-8 transform -translate-y-1/2">
                  <div className="flex flex-col gap-4">
                    {[...Array(6)].map((_, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                        viewport={{ once: true }}
                        className="w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Award className="h-6 w-6 text-white" />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Achievement Stats */}
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                viewport={{ once: true }}
              >
                <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 text-center p-6">
                  <div className="text-4xl font-bold text-amber-600 mb-2">6</div>
                  <div className="text-lg font-semibold text-gray-800">Awards Won</div>
                  <div className="text-sm text-gray-600">Momentum'25</div>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
              >
                <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 text-center p-6">
                  <div className="text-4xl font-bold text-purple-600 mb-2">#1</div>
                  <div className="text-lg font-semibold text-gray-800">Global Ranking</div>
                  <div className="text-sm text-gray-600">This Term 2025</div>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                viewport={{ once: true }}
              >
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 text-center p-6">
                  <div className="text-4xl font-bold text-blue-600 mb-2">11th</div>
                  <div className="text-lg font-semibold text-gray-800">Generation</div>
                  <div className="text-sm text-gray-600">Nexus Legacy</div>
                </Card>
              </motion.div>
            </div>

            {/* Leadership Excellence Message */}
            <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 p-8 text-center">
              <div className="flex items-center justify-center mb-6">
                <div className="flex gap-2">
                  <Crown className="h-8 w-8 text-indigo-600" />
                  <Star className="h-8 w-8 text-purple-600" />
                  <Award className="h-8 w-8 text-amber-600" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Excellence in Leadership - Nexus Generation</h3>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                The Nexus generation represents the pinnacle of AIESEC leadership excellence. With 6 awards at
                Momentum'25 and our number one global ranking, we continue to set new standards for youth leadership
                development. Our Executive Board combines innovation, dedication, and strategic vision to drive
                unprecedented growth and impact from Cairo to the world.
              </p>
            </Card>
          </motion.div>

          {/* Previous Generations */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-3xl font-bold text-gray-800 mb-6">Legacy of Leadership Excellence</h3>
            <p className="text-lg text-gray-600 mb-8">
              Honoring the ten generations that built our extraordinary path from 2015 to global leadership in 2025.
              Each generation has contributed to our remarkable journey of 9000% growth and international recognition.
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Generation Cards - Creative Layout */}
              {[...Array(10)].map((_, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 hover:shadow-lg transition-all duration-300 h-full">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-white font-bold text-lg">{10 - index}</span>
                      </div>
                      <h4 className="font-bold text-gray-800 mb-2">
                        {index === 0 ? "10th Generation" : `${10 - index}${getOrdinalSuffix(10 - index)} Generation`}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {2015 + (10 - index - 1)}-{2015 + (10 - index)}
                      </p>
                      <div className="text-xs text-gray-500 italic">Leadership data to be added</div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <Card className="bg-white/80 backdrop-blur-sm p-8 mt-12 max-w-3xl mx-auto">
              <h4 className="text-2xl font-bold text-gray-800 mb-4">Complete Our Leadership Legacy</h4>
              <p className="text-gray-600 text-lg">
                We are ready to showcase the complete history of leadership excellence that has brought us to our
                current position as the number one AIESEC entity globally. Please provide the names, roles, and years
                for each of the previous ten generations to complete our comprehensive leadership showcase.
              </p>
            </Card>
          </motion.div>
        </div>
      </section>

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
              Join the Number One Global
              <br />
              AIESEC Entity
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Be part of our extraordinary journey from Cairo to the world. Join our community of 100+ active members
              and 1.2K+ alumni who have experienced over 10,000 life-changing exchanges and continue to shape the future
              of global leadership development.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-full">
                  Join AIESEC
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/projects">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-full bg-transparent"
                >
                  Explore Opportunities
                  <Map className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

// Helper function for ordinal suffixes
function getOrdinalSuffix(num: number): string {
  const j = num % 10
  const k = num % 100
  if (j === 1 && k !== 11) {
    return "st"
  }
  if (j === 2 && k !== 12) {
    return "nd"
  }
  if (j === 3 && k !== 13) {
    return "rd"
  }
  return "th"
}
