"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { FifaCard } from "@/components/fifa-card"
import {
  Shield,
  Users,
  TrendingUp,
  MessageSquare,
  LogOut,
  ChevronDown,
  ChevronRight,
  Star,
  Target,
  BarChart3,
  Send,
  User,
  Phone,
  Mail,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const performanceData = [
  { week: "W1", calls: 45, research: 32, approvals: 12 },
  { week: "W2", calls: 52, research: 38, approvals: 15 },
  { week: "W3", calls: 48, research: 35, approvals: 18 },
  { week: "W4", calls: 61, research: 42, approvals: 22 },
]

export default function EBDashboard() {
  const [user, setUser] = useState<any>(null)
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [expandedMM, setExpandedMM] = useState<string | null>(null)
  const [unassignedMembers, setUnassignedMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProfile, setSelectedProfile] = useState<any>(null)
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedConversation, setSelectedConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [sendingMessage, setSendingMessage] = useState(false)
  const [assigningMember, setAssigningMember] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem("internal_user")
    if (!userData) {
      router.push("/internal")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "EB") {
      router.push("/internal")
      return
    }

    setUser(parsedUser)
    setLoading(false)
  }, [router])

  useEffect(() => {
    if (user && user.email && user.function) {
      fetchTeamMembers()
      fetchConversations()

      // Auto-refresh every 5 seconds for real-time updates
      const interval = setInterval(() => {
        fetchTeamMembers()
        fetchConversations()
      }, 5000)

      return () => clearInterval(interval)
    }
  }, [user])

  const fetchTeamMembers = async () => {
    if (!user || !user.email || !user.function) return

    try {
      const vpUserId = `internal:users:${user.email.replace("@", "_").replace(".", "_")}`
      const response = await fetch(`/api/internal/eb/team?function=${user.function}&vpUserId=${vpUserId}`)
      if (response.ok) {
        const data = await response.json()
        console.log("🔄 Fetched team data:", data)

        setTeamMembers(data.members || [])

        // Enhanced filtering for unassigned members
        const unassigned = data.members.filter((member: any) => {
          const hasAssignment = member.assignedToMM || member.assignedMM || member.assignedMMEmail
          const isUnassigned = member.role === "Member" && !hasAssignment
          console.log(
            `👤 ${member.fullName}: role=${member.role}, assignedToMM=${member.assignedToMM}, assignedMM=${member.assignedMM}, unassigned=${isUnassigned}`,
          )
          return isUnassigned
        })

        console.log(`📊 Unassigned members: ${unassigned.length}`)
        setUnassignedMembers(unassigned)
      }
    } catch (error) {
      console.error("Failed to fetch team members:", error)
    }
  }

  const fetchConversations = async () => {
    if (!user?.email) return

    try {
      const userId = `internal:users:${user.email.replace("@", "_").replace(".", "_")}`
      const response = await fetch(`/api/internal/messages/conversations?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])
      }
    } catch (error) {
      console.error("Failed to fetch conversations:", error)
    }
  }

  const fetchMessages = async (withUserId: string) => {
    if (!user?.email) return

    try {
      const userId = `internal:users:${user.email.replace("@", "_").replace(".", "_")}`
      const response = await fetch(`/api/internal/messages/conversations?userId=${userId}&withUserId=${withUserId}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sendingMessage) return

    setSendingMessage(true)
    try {
      const fromUserId = `internal:users:${user.email.replace("@", "_").replace(".", "_")}`
      const response = await fetch("/api/internal/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromUserId,
          toUserId: selectedConversation.userId,
          message: newMessage,
          type: "direct",
        }),
      })

      if (response.ok) {
        setNewMessage("")
        fetchMessages(selectedConversation.userId)
        fetchConversations()
      }
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setSendingMessage(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("internal_user")
    router.push("/internal")
  }

  const handleAssignMember = async (memberId: string, mmId: string) => {
    if (assigningMember) return

    setAssigningMember(true)
    try {
      console.log(`🔄 Assigning member ${memberId} to MM ${mmId}`)

      const response = await fetch("/api/internal/eb/assign-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, mmId }),
      })

      const result = await response.json()
      console.log("Assignment result:", result)

      if (response.ok) {
        console.log("✅ Assignment successful, refreshing data...")

        // Trigger sync and refresh data immediately
        await fetch("/api/internal/sync/assignments", { method: "POST" })

        // Wait a moment then refresh multiple times to ensure data consistency
        setTimeout(() => {
          fetchTeamMembers()
        }, 500)
        setTimeout(() => {
          fetchTeamMembers()
        }, 1500)
        setTimeout(() => {
          fetchTeamMembers()
        }, 3000)

        alert("Member assigned successfully!")
      } else {
        console.error("❌ Assignment failed:", result)
        alert(`Failed to assign member: ${result.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error assigning member:", error)
      alert("Error assigning member")
    } finally {
      setAssigningMember(false)
    }
  }

  const openProfile = (member: any) => {
    setSelectedProfile(member)
    setProfileDialogOpen(true)
  }

  const startConversation = (member: any) => {
    const conversation = {
      userId: member.id,
      userName: member.fullName,
      userRole: member.role,
      latestMessage: "",
      timestamp: new Date().toISOString(),
    }
    setSelectedConversation(conversation)
    fetchMessages(member.id)
  }

  // Helper function to check if member is assigned to MM
  const isMemberAssignedToMM = (member: any, mm: any) => {
    return (
      member.assignedToMM === mm.id ||
      member.assignedMM === mm.fullName ||
      member.assignedMM === mm.email ||
      member.assignedMMEmail === mm.email
    )
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const userStats = {
    overall: 87,
    calls: 89,
    research: 85,
    approvals: 92,
    teamwork: 88,
    leadership: 94,
  }

  const mmMembers = teamMembers.filter((member) => member.role === "MM" && member.isAssignedToVP)
  const regularMembers = teamMembers.filter((member) => member.role === "Member")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Shield className="h-8 w-8 text-blue-400" />
              <div>
                <h1 className="text-xl font-bold text-white">EB Dashboard</h1>
                <p className="text-sm text-blue-200">{user.function} - Vice President</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-white">Welcome, {user.fullName}</span>
              <Button variant="ghost" onClick={handleLogout} className="text-white hover:bg-white/10">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section with FIFA Card */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <FifaCard user={user} stats={userStats} />
            </motion.div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {/* Welcome Message */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Star className="mr-2 h-6 w-6 text-yellow-400" />
                  Welcome back, VP {user.function}!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-blue-200 mb-4">
                  You're leading the {user.function} function with excellence. Here's your team overview and performance
                  metrics.
                </p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-500/20 rounded-lg border border-blue-400/30">
                    <div className="text-2xl font-bold text-blue-300">{mmMembers.length}</div>
                    <div className="text-sm text-blue-200">Middle Managers</div>
                  </div>
                  <div className="text-center p-4 bg-purple-500/20 rounded-lg border border-purple-400/30">
                    <div className="text-2xl font-bold text-purple-300">{regularMembers.length}</div>
                    <div className="text-sm text-purple-200">Team Members</div>
                  </div>
                  <div className="text-center p-4 bg-green-500/20 rounded-lg border border-green-400/30">
                    <div className="text-2xl font-bold text-green-300">{userStats.overall}%</div>
                    <div className="text-sm text-green-200">Team Performance</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Message Team
                  </Button>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Reports
                  </Button>
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    <Target className="mr-2 h-4 w-4" />
                    Set Goals
                  </Button>
                  <Button className="bg-orange-600 hover:bg-orange-700 text-white">
                    <Users className="mr-2 h-4 w-4" />
                    Team Meeting
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="team" className="space-y-6">
          <TabsList className="bg-white/10 border-white/20">
            <TabsTrigger
              value="team"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-purple-900"
            >
              <Users className="mr-2 h-4 w-4" />
              Team Overview
            </TabsTrigger>
            <TabsTrigger
              value="performance"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-purple-900"
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger
              value="messages"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-purple-900"
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Messages
            </TabsTrigger>
            <TabsTrigger
              value="assignments"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-purple-900"
            >
              <Users className="mr-2 h-4 w-4" />
              Assign Members
            </TabsTrigger>
          </TabsList>

          {/* Team Overview */}
          <TabsContent value="team">
            <div className="space-y-6">
              {/* Middle Managers Section */}
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Middle Managers ({mmMembers.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {mmMembers.length === 0 ? (
                    <div className="text-center py-12 text-purple-200">
                      <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg mb-2">No Middle Managers assigned yet</p>
                      <p className="text-sm">MMs will appear here once they're assigned to your function</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {mmMembers.map((mm) => (
                        <div key={mm.id} className="border border-white/20 rounded-lg p-4">
                          <div
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => setExpandedMM(expandedMM === mm.id ? null : mm.id)}
                          >
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                {mm.fullName
                                  .split(" ")
                                  .map((n: string) => n[0])
                                  .join("")}
                              </div>
                              <div>
                                <h4 className="text-white font-semibold">{mm.fullName}</h4>
                                <p className="text-blue-200 text-sm">{mm.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30">
                                {regularMembers.filter((member) => isMemberAssignedToMM(member, mm)).length} Members
                              </Badge>
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openProfile(mm)
                                }}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <User className="mr-1 h-3 w-3" />
                                Profile
                              </Button>
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  startConversation(mm)
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                              >
                                <MessageSquare className="mr-1 h-3 w-3" />
                                Message
                              </Button>
                              {expandedMM === mm.id ? (
                                <ChevronDown className="h-5 w-5 text-white" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-white" />
                              )}
                            </div>
                          </div>

                          {/* Expanded MM Details */}
                          {expandedMM === mm.id && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4 pt-4 border-t border-white/20"
                            >
                              <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="text-center p-3 bg-green-500/20 rounded-lg">
                                  <div className="text-lg font-bold text-green-300">85%</div>
                                  <div className="text-xs text-green-200">Performance</div>
                                </div>
                                <div className="text-center p-3 bg-blue-500/20 rounded-lg">
                                  <div className="text-lg font-bold text-blue-300">
                                    {regularMembers.filter((member) => isMemberAssignedToMM(member, mm)).length}
                                  </div>
                                  <div className="text-xs text-blue-200">Active Members</div>
                                </div>
                              </div>

                              {/* Show MM's assigned members */}
                              <div className="space-y-2">
                                <h5 className="text-white font-medium">Assigned Members:</h5>
                                {regularMembers
                                  .filter((member) => isMemberAssignedToMM(member, mm))
                                  .map((member) => (
                                    <div
                                      key={member.id}
                                      className="flex items-center justify-between p-2 bg-white/5 rounded"
                                    >
                                      <div className="flex items-center space-x-2">
                                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                          {member.fullName
                                            .split(" ")
                                            .map((n: string) => n[0])
                                            .join("")}
                                        </div>
                                        <span className="text-white text-sm">{member.fullName}</span>
                                      </div>
                                      <div className="flex space-x-1">
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => openProfile(member)}
                                          className="text-blue-300 hover:bg-blue-500/20"
                                        >
                                          <User className="h-3 w-3" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => startConversation(member)}
                                          className="text-green-300 hover:bg-green-500/20"
                                        >
                                          <MessageSquare className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                {regularMembers.filter((member) => isMemberAssignedToMM(member, mm)).length === 0 && (
                                  <div className="text-blue-200 text-sm">No members assigned yet</div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Team Performance Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="week" stroke="rgba(255,255,255,0.7)" />
                      <YAxis stroke="rgba(255,255,255,0.7)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(0,0,0,0.8)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "8px",
                        }}
                      />
                      <Line type="monotone" dataKey="calls" stroke="#3b82f6" strokeWidth={3} />
                      <Line type="monotone" dataKey="research" stroke="#8b5cf6" strokeWidth={3} />
                      <Line type="monotone" dataKey="approvals" stroke="#10b981" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Weekly Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="week" stroke="rgba(255,255,255,0.7)" />
                      <YAxis stroke="rgba(255,255,255,0.7)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(0,0,0,0.8)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="calls" fill="#3b82f6" />
                      <Bar dataKey="research" fill="#8b5cf6" />
                      <Bar dataKey="approvals" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Conversations List */}
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Conversations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {conversations.map((conv) => (
                      <div
                        key={conv.userId}
                        onClick={() => {
                          setSelectedConversation(conv)
                          fetchMessages(conv.userId)
                        }}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedConversation?.userId === conv.userId
                            ? "bg-blue-500/30 border border-blue-400/50"
                            : "bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                            {conv.userName
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-medium truncate">{conv.userName}</p>
                            <p className="text-blue-200 text-sm">{conv.userRole}</p>
                            {conv.latestMessage && (
                              <p className="text-gray-300 text-xs truncate">{conv.latestMessage}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {conversations.length === 0 && (
                      <div className="text-center py-8 text-purple-200">
                        <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No conversations yet</p>
                        <p className="text-xs mt-1">Start messaging your team members</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Chat Area */}
              <div className="lg:col-span-2">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 h-[500px] flex flex-col">
                  <CardHeader>
                    <CardTitle className="text-white">
                      {selectedConversation ? (
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                            {selectedConversation.userName
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </div>
                          <div>
                            <p>{selectedConversation.userName}</p>
                            <p className="text-sm text-blue-200">{selectedConversation.userRole}</p>
                          </div>
                        </div>
                      ) : (
                        "Select a conversation"
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    {selectedConversation ? (
                      <>
                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                          {messages.map((message, index) => {
                            const isFromUser =
                              message.fromUserId === `internal:users:${user.email.replace("@", "_").replace(".", "_")}`
                            return (
                              <div key={index} className={`flex ${isFromUser ? "justify-end" : "justify-start"}`}>
                                <div
                                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                    isFromUser ? "bg-blue-600 text-white" : "bg-white/20 text-white"
                                  }`}
                                >
                                  <p className="text-sm">{message.message}</p>
                                  <p className="text-xs opacity-70 mt-1">
                                    {new Date(message.timestamp).toLocaleTimeString()}
                                  </p>
                                </div>
                              </div>
                            )
                          })}
                        </div>

                        {/* Message Input */}
                        <div className="flex space-x-2">
                          <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type your message..."
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-300"
                            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                          />
                          <Button
                            onClick={sendMessage}
                            disabled={sendingMessage || !newMessage.trim()}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-purple-200">
                        <div className="text-center">
                          <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                          <p className="text-lg">Select a conversation to start messaging</p>
                          <p className="text-sm">Communicate directly with your Middle Managers</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Member Assignment Tab */}
          <TabsContent value="assignments">
            <div className="space-y-6">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Assign Members to Middle Managers</CardTitle>
                  <p className="text-blue-200">Assign team members to your Middle Managers for better organization.</p>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Unassigned Members */}
                    <div>
                      <h3 className="text-white font-semibold mb-4">Unassigned Members ({unassignedMembers.length})</h3>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {unassignedMembers.map((member) => (
                          <div key={member.id} className="p-3 bg-white/5 border border-white/20 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                  {member.fullName
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")}
                                </div>
                                <div>
                                  <p className="text-white font-medium">{member.fullName}</p>
                                  <p className="text-blue-200 text-xs">{member.email}</p>
                                </div>
                              </div>
                              <select
                                className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm"
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleAssignMember(member.id, e.target.value)
                                  }
                                }}
                                defaultValue=""
                                disabled={assigningMember}
                              >
                                <option value="">Assign to MM</option>
                                {mmMembers.map((mm) => (
                                  <option key={mm.id} value={mm.id} className="text-black">
                                    {mm.fullName}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))}
                        {unassignedMembers.length === 0 && (
                          <div className="text-center py-8 text-blue-200">
                            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>All members are assigned!</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Middle Managers with their assigned members */}
                    <div>
                      <h3 className="text-white font-semibold mb-4">Middle Managers & Their Teams</h3>
                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {mmMembers.map((mm) => (
                          <div key={mm.id} className="p-4 bg-white/5 border border-white/20 rounded-lg">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                {mm.fullName
                                  .split(" ")
                                  .map((n: string) => n[0])
                                  .join("")}
                              </div>
                              <div>
                                <p className="text-white font-medium">{mm.fullName}</p>
                                <p className="text-blue-200 text-sm">
                                  {regularMembers.filter((member) => isMemberAssignedToMM(member, mm)).length} assigned
                                  members
                                </p>
                              </div>
                            </div>

                            {/* Show assigned members */}
                            <div className="ml-13 space-y-2">
                              {regularMembers
                                .filter((member) => isMemberAssignedToMM(member, mm))
                                .map((member) => (
                                  <div
                                    key={member.id}
                                    className="flex items-center justify-between p-2 bg-white/5 rounded"
                                  >
                                    <span className="text-white text-sm">{member.fullName}</span>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => openProfile(member)}
                                      className="text-blue-300 hover:bg-blue-500/20"
                                    >
                                      <User className="h-3 w-3" />
                                    </Button>
                                  </div>
                                ))}
                              {regularMembers.filter((member) => isMemberAssignedToMM(member, mm)).length === 0 && (
                                <div className="text-blue-200 text-sm">No members assigned yet</div>
                              )}
                            </div>
                          </div>
                        ))}
                        {mmMembers.length === 0 && (
                          <div className="text-center py-8 text-blue-200">
                            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>No Middle Managers assigned yet</p>
                            <p className="text-xs mt-2">Contact admin to assign MMs to your function</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Profile Dialog */}
        <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">{selectedProfile?.fullName} - Profile</DialogTitle>
            </DialogHeader>
            {selectedProfile && (
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {selectedProfile.fullName
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{selectedProfile.fullName}</h3>
                    <p className="text-gray-600">
                      {selectedProfile.role} - {selectedProfile.function}
                    </p>
                    <p className="text-gray-500">{selectedProfile.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Role</label>
                    <div className="p-2 bg-gray-100 rounded">
                      {selectedProfile.role === "MM" ? "Middle Manager" : selectedProfile.role}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Function</label>
                    <div className="p-2 bg-gray-100 rounded">{selectedProfile.function}</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <div className="p-2 bg-green-100 text-green-800 rounded">Active</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Joined</label>
                    <div className="p-2 bg-gray-100 rounded">
                      {selectedProfile.createdAt ? new Date(selectedProfile.createdAt).toLocaleDateString() : "N/A"}
                    </div>
                  </div>
                </div>

                {selectedProfile.role === "MM" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Assigned Members</label>
                    <div className="p-3 bg-gray-50 rounded">
                      <p className="text-lg font-bold">{selectedProfile.memberCount || 0}</p>
                      <p className="text-sm text-gray-600">Team members under management</p>
                    </div>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Button
                    onClick={() => startConversation(selectedProfile)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Send Message
                  </Button>
                  <Button variant="outline">
                    <Mail className="mr-2 h-4 w-4" />
                    Send Email
                  </Button>
                  <Button variant="outline">
                    <Phone className="mr-2 h-4 w-4" />
                    Call
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
