"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { FifaCard } from "@/components/fifa-card"
import {
  Users,
  TrendingUp,
  MessageSquare,
  LogOut,
  Search,
  Edit,
  Save,
  User,
  RefreshCw,
  BarChart3,
  Calendar,
  Award,
  AlertCircle,
  Activity,
  PieChart,
  Trash2,
  Phone,
  MapPin,
  Target,
  CheckCircle,
  Send,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function MMDashboard() {
  const [user, setUser] = useState<any>(null)
  const [assignedMembers, setAssignedMembers] = useState<any[]>([])
  const [selectedMember, setSelectedMember] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingNotes, setEditingNotes] = useState<string | null>(null)
  const [editingSubmission, setEditingSubmission] = useState<string | null>(null)
  const [notes, setNotes] = useState("")
  const [submissionEditData, setSubmissionEditData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("name")
  const [filterBy, setFilterBy] = useState("all")
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedConversation, setSelectedConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [sendingMessage, setSendingMessage] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem("internal_user")
    if (!userData) {
      router.push("/internal")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "MM") {
      router.push("/internal")
      return
    }

    setUser(parsedUser)
    setLoading(false)
  }, [router])

  useEffect(() => {
    if (user && user.email) {
      fetchAssignedMembers()
      fetchConversations()

      // Auto-refresh every 30 seconds
      const interval = setInterval(() => {
        fetchAssignedMembers()
        fetchConversations()
      }, 30000)

      return () => clearInterval(interval)
    }
  }, [user])

  const fetchAssignedMembers = async () => {
    if (!user?.email) return

    try {
      console.log("Fetching members for MM email:", user.email)
      const response = await fetch(`/api/internal/mm/members?mmEmail=${encodeURIComponent(user.email)}`)
      if (response.ok) {
        const data = await response.json()
        console.log("Received members data:", data)
        setAssignedMembers(data.members || [])

        if (data.members.length === 0) {
          console.log("No members found. Debug info:", data.debug)
        }
      } else {
        console.error("Failed to fetch members:", response.status, response.statusText)
        const errorData = await response.json()
        console.error("Error details:", errorData)
      }
    } catch (error) {
      console.error("Failed to fetch assigned members:", error)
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

  const handleLogout = () => {
    localStorage.removeItem("internal_user")
    router.push("/internal")
  }

  const handleSaveNotes = async (memberId: string) => {
    try {
      const response = await fetch(`/api/internal/mm/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, notes }),
      })

      if (response.ok) {
        setEditingNotes(null)
        setAssignedMembers((prev) => prev.map((member) => (member.id === memberId ? { ...member, notes } : member)))
        setMessage({ type: "success", text: "Notes saved successfully!" })
      }
    } catch (error) {
      console.error("Failed to save notes:", error)
      setMessage({ type: "error", text: "Failed to save notes" })
    }
  }

  const handleEditSubmission = async (memberEmail: string, submissionIndex: number) => {
    try {
      const response = await fetch(`/api/internal/mm/edit-submission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberEmail,
          submissionIndex,
          updatedData: submissionEditData,
        }),
      })

      if (response.ok) {
        setEditingSubmission(null)
        setMessage({ type: "success", text: "Submission updated successfully!" })
        fetchAssignedMembers() // Refresh data
      } else {
        setMessage({ type: "error", text: "Failed to update submission" })
      }
    } catch (error) {
      console.error("Failed to edit submission:", error)
      setMessage({ type: "error", text: "Failed to update submission" })
    }
  }

  const handleDeleteSubmission = async (memberEmail: string, submissionIndex: number) => {
    if (!confirm("Are you sure you want to delete this submission? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/internal/mm/delete-submission`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberEmail,
          submissionIndex,
        }),
      })

      if (response.ok) {
        setMessage({ type: "success", text: "Submission deleted successfully!" })
        fetchAssignedMembers() // Refresh data
      } else {
        setMessage({ type: "error", text: "Failed to delete submission" })
      }
    } catch (error) {
      console.error("Failed to delete submission:", error)
      setMessage({ type: "error", text: "Failed to delete submission" })
    }
  }

  const getMemberStatus = (member: any) => {
    const hasSubmissions = member.dailySubmissions && member.dailySubmissions.length > 0
    if (!hasSubmissions) return { status: "Pending", color: "bg-orange-500/20 text-orange-300 border-orange-400/30" }

    const lastSubmission = member.dailySubmissions[0]
    const lastSubmissionDate = new Date(lastSubmission.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    lastSubmissionDate.setHours(0, 0, 0, 0)

    if (lastSubmissionDate.getTime() === today.getTime()) {
      return { status: "Active", color: "bg-green-500/20 text-green-300 border-green-400/30" }
    } else {
      return { status: "Inactive", color: "bg-red-500/20 text-red-300 border-red-400/30" }
    }
  }

  const getTeamStats = () => {
    const totals = assignedMembers.reduce(
      (acc, member) => ({
        marketResearch: acc.marketResearch + (member.totalStats?.marketResearch || 0),
        visits: acc.visits + (member.totalStats?.visits || 0),
        phoneCalls: acc.phoneCalls + (member.totalStats?.phoneCalls || 0),
        slots: acc.slots + (member.totalStats?.slots || 0),
      }),
      { marketResearch: 0, visits: 0, phoneCalls: 0, slots: 0 },
    )

    const activeMembers = assignedMembers.filter((member) => getMemberStatus(member).status === "Active").length
    const avgPerformance = assignedMembers.length > 0 ? Math.round((activeMembers / assignedMembers.length) * 100) : 0

    return { ...totals, activeMembers, avgPerformance }
  }

  const sortedAndFilteredMembers = () => {
    const filtered = assignedMembers.filter((member) => {
      const matchesSearch =
        member.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase())

      if (filterBy === "all") return matchesSearch
      if (filterBy === "active") return matchesSearch && getMemberStatus(member).status === "Active"
      if (filterBy === "pending") return matchesSearch && getMemberStatus(member).status === "Pending"
      if (filterBy === "inactive") return matchesSearch && getMemberStatus(member).status === "Inactive"

      return matchesSearch
    })

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return (a.fullName || "").localeCompare(b.fullName || "")
        case "performance":
          const aTotal = a.totalStats?.phoneCalls || 0
          const bTotal = b.totalStats?.phoneCalls || 0
          return bTotal - aTotal
        case "recent":
          const aDate = a.dailySubmissions?.[0]?.date || "0"
          const bDate = b.dailySubmissions?.[0]?.date || "0"
          return bDate.localeCompare(aDate)
        default:
          return 0
      }
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-teal-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-teal-900 flex items-center justify-center">
        <div className="text-white text-center">
          <p>Authentication required</p>
          <Button onClick={() => router.push("/internal")} className="mt-4">
            Go to Login
          </Button>
        </div>
      </div>
    )
  }

  const userStats = {
    overall: 82,
    calls: 78,
    research: 85,
    approvals: 80,
    teamwork: 88,
    leadership: 79,
  }

  const teamStats = getTeamStats()
  const filteredMembers = sortedAndFilteredMembers()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-teal-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Users className="h-8 w-8 text-green-400" />
              <div>
                <h1 className="text-xl font-bold text-white">MM Dashboard</h1>
                <p className="text-sm text-green-200">{user.function} - Middle Manager</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={fetchAssignedMembers} className="text-white hover:bg-white/10" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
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
        {/* Status Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg flex items-center ${
              message.type === "success"
                ? "bg-green-500/20 border border-green-400/30 text-green-100"
                : "bg-red-500/20 border border-red-400/30 text-red-100"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="mr-2 h-4 w-4" />
            ) : (
              <AlertCircle className="mr-2 h-4 w-4" />
            )}
            {message.text}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMessage(null)}
              className="ml-auto text-current hover:bg-white/10"
            >
              ×
            </Button>
          </motion.div>
        )}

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
            {/* Team Overview */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <BarChart3 className="mr-2 h-6 w-6 text-green-400" />
                  Team Performance Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center p-4 bg-green-500/20 rounded-lg border border-green-400/30">
                    <div className="text-2xl font-bold text-green-300">{assignedMembers.length}</div>
                    <div className="text-sm text-green-200">Team Size</div>
                  </div>
                  <div className="text-center p-4 bg-blue-500/20 rounded-lg border border-blue-400/30">
                    <div className="text-2xl font-bold text-blue-300">{teamStats.activeMembers}</div>
                    <div className="text-sm text-blue-200">Active Today</div>
                  </div>
                  <div className="text-center p-4 bg-purple-500/20 rounded-lg border border-purple-400/30">
                    <div className="text-2xl font-bold text-purple-300">{teamStats.phoneCalls}</div>
                    <div className="text-sm text-purple-200">Total Calls</div>
                  </div>
                  <div className="text-center p-4 bg-orange-500/20 rounded-lg border border-orange-400/30">
                    <div className="text-2xl font-bold text-orange-300">{teamStats.visits}</div>
                    <div className="text-sm text-orange-200">Total Visits</div>
                  </div>
                  <div className="text-center p-4 bg-pink-500/20 rounded-lg border border-pink-400/30">
                    <div className="text-2xl font-bold text-pink-300">{teamStats.slots}</div>
                    <div className="text-sm text-pink-200">Total Slots</div>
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
                    <Calendar className="mr-2 h-4 w-4" />
                    Schedule Meeting
                  </Button>
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    <Award className="mr-2 h-4 w-4" />
                    Set Goals
                  </Button>
                  <Button className="bg-orange-600 hover:bg-orange-700 text-white">
                    <Activity className="mr-2 h-4 w-4" />
                    Export Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="members" className="space-y-6">
          <TabsList className="bg-white/10 border-white/20">
            <TabsTrigger
              value="members"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-green-900"
            >
              <Users className="mr-2 h-4 w-4" />
              Team Members ({assignedMembers.length})
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-green-900"
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="messages"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-green-900"
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Messages
            </TabsTrigger>
            <TabsTrigger
              value="comparison"
              className="text-white data-[state=active]:bg-white data-[state=active]:text-green-900"
            >
              <PieChart className="mr-2 h-4 w-4" />
              Member Comparison
            </TabsTrigger>
          </TabsList>

          {/* Members Tab */}
          <TabsContent value="members">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <CardTitle className="text-white">Team Members</CardTitle>
                  <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-300" />
                      <Input
                        placeholder="Search members..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-green-200 w-full md:w-64"
                      />
                    </div>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="bg-white/10 border-white/20 text-white w-full md:w-40">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="performance">Performance</SelectItem>
                        <SelectItem value="recent">Recent Activity</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterBy} onValueChange={setFilterBy}>
                      <SelectTrigger className="bg-white/10 border-white/20 text-white w-full md:w-40">
                        <SelectValue placeholder="Filter by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Members</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {assignedMembers.length === 0 ? (
                  <div className="text-center py-12 text-green-200">
                    <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg mb-2">No team members assigned yet</p>
                    <p className="text-sm">Your VP will assign members to your team soon</p>
                    <Button onClick={fetchAssignedMembers} className="mt-4 bg-blue-600 hover:bg-blue-700" size="sm">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Check Again
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredMembers.map((member) => {
                      const memberStatus = getMemberStatus(member)
                      return (
                        <div
                          key={member.id}
                          className="border border-white/20 rounded-lg p-4 hover:bg-white/5 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                                {member.fullName
                                  ?.split(" ")
                                  .map((n: string) => n[0])
                                  .join("") || "?"}
                              </div>
                              <div>
                                <h4 className="text-white font-semibold">{member.fullName || "Unknown"}</h4>
                                <p className="text-green-200 text-sm">{member.email}</p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <Badge className="bg-green-500/20 text-green-300 border-green-400/30 text-xs">
                                    {member.function}
                                  </Badge>
                                  <Badge className={`text-xs ${memberStatus.color}`}>{memberStatus.status}</Badge>
                                  {member.submissionCount > 0 && (
                                    <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30 text-xs">
                                      {member.submissionCount} submissions
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={() => {
                                  console.log("Opening profile for:", member.fullName)
                                  setSelectedMember(member)
                                  setProfileDialogOpen(true)
                                }}
                              >
                                <User className="mr-1 h-3 w-3" />
                                View Profile
                              </Button>
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => startConversation(member)}
                              >
                                <MessageSquare className="mr-1 h-3 w-3" />
                                Message
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Conversations List */}
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Team Conversations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {assignedMembers.map((member) => (
                      <div
                        key={member.id}
                        onClick={() => startConversation(member)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedConversation?.userId === member.id
                            ? "bg-blue-500/30 border border-blue-400/50"
                            : "bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                            {member.fullName
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-medium truncate">{member.fullName}</p>
                            <p className="text-green-200 text-sm">{member.function}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {assignedMembers.length === 0 && (
                      <div className="text-center py-8 text-green-200">
                        <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No team members yet</p>
                        <p className="text-xs mt-1">Members will appear here when assigned</p>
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
                          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                            {selectedConversation.userName
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")}
                          </div>
                          <div>
                            <p>{selectedConversation.userName}</p>
                            <p className="text-sm text-green-200">{selectedConversation.userRole}</p>
                          </div>
                        </div>
                      ) : (
                        "Select a team member to chat"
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
                                    isFromUser ? "bg-green-600 text-white" : "bg-white/20 text-white"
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
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-green-200">
                        <div className="text-center">
                          <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                          <p className="text-lg">Select a team member to start messaging</p>
                          <p className="text-sm">Communicate directly with your assigned members</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5 text-green-400" />
                    Team Performance Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-500/20 rounded-lg">
                      <span className="text-blue-200">Total Market Research</span>
                      <span className="text-2xl font-bold text-blue-300">{teamStats.marketResearch}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-500/20 rounded-lg">
                      <span className="text-green-200">Total Visits</span>
                      <span className="text-2xl font-bold text-green-300">{teamStats.visits}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-500/20 rounded-lg">
                      <span className="text-purple-200">Total Phone Calls</span>
                      <span className="text-2xl font-bold text-purple-300">{teamStats.phoneCalls}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-orange-500/20 rounded-lg">
                      <span className="text-orange-200">Total Slots</span>
                      <span className="text-2xl font-bold text-orange-300">{teamStats.slots}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Activity className="mr-2 h-5 w-5 text-blue-400" />
                    Member Activity Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["Active", "Pending", "Inactive"].map((status) => {
                      const count = assignedMembers.filter((member) => getMemberStatus(member).status === status).length
                      const percentage =
                        assignedMembers.length > 0 ? Math.round((count / assignedMembers.length) * 100) : 0
                      const colors = {
                        Active: "bg-green-500",
                        Pending: "bg-orange-500",
                        Inactive: "bg-red-500",
                      }
                      return (
                        <div key={status} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-white">{status} Members</span>
                            <span className="text-gray-300">
                              {count} ({percentage}%)
                            </span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-2">
                            <div
                              className={`${colors[status as keyof typeof colors]} h-2 rounded-full transition-all duration-300`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Member Comparison Tab */}
          <TabsContent value="comparison">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <PieChart className="mr-2 h-5 w-5 text-purple-400" />
                  Member Performance Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-white">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="text-left p-3">Member</th>
                        <th className="text-center p-3">Status</th>
                        <th className="text-center p-3">Research</th>
                        <th className="text-center p-3">Visits</th>
                        <th className="text-center p-3">Calls</th>
                        <th className="text-center p-3">Slots</th>
                        <th className="text-center p-3">Submissions</th>
                        <th className="text-center p-3">Performance Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignedMembers.map((member) => {
                        const totals = member.totalStats || { marketResearch: 0, visits: 0, phoneCalls: 0, slots: 0 }
                        const performanceScore = Math.round(
                          (totals.marketResearch + totals.visits + totals.phoneCalls + totals.slots) / 4,
                        )
                        const status = getMemberStatus(member)

                        return (
                          <tr key={member.id} className="border-b border-white/10 hover:bg-white/5">
                            <td className="p-3">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                  {member.fullName
                                    ?.split(" ")
                                    .map((n: string) => n[0])
                                    .join("") || "?"}
                                </div>
                                <span className="font-medium">{member.fullName}</span>
                              </div>
                            </td>
                            <td className="p-3 text-center">
                              <Badge className={`${status.color} text-xs`}>{status.status}</Badge>
                            </td>
                            <td className="p-3 text-center font-bold text-blue-300">{totals.marketResearch}</td>
                            <td className="p-3 text-center font-bold text-green-300">{totals.visits}</td>
                            <td className="p-3 text-center font-bold text-purple-300">{totals.phoneCalls}</td>
                            <td className="p-3 text-center font-bold text-orange-300">{totals.slots}</td>
                            <td className="p-3 text-center">{member.submissionCount || 0}</td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center space-x-2">
                                <span className="font-bold">{performanceScore}</span>
                                <div className="w-16 bg-white/10 rounded-full h-2">
                                  <div
                                    className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full"
                                    style={{ width: `${Math.min(performanceScore, 100)}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Profile Dialog */}
        {selectedMember && (
          <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
            <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-6xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl text-white flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  {selectedMember?.fullName} - Complete Profile & Management
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Member Info & Performance Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-white/5 border-white/20">
                    <CardHeader>
                      <CardTitle className="text-green-400 text-lg">Member Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label className="text-gray-300">Full Name</Label>
                        <p className="text-white font-medium">{selectedMember.fullName}</p>
                      </div>
                      <div>
                        <Label className="text-gray-300">Email</Label>
                        <p className="text-white font-medium">{selectedMember.email}</p>
                      </div>
                      <div>
                        <Label className="text-gray-300">Function</Label>
                        <Badge className="bg-green-500/20 text-green-300 border-green-400/30">
                          {selectedMember.function}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-gray-300">Status</Label>
                        <Badge className={getMemberStatus(selectedMember).color}>
                          {getMemberStatus(selectedMember).status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/5 border-white/20">
                    <CardHeader>
                      <CardTitle className="text-blue-400 text-lg">Total Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-blue-500/20 rounded-lg">
                          <div className="text-2xl font-bold text-blue-300">
                            {selectedMember.totalStats?.marketResearch || 0}
                          </div>
                          <div className="text-sm text-blue-200">Research</div>
                        </div>
                        <div className="text-center p-3 bg-green-500/20 rounded-lg">
                          <div className="text-2xl font-bold text-green-300">
                            {selectedMember.totalStats?.visits || 0}
                          </div>
                          <div className="text-sm text-green-200">Visits</div>
                        </div>
                        <div className="text-center p-3 bg-purple-500/20 rounded-lg">
                          <div className="text-2xl font-bold text-purple-300">
                            {selectedMember.totalStats?.phoneCalls || 0}
                          </div>
                          <div className="text-sm text-purple-200">Calls</div>
                        </div>
                        <div className="text-center p-3 bg-orange-500/20 rounded-lg">
                          <div className="text-2xl font-bold text-orange-300">
                            {selectedMember.totalStats?.slots || 0}
                          </div>
                          <div className="text-sm text-orange-200">Slots</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Daily Submissions Management */}
                <Card className="bg-white/5 border-white/20">
                  <CardHeader>
                    <CardTitle className="text-purple-400 text-lg flex items-center justify-between">
                      Daily Submissions Management
                      <Badge className="bg-purple-500/20 text-purple-300">
                        {selectedMember.dailySubmissions?.length || 0} submissions
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {selectedMember.dailySubmissions?.length > 0 ? (
                        selectedMember.dailySubmissions.map((submission: any, index: number) => (
                          <div key={index} className="border border-white/20 rounded-lg p-4 hover:bg-white/5">
                            <div className="flex justify-between items-center mb-3">
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-blue-400" />
                                <span className="text-white font-medium">{submission.date}</span>
                                {submission.lastEditedBy && (
                                  <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-400/30 text-xs">
                                    Edited by {submission.lastEditedBy}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex space-x-2">
                                {editingSubmission === `${selectedMember.email}-${index}` ? (
                                  <Button
                                    size="sm"
                                    onClick={() => handleEditSubmission(selectedMember.email, index)}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <Save className="mr-1 h-3 w-3" />
                                    Save
                                  </Button>
                                ) : (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setEditingSubmission(`${selectedMember.email}-${index}`)
                                        setSubmissionEditData(submission)
                                      }}
                                      className="border-white/20 text-white hover:bg-white/10"
                                    >
                                      <Edit className="mr-1 h-3 w-3" />
                                      Edit
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleDeleteSubmission(selectedMember.email, index)}
                                      className="bg-red-600 hover:bg-red-700"
                                    >
                                      <Trash2 className="mr-1 h-3 w-3" />
                                      Delete
                                    </Button>
                                  </>
                                )}
                              </div>
                            </div>

                            {editingSubmission === `${selectedMember.email}-${index}` ? (
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div>
                                  <Label className="text-gray-300 flex items-center">
                                    <Target className="mr-1 h-3 w-3" />
                                    Research
                                  </Label>
                                  <Input
                                    type="number"
                                    value={submissionEditData.marketResearch || ""}
                                    onChange={(e) =>
                                      setSubmissionEditData({
                                        ...submissionEditData,
                                        marketResearch: e.target.value,
                                      })
                                    }
                                    className="bg-white/10 border-white/20 text-white"
                                  />
                                </div>
                                <div>
                                  <Label className="text-gray-300 flex items-center">
                                    <MapPin className="mr-1 h-3 w-3" />
                                    Visits
                                  </Label>
                                  <Input
                                    type="number"
                                    value={submissionEditData.visits || ""}
                                    onChange={(e) =>
                                      setSubmissionEditData({
                                        ...submissionEditData,
                                        visits: e.target.value,
                                      })
                                    }
                                    className="bg-white/10 border-white/20 text-white"
                                  />
                                </div>
                                <div>
                                  <Label className="text-gray-300 flex items-center">
                                    <Phone className="mr-1 h-3 w-3" />
                                    Calls
                                  </Label>
                                  <Input
                                    type="number"
                                    value={submissionEditData.phoneCalls || ""}
                                    onChange={(e) =>
                                      setSubmissionEditData({
                                        ...submissionEditData,
                                        phoneCalls: e.target.value,
                                      })
                                    }
                                    className="bg-white/10 border-white/20 text-white"
                                  />
                                </div>
                                <div>
                                  <Label className="text-gray-300 flex items-center">
                                    <CheckCircle className="mr-1 h-3 w-3" />
                                    Slots
                                  </Label>
                                  <Input
                                    type="number"
                                    value={submissionEditData.slots || ""}
                                    onChange={(e) =>
                                      setSubmissionEditData({
                                        ...submissionEditData,
                                        slots: e.target.value,
                                      })
                                    }
                                    className="bg-white/10 border-white/20 text-white"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="text-center p-3 bg-blue-500/20 rounded">
                                  <div className="text-lg font-bold text-blue-300">
                                    {submission.marketResearch || 0}
                                  </div>
                                  <div className="text-xs text-blue-200">Research</div>
                                </div>
                                <div className="text-center p-3 bg-green-500/20 rounded">
                                  <div className="text-lg font-bold text-green-300">{submission.visits || 0}</div>
                                  <div className="text-xs text-green-200">Visits</div>
                                </div>
                                <div className="text-center p-3 bg-purple-500/20 rounded">
                                  <div className="text-lg font-bold text-purple-300">{submission.phoneCalls || 0}</div>
                                  <div className="text-xs text-purple-200">Calls</div>
                                </div>
                                <div className="text-center p-3 bg-orange-500/20 rounded">
                                  <div className="text-lg font-bold text-orange-300">{submission.slots || 0}</div>
                                  <div className="text-xs text-orange-200">Slots</div>
                                </div>
                              </div>
                            )}

                            {submission.comments && (
                              <div className="mt-3 p-3 bg-white/5 rounded border border-white/10">
                                <Label className="text-gray-300 text-sm">Comments:</Label>
                                <p className="text-gray-200 text-sm mt-1">{submission.comments}</p>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-400">
                          <AlertCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p>No submissions yet</p>
                          <p className="text-sm">Member hasn't submitted any daily reports</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Notes Section */}
                <Card className="bg-white/5 border-white/20">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-orange-400 text-lg">Notes & Feedback</CardTitle>
                      {editingNotes === selectedMember.id ? (
                        <Button
                          size="sm"
                          onClick={() => handleSaveNotes(selectedMember.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Save className="mr-1 h-3 w-3" />
                          Save Notes
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingNotes(selectedMember.id)
                            setNotes(selectedMember.notes || "")
                          }}
                          className="border-white/20 text-white hover:bg-white/10"
                        >
                          <Edit className="mr-1 h-3 w-3" />
                          Edit Notes
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {editingNotes === selectedMember.id ? (
                      <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add notes about this member's performance, goals, feedback, areas for improvement..."
                        className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                        rows={6}
                      />
                    ) : (
                      <div className="p-4 bg-white/5 rounded-lg border border-white/20 min-h-[100px]">
                        <p className="text-gray-300">
                          {selectedMember.notes ||
                            "No notes added yet. Click 'Edit Notes' to add feedback and observations about this team member."}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
