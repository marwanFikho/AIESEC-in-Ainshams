"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import {
  Clock,
  Users,
  Shield,
  Settings,
  UserPlus,
  Mail,
  LogOut,
  Github,
  Edit,
  Trash2,
  User,
  Star,
  Bug,
  RefreshCw,
  FolderSyncIcon as Sync,
  Zap,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useRouter } from "next/navigation"

type MessageType = {
  type: "success" | "error"
  text: string
}

export default function AdminPage() {
  const [message, setMessage] = useState<MessageType | null>(null)
  const [users, setUsers] = useState<any[]>([])
  const [pendingUsers, setPendingUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("")
  const [inviteFunction, setInviteFunction] = useState("")
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [editingUser, setEditingUser] = useState<any>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const [debugDialogOpen, setDebugDialogOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if user is admin
    const userData = localStorage.getItem("internal_user")
    if (!userData) {
      router.push("/internal")
      return
    }

    const user = JSON.parse(userData)
    if (user.role !== "Admin") {
      router.push("/internal")
      return
    }

    setCurrentUser(user)
    fetchUsers()
  }, [router])

  useEffect(() => {
    // Auto-refresh data every 15 seconds for real-time updates
    const interval = setInterval(() => {
      fetchUsers()
    }, 15000)

    return () => clearInterval(interval)
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      console.log("Fetching users...")

      const response = await fetch("/api/internal/admin/users", {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("Fetched users data:", data)

        setUsers(data.users || [])
        setPendingUsers(data.pending || [])

        console.log(`Loaded ${data.users?.length || 0} total users, ${data.pending?.length || 0} pending`)

        // Show success message if new pending users found
        if (data.pending?.length > 0 && pendingUsers.length === 0) {
          setMessage({ type: "success", text: `Found ${data.pending.length} new pending approval(s)!` })
        }
      } else {
        console.error("Failed to fetch users:", response.status)
        setMessage({ type: "error", text: "Failed to fetch users" })
      }
    } catch (error) {
      console.error("Failed to fetch users:", error)
      setMessage({ type: "error", text: "Failed to connect to server" })
    } finally {
      setLoading(false)
    }
  }

  const syncAssignments = async () => {
    try {
      setSyncing(true)
      const response = await fetch("/api/internal/sync/assignments", {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        setMessage({ type: "success", text: "All assignments synced successfully!" })
        fetchUsers() // Refresh data after sync
      } else {
        setMessage({ type: "error", text: "Failed to sync assignments" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to sync assignments" })
    } finally {
      setSyncing(false)
    }
  }

  const emergencyFix = async () => {
    try {
      setSyncing(true)
      const response = await fetch("/api/internal/admin/force-fix-assignments", {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        setMessage({ type: "success", text: `🚨 EMERGENCY FIX COMPLETE! ${data.message}` })
        fetchUsers() // Refresh data after emergency fix
      } else {
        setMessage({ type: "error", text: "Emergency fix failed" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Emergency fix failed" })
    } finally {
      setSyncing(false)
    }
  }

  const debugRedis = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/internal/debug/redis-keys")
      if (response.ok) {
        const data = await response.json()
        setDebugInfo(data)
        setDebugDialogOpen(true)
      } else {
        setMessage({ type: "error", text: "Failed to debug Redis" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to debug Redis" })
    } finally {
      setLoading(false)
    }
  }

  const handleInvite = async () => {
    if (!inviteEmail || !inviteRole) {
      setMessage({ type: "error", text: "Please fill in all required fields" })
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/internal/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail,
          role: inviteRole,
          function: inviteFunction,
        }),
      })

      const result = await response.json()
      if (response.ok) {
        setMessage({ type: "success", text: result.message })
        setInviteEmail("")
        setInviteRole("")
        setInviteFunction("")
        // Refresh data immediately after invite
        setTimeout(fetchUsers, 1000)
      } else {
        setMessage({ type: "error", text: result.error })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to send invite" })
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (email: string) => {
    setLoading(true)
    try {
      const response = await fetch("/api/internal/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      const result = await response.json()
      if (response.ok) {
        setMessage({ type: "success", text: result.message })
        // Refresh data immediately after approval
        setTimeout(fetchUsers, 1000)
      } else {
        setMessage({ type: "error", text: result.error })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to approve user" })
    } finally {
      setLoading(false)
    }
  }

  const handleEditUser = async (userData: any) => {
    setLoading(true)
    try {
      const response = await fetch("/api/internal/admin/edit-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: editingUser.email,
          userData: userData,
        }),
      })

      const result = await response.json()
      if (response.ok) {
        setMessage({ type: "success", text: result.message })
        setEditDialogOpen(false)
        setEditingUser(null)
        // Refresh data immediately after edit
        setTimeout(fetchUsers, 1000)
      } else {
        setMessage({ type: "error", text: result.error })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to update user" })
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveUser = async (email: string) => {
    if (!confirm("Are you sure you want to remove this user? This will also update all assignments.")) return

    setLoading(true)
    try {
      const response = await fetch("/api/internal/admin/remove-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      const result = await response.json()
      if (response.ok) {
        setMessage({ type: "success", text: result.message })
        // Refresh data immediately after removal
        setTimeout(fetchUsers, 1000)
      } else {
        setMessage({ type: "error", text: result.error })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to remove user" })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("internal_user")
    router.push("/internal")
  }

  // Calculate statistics from the actual user data
  const activeUsers = users.filter((user) => user.approved)
  const ebMembers = users.filter((user) => user.role === "EB" && user.approved)
  const members = users.filter((user) => user.role === "Member" && user.approved)
  const mms = users.filter((user) => user.role === "MM" && user.approved)
  const admins = users.filter((user) => user.role === "Admin" && user.approved)

  // Get unique functions
  const allFunctions = [...new Set(users.filter((user) => user.function).map((user) => user.function))]

  const UserManagementDialog = ({ title, userList, icon: Icon }: any) => (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white cursor-pointer hover:bg-white/15 transition-all transform hover:scale-105">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-200">{title}</CardTitle>
            <Icon className="h-6 w-6 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{userList.length}</div>
            <p className="text-xs text-blue-300 mt-1">Click to manage</p>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {title} ({userList.length})
          </DialogTitle>
          <DialogDescription>Manage {title.toLowerCase()} - edit or remove users</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {userList.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No {title.toLowerCase()} found</div>
          ) : (
            userList.map((user: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 border-2 rounded-lg hover:bg-gray-50">
                <div className="space-y-2">
                  <div className="font-semibold text-lg">{user.fullName}</div>
                  <div className="text-sm text-gray-600">{user.email}</div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="font-medium">
                      {user.role === "MM" ? "Middle Manager" : user.role}
                    </Badge>
                    {user.function && (
                      <Badge variant="outline" className="font-medium">
                        {user.function}
                      </Badge>
                    )}
                    {user.assignedMM && (
                      <Badge variant="outline" className="text-green-700 bg-green-50">
                        MM: {user.assignedMM}
                      </Badge>
                    )}
                    {user.assignedVP && (
                      <Badge variant="outline" className="text-purple-700 bg-purple-50">
                        VP: {user.assignedVP}
                      </Badge>
                    )}
                    {user.memberCount && (
                      <Badge variant="outline" className="text-blue-700 bg-blue-50">
                        {user.memberCount} Members
                      </Badge>
                    )}
                    {user.mmCount && (
                      <Badge variant="outline" className="text-purple-700 bg-purple-50">
                        {user.mmCount} MMs
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingUser(user)
                      setEditDialogOpen(true)
                    }}
                    className="border-blue-500 text-blue-600 hover:bg-blue-50"
                  >
                    <Edit className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveUser(user.email)}
                    className="border-red-500 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
              <Github className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-blue-200">AIESEC Internal Tool - Real-time Sync</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3">
              <span className="text-white font-medium">Welcome, {currentUser?.fullName || "Admin"}</span>
            </div>
            <Button
              onClick={syncAssignments}
              disabled={syncing}
              variant="outline"
              className="bg-green-600/20 border-green-500/30 text-green-200 hover:bg-green-600/30"
            >
              <Sync className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync All"}
            </Button>
            <Button
              onClick={emergencyFix}
              disabled={syncing}
              variant="outline"
              className="bg-red-600/20 border-red-500/30 text-red-200 hover:bg-red-600/30"
            >
              <Zap className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Fixing..." : "Emergency Fix"}
            </Button>
            <Button
              onClick={debugRedis}
              disabled={loading}
              variant="outline"
              className="bg-red-600/20 border-red-500/30 text-red-200 hover:bg-red-600/30"
            >
              <Bug className="mr-2 h-4 w-4" />
              Debug Redis
            </Button>
            <Button
              onClick={fetchUsers}
              disabled={loading}
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Syncing..." : "Sync Now"}
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Debug Dialog */}
        <Dialog open={debugDialogOpen} onOpenChange={setDebugDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Redis Debug Information</DialogTitle>
              <DialogDescription>All Redis keys and data structures</DialogDescription>
            </DialogHeader>
            {debugInfo && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold">All Keys ({debugInfo.allKeys?.length || 0})</h3>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                    {JSON.stringify(debugInfo.allKeys, null, 2)}
                  </pre>
                </div>
                <div>
                  <h3 className="font-semibold">User-Related Keys</h3>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                    {JSON.stringify(debugInfo.userRelatedKeys, null, 2)}
                  </pre>
                </div>
                <div>
                  <h3 className="font-semibold">Hash Data</h3>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                    {JSON.stringify(debugInfo.hashData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Status Message */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-xl ${
              message.type === "success"
                ? "bg-green-500/20 border border-green-500/30 text-green-100"
                : "bg-red-500/20 border border-red-500/30 text-red-100"
            }`}
          >
            {message.text}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMessage(null)}
              className="ml-2 text-white hover:bg-white/10"
            >
              ×
            </Button>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          <Card
            className={`bg-white/10 backdrop-blur-sm border-white/20 text-white ${pendingUsers.length > 0 ? "ring-2 ring-yellow-400 animate-pulse" : ""}`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-200">Pending Approvals</CardTitle>
              <Clock className="h-6 w-6 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{pendingUsers.length}</div>
              {pendingUsers.length > 0 && <p className="text-xs text-yellow-300 mt-1">Needs attention!</p>}
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-200">Active Users</CardTitle>
              <Users className="h-6 w-6 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{activeUsers.length}</div>
              <p className="text-xs text-green-300 mt-1">Total active</p>
            </CardContent>
          </Card>

          <UserManagementDialog title="EB Members" userList={ebMembers} icon={Shield} />

          <UserManagementDialog title="Members" userList={members} icon={User} />

          <UserManagementDialog title="Middle Managers" userList={mms} icon={Star} />

          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-200">Functions</CardTitle>
              <Settings className="h-6 w-6 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{allFunctions.length}</div>
              <p className="text-xs text-purple-300 mt-1">{allFunctions.join(", ")}</p>
            </CardContent>
          </Card>
        </div>

        {/* Edit User Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>Update user information</DialogDescription>
            </DialogHeader>
            {editingUser && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input
                    value={editingUser.fullName || ""}
                    onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={editingUser.email || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={editingUser.role || ""}
                    onValueChange={(value) => setEditingUser({ ...editingUser, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="EB">Executive Board (VP)</SelectItem>
                      <SelectItem value="MM">Middle Manager</SelectItem>
                      <SelectItem value="Member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(editingUser.role === "MM" || editingUser.role === "Member") && (
                  <div className="space-y-2">
                    <Label>Function</Label>
                    <Select
                      value={editingUser.function || ""}
                      onValueChange={(value) => setEditingUser({ ...editingUser, function: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IGV">IGV</SelectItem>
                        <SelectItem value="IGT">IGT</SelectItem>
                        <SelectItem value="B2B">B2B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleEditUser(editingUser)}>Save Changes</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Main Content */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="bg-white/10 backdrop-blur-sm border-white/20">
            <TabsTrigger
              value="pending"
              className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-blue-200"
            >
              <Clock className="mr-2 h-4 w-4" />
              Pending Approvals ({pendingUsers.length})
            </TabsTrigger>
            <TabsTrigger
              value="active"
              className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-blue-200"
            >
              <Users className="mr-2 h-4 w-4" />
              Active Users ({activeUsers.length})
            </TabsTrigger>
            <TabsTrigger
              value="invite"
              className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-blue-200"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Invite Users
            </TabsTrigger>
          </TabsList>

          {/* Pending Approvals Tab */}
          <TabsContent value="pending">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-xl">Pending User Approvals</CardTitle>
                <CardDescription className="text-blue-200">
                  Users waiting for approval - Auto-refreshes every 15 seconds
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingUsers.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="mx-auto h-16 w-16 text-blue-300 mb-4" />
                    <p className="text-blue-200 text-lg">No pending approvals</p>
                    <p className="text-blue-300 text-sm mt-2">New signups will appear here automatically</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingUsers.map((user, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
                      >
                        <div>
                          <div className="font-medium text-white">{user.fullName}</div>
                          <div className="text-sm text-blue-200 flex items-center space-x-2">
                            <span>{user.email}</span>
                            <Badge variant="outline" className="border-white/20 text-blue-200">
                              {user.role === "MM" ? "Middle Manager" : user.role}
                            </Badge>
                            {user.function && (
                              <Badge variant="outline" className="border-white/20 text-blue-200">
                                {user.function}
                              </Badge>
                            )}
                          </div>
                          {user.createdAt && (
                            <div className="text-xs text-blue-300 mt-1">
                              Requested: {new Date(user.createdAt).toLocaleString()}
                            </div>
                          )}
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(user.email)}
                          disabled={loading}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          {loading ? "Approving..." : "Approve"}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Active Users Tab */}
          <TabsContent value="active">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-xl">Active Users ({activeUsers.length})</CardTitle>
                <CardDescription className="text-blue-200">All approved and active users in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activeUsers.map((user, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                    >
                      <div>
                        <div className="font-medium text-white">{user.fullName}</div>
                        <div className="text-sm text-blue-200 flex items-center space-x-2">
                          <span>{user.email}</span>
                          <Badge
                            variant="outline"
                            className={`border-white/20 ${
                              user.role === "Admin"
                                ? "text-yellow-300"
                                : user.role === "EB"
                                  ? "text-blue-300"
                                  : user.role === "MM"
                                    ? "text-green-300"
                                    : "text-gray-300"
                            }`}
                          >
                            {user.role === "MM" ? "Middle Manager" : user.role}
                          </Badge>
                          {user.function && (
                            <Badge variant="outline" className="border-white/20 text-purple-300">
                              {user.function}
                            </Badge>
                          )}
                          {user.assignedMM && (
                            <Badge variant="outline" className="border-white/20 text-green-300">
                              MM: {user.assignedMM}
                            </Badge>
                          )}
                          {user.assignedVP && (
                            <Badge variant="outline" className="border-white/20 text-blue-300">
                              VP: {user.assignedVP}
                            </Badge>
                          )}
                          {user.mmCount && (
                            <Badge variant="outline" className="border-white/20 text-purple-300">
                              {user.mmCount} MMs
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Badge className="bg-green-600/20 text-green-300 border-green-600/30">Active</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Invite Users Tab */}
          <TabsContent value="invite">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-xl">Invite New Users</CardTitle>
                <CardDescription className="text-blue-200">Send invitations to new team members</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-white">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      placeholder="Enter email address"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-blue-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role" className="text-white">
                      Role
                    </Label>
                    <Select value={inviteRole} onValueChange={setInviteRole}>
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="EB">Executive Board (VP)</SelectItem>
                        <SelectItem value="MM">Middle Manager</SelectItem>
                        <SelectItem value="Member">Member</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {(inviteRole === "MM" || inviteRole === "Member") && (
                    <div className="space-y-2">
                      <Label htmlFor="function" className="text-white">
                        Function
                      </Label>
                      <Select value={inviteFunction} onValueChange={setInviteFunction}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder="Select function" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="IGV">IGV (Incoming Global Volunteer)</SelectItem>
                          <SelectItem value="IGT">IGT (Incoming Global Talent)</SelectItem>
                          <SelectItem value="B2B">B2B (Business to Business)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <Button
                    onClick={handleInvite}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    {loading ? "Sending..." : "Send Invitation"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
