"use client"

import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star, TrendingUp, Target, Users, Phone, CheckCircle } from "lucide-react"

interface FifaCardProps {
  user: {
    fullName: string
    role: string
    function: string
    email: string
    avatar?: string
  }
  stats: {
    overall: number
    calls: number
    research: number
    approvals: number
    teamwork: number
    leadership: number
  }
  className?: string
}

export function FifaCard({ user, stats, className = "" }: FifaCardProps) {
  const getOverallColor = (rating: number) => {
    if (rating >= 90) return "from-yellow-400 to-yellow-600"
    if (rating >= 80) return "from-green-400 to-green-600"
    if (rating >= 70) return "from-blue-400 to-blue-600"
    if (rating >= 60) return "from-purple-400 to-purple-600"
    return "from-gray-400 to-gray-600"
  }

  const getRolePosition = (role: string) => {
    switch (role) {
      case "EB":
        return "VP"
      case "MM":
        return "TL"
      case "Member":
        return "MB"
      default:
        return role
    }
  }

  const getFunctionFlag = (func: string) => {
    // You can customize these based on your functions
    const flags = {
      IGV: "🌍",
      IGT: "💼",
      OGV: "✈️",
      OGT: "🚀",
      BXP: "🎨",
      B2B: "🤝",
      TM: "👥",
      "F&L": "💰",
    }
    return flags[func as keyof typeof flags] || "🏢"
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05, rotateY: 5 }}
      transition={{ duration: 0.3 }}
      className={`relative w-80 h-96 ${className}`}
    >
      {/* Card Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getOverallColor(stats.overall)} rounded-2xl shadow-2xl`}>
        {/* Geometric Pattern Overlay */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/30 to-transparent rounded-2xl" />
          <div className="absolute top-4 right-4 w-32 h-32 border-2 border-white/30 rounded-full" />
          <div className="absolute bottom-4 left-4 w-24 h-24 border-2 border-white/30 rounded-full" />
        </div>

        {/* Card Content */}
        <div className="relative z-10 p-6 h-full flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="text-white">
              <div className="text-4xl font-bold mb-1">{stats.overall}</div>
              <div className="text-sm font-semibold">{getRolePosition(user.role)}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl mb-1">{getFunctionFlag(user.function)}</div>
              <Badge className="bg-white/20 text-white border-white/30 text-xs">{user.function}</Badge>
            </div>
          </div>

          {/* Avatar Section */}
          <div className="flex-1 flex items-center justify-center mb-4">
            <div className="relative">
              <Avatar className="w-32 h-32 border-4 border-white/50 shadow-xl">
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.fullName} />
                <AvatarFallback className="text-2xl font-bold bg-white/20 text-white">
                  {user.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>

              {/* Performance Badge */}
              <div className="absolute -top-2 -right-2 bg-white rounded-full p-2 shadow-lg">
                {stats.overall >= 85 ? (
                  <Star className="h-4 w-4 text-yellow-500" />
                ) : stats.overall >= 75 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <Target className="h-4 w-4 text-blue-500" />
                )}
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="text-center mb-4">
            <h3 className="text-xl font-bold text-white uppercase tracking-wide">{user.fullName.split(" ").pop()}</h3>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 text-white text-sm">
            <div className="flex justify-between">
              <span className="flex items-center">
                <Phone className="h-3 w-3 mr-1" />
                CAL
              </span>
              <span className="font-bold">{stats.calls}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center">
                <Target className="h-3 w-3 mr-1" />
                RES
              </span>
              <span className="font-bold">{stats.research}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center">
                <CheckCircle className="h-3 w-3 mr-1" />
                APP
              </span>
              <span className="font-bold">{stats.approvals}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center">
                <Users className="h-3 w-3 mr-1" />
                TEA
              </span>
              <span className="font-bold">{stats.teamwork}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                LEA
              </span>
              <span className="font-bold">{stats.leadership}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center">
                <Star className="h-3 w-3 mr-1" />
                OVR
              </span>
              <span className="font-bold">{stats.overall}</span>
            </div>
          </div>
        </div>

        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 rounded-2xl" />
      </div>
    </motion.div>
  )
}
