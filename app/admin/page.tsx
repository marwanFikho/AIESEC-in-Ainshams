"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Navigation } from "@/components/navigation"
import {
  Shield,
  Upload,
  Save,
  Eye,
  Trash2,
  Copy,
  CheckCircle,
  AlertCircle,
  Info,
  Edit,
  Plus,
  RefreshCw,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Opportunity {
  id: string
  opportunity_name: string
  product: "Global Volunteer" | "Global Talent" | "Global Teacher"
  host_mc: string
  host_lc: string
  remaining_slots: number
  link: string
  last_updated: string
  image?: string
  description?: string
}

const EXTRACTION_SCRIPT = `// AIESEC Opportunities Extractor Script - Updated
// This script extracts opportunities from the AIESEC portal
// It works with both table-based and card-based layouts

// Function to extract data from table cells in a row
function extractTableRowData(row) {
  const cells = row.querySelectorAll('td');
  if (cells.length < 3) return null;
  
  const getName = () => {
    const nameLink = cells[0]?.querySelector('a');
    if (nameLink) {
      return {
        name: nameLink.textContent?.trim() || 'Unnamed Opportunity',
        link: nameLink.href || ''
      };
    }
    return {
      name: cells[0]?.textContent?.trim() || 'Unnamed Opportunity',
      link: ''
    };
  };
  
  const { name, link } = getName();
  
  const findLink = () => {
    if (link) return link;
    for (const cell of cells) {
      const linkElement = cell.querySelector('a');
      if (linkElement && linkElement.href) {
        return linkElement.href;
      }
    }
    return '';
  };
  
  return {
    id: 'opp-' + Math.random().toString(36).substring(2, 9),
    opportunity_name: name,
    product: cells[1]?.textContent?.trim() || '',
    host_mc: cells[2]?.textContent?.trim() || 'Egypt',
    host_lc: cells[3]?.textContent?.trim() || 'Cairo',
    remaining_slots: parseInt(cells[4]?.textContent?.trim() || '0') || 1,
    link: findLink(),
    last_updated: new Date().toISOString()
  };
}

// Main function to extract opportunities
function extractOpportunities() {
  console.log('Starting AIESEC opportunity extraction...');
  
  const tables = document.querySelectorAll('table');
  console.log(\`Found \${tables.length} tables on the page\`);
  
  let opportunities = [];
  
  for (const table of tables) {
    const rows = table.querySelectorAll('tr');
    console.log(\`Table has \${rows.length} rows\`);
    
    if (rows.length <= 1) continue;
    
    const tableOpps = [];
    for (let i = 1; i < rows.length; i++) {
      const oppData = extractTableRowData(rows[i]);
      if (oppData) tableOpps.push(oppData);
    }
    
    if (tableOpps.length > 0) {
      console.log(\`Extracted \${tableOpps.length} opportunities from table\`);
      opportunities = tableOpps;
      break;
    }
  }
  
  if (opportunities.length === 0) {
    console.log('No data found in tables, trying card-based layout...');
    
    const cardSelectors = [
      '.opportunity-card', 
      '.opportunities-result-item',
      '.opportunity',
      '.opp-item', 
      '.item',
      '.card'
    ];
    
    for (const selector of cardSelectors) {
      const cards = document.querySelectorAll(selector);
      console.log(\`Found \${cards.length} items with selector \${selector}\`);
      
      if (cards.length > 0) {
        opportunities = Array.from(cards).map(card => {
          const title = card.querySelector('.title, .name, h3, .card-title')?.textContent?.trim() || 'Unnamed Opportunity';
          const product = card.querySelector('.product, .category, .type, .programme')?.textContent?.trim() || '';
          const country = card.querySelector('.country, .host-mc, .location .country')?.textContent?.trim() || 'Egypt';
          const city = card.querySelector('.city, .lc, .location .city')?.textContent?.trim() || 'Cairo';
          const slotsText = card.querySelector('.slots, .openings, .remaining')?.textContent?.trim() || '0';
          const slots = parseInt(slotsText.match(/\\d+/)?.[0] || '0') || 1;
          
          let link = '';
          const linkElement = card.querySelector('a');
          if (linkElement && linkElement.href) {
            link = linkElement.href;
          }
          
          return {
            id: 'opp-' + Math.random().toString(36).substring(2, 9),
            opportunity_name: title,
            product: product,
            host_mc: country,
            host_lc: city,
            remaining_slots: slots,
            link: link,
            last_updated: new Date().toISOString()
          };
        });
        break;
      }
    }
  }
  
  console.log(\`Found \${opportunities.length} total opportunities\`);
  
  if (opportunities.length === 0) {
    alert('No opportunities found. Try running the script on the AIESEC opportunities page.');
    return;
  }
  
  opportunities = opportunities.filter(opp => 
    opp.opportunity_name && 
    opp.opportunity_name !== 'Unnamed Opportunity' &&
    opp.opportunity_name.length > 1
  );
  
  const jsonStr = JSON.stringify(opportunities);
  copy(jsonStr);
  console.log(jsonStr);
  alert(\`Successfully extracted and copied \${opportunities.length} opportunities to clipboard!\`);
  
  return opportunities;
}

// Execute the function
extractOpportunities();`

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [importData, setImportData] = useState("")
  const [isImporting, setIsImporting] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [lastRefreshed, setLastRefreshed] = useState<string>("N/A")
  const [testMode, setTestMode] = useState(false)
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle")
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle")
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const router = useRouter()

  const [pendingOpportunities, setPendingOpportunities] = useState<Opportunity[]>([])
  const [showReviewModal, setShowReviewModal] = useState(false)

  useEffect(() => {
    // Check if already authenticated
    const authStatus = localStorage.getItem("admin_authenticated")
    if (authStatus === "true") {
      setIsAuthenticated(true)
      fetchOpportunities()
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (username === "admin" && password === "admin") {
      setIsAuthenticated(true)
      localStorage.setItem("admin_authenticated", "true")
      fetchOpportunities()
    } else {
      alert("Invalid credentials. Use admin/admin")
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem("admin_authenticated")
    router.push("/")
  }

  const fetchOpportunities = async () => {
    try {
      const response = await fetch("/api/admin/opportunities")
      if (response.ok) {
        const data = await response.json()
        setOpportunities(data)
        setLastRefreshed(new Date().toLocaleString())
      }
    } catch (error) {
      console.error("Failed to fetch opportunities:", error)
    }
  }

  const handleClearAllOpportunities = async () => {
    if (!confirm("Are you sure you want to delete ALL opportunities? This action cannot be undone.")) {
      return
    }

    setIsClearing(true)
    try {
      const response = await fetch("/api/admin/clear-opportunities", {
        method: "POST",
      })

      if (response.ok) {
        setOpportunities([])
        alert("All opportunities have been cleared successfully!")
        fetchOpportunities()
      } else {
        alert("Failed to clear opportunities")
      }
    } catch (error) {
      console.error("Failed to clear opportunities:", error)
      alert("Failed to clear opportunities")
    } finally {
      setIsClearing(false)
    }
  }

  const handleCopyExtractionScript = async () => {
    try {
      await navigator.clipboard.writeText(EXTRACTION_SCRIPT)
      setCopyStatus("copied")
      setTimeout(() => setCopyStatus("idle"), 2000)
    } catch (error) {
      console.error("Failed to copy script:", error)
      // Fallback for older browsers
      const textArea = document.createElement("textarea")
      textArea.value = EXTRACTION_SCRIPT
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      setCopyStatus("copied")
      setTimeout(() => setCopyStatus("idle"), 2000)
    }
  }

  const handleImportData = async () => {
    if (!importData.trim()) return

    setIsImporting(true)
    setImportStatus("idle")

    try {
      const parsedData = JSON.parse(importData)
      const opportunities = Array.isArray(parsedData) ? parsedData : [parsedData]

      // Process and validate opportunities
      const processedOpportunities = opportunities.map((opp, index) => ({
        id: opp.id || `temp_${Date.now()}_${index}`,
        opportunity_name: opp.opportunity_name || opp.name || `Opportunity ${index + 1}`,
        product: opp.product || "Global Volunteer",
        host_mc: opp.host_mc || "Egypt",
        host_lc: opp.host_lc || "Cairo",
        remaining_slots: Number.parseInt(opp.remaining_slots?.toString() || "1") || 1,
        link: opp.link || "",
        last_updated: opp.last_updated || new Date().toISOString(),
        image: opp.image || "",
        description: opp.description || "",
      }))

      // Set pending opportunities for review
      setPendingOpportunities(processedOpportunities)
      setImportData("")
      setShowImportModal(false)
      setShowReviewModal(true)
      setImportStatus("success")
      setTimeout(() => setImportStatus("idle"), 3000)
    } catch (error) {
      console.error("Import failed:", error)
      setImportStatus("error")
    } finally {
      setIsImporting(false)
    }
  }

  const handleConfirmImport = async () => {
    try {
      const response = await fetch("/api/admin/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunities: pendingOpportunities }),
      })

      if (response.ok) {
        setOpportunities((prev) => [...prev, ...pendingOpportunities])
        setPendingOpportunities([])
        setShowReviewModal(false)
        alert(`Successfully imported ${pendingOpportunities.length} opportunities!`)
        fetchOpportunities()
      }
    } catch (error) {
      console.error("Failed to save opportunities:", error)
      alert("Failed to save opportunities")
    }
  }

  const handleSaveToProjects = async () => {
    try {
      const response = await fetch("/api/admin/save-to-projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunities }),
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Successfully saved ${result.saved} opportunities to Projects page!`)
      }
    } catch (error) {
      console.error("Failed to save to projects:", error)
      alert("Failed to save opportunities")
    }
  }

  const handleDeleteOpportunity = async (id: string) => {
    if (!confirm("Are you sure you want to delete this opportunity?")) return

    try {
      const response = await fetch(`/api/admin/opportunities/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchOpportunities()
      }
    } catch (error) {
      console.error("Failed to delete opportunity:", error)
    }
  }

  const handleEditOpportunity = (opportunity: Opportunity) => {
    setEditingOpportunity(opportunity)
    setShowEditModal(true)
  }

  const handleSaveEdit = async () => {
    if (!editingOpportunity) return

    try {
      const response = await fetch(`/api/admin/opportunities/${editingOpportunity.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingOpportunity),
      })

      if (response.ok) {
        setShowEditModal(false)
        setEditingOpportunity(null)
        fetchOpportunities()
        alert("Opportunity updated successfully!")
      }
    } catch (error) {
      console.error("Failed to update opportunity:", error)
      alert("Failed to update opportunity")
    }
  }

  const getProductColor = (product: string) => {
    switch (product) {
      case "Global Volunteer":
        return "bg-blue-100 text-blue-700"
      case "Global Talent":
        return "bg-green-100 text-green-700"
      case "Global Teacher":
        return "bg-purple-100 text-purple-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getSlotsColor = (slots: number) => {
    if (slots >= 10) return "bg-green-500 text-white"
    if (slots >= 5) return "bg-yellow-500 text-white"
    if (slots >= 1) return "bg-orange-500 text-white"
    return "bg-red-500 text-white"
  }

  // Group opportunities by product type
  const groupedOpportunities = opportunities.reduce(
    (acc, opp) => {
      const product = opp.product || "Other"
      if (!acc[product]) acc[product] = []
      acc[product].push(opp)
      return acc
    },
    {} as Record<string, Opportunity[]>,
  )

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <Card className="w-96 shadow-2xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600">
                  Login
                </Button>
                <p className="text-sm text-gray-500 text-center">Demo credentials: admin / admin</p>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Navigation />

      <div className="pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-gray-600">Manage AIESEC opportunities and projects</p>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={handleClearAllOpportunities}
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                disabled={isClearing}
              >
                {isClearing ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                Clear All Data
              </Button>
              <Button onClick={handleLogout} variant="outline">
                Logout
              </Button>
            </div>
          </div>

          {/* Status Messages */}
          {importStatus === "success" && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-green-100 border border-green-200 rounded-lg flex items-center"
            >
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-green-800">
                Data imported successfully! Please review before saving to database.
              </span>
            </motion.div>
          )}

          {importStatus === "error" && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-100 border border-red-200 rounded-lg flex items-center"
            >
              <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
              <span className="text-red-800">Failed to import opportunities. Please check your JSON format.</span>
            </motion.div>
          )}

          {copyStatus === "copied" && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-blue-100 border border-blue-200 rounded-lg flex items-center"
            >
              <CheckCircle className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-blue-800">Extraction script copied to clipboard!</span>
            </motion.div>
          )}

          <Tabs defaultValue="import" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="import">Import Opportunities</TabsTrigger>
              <TabsTrigger value="manage">Manage Projects</TabsTrigger>
              <TabsTrigger value="country">Country Projects</TabsTrigger>
            </TabsList>

            <TabsContent value="import" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Upload className="mr-2 h-5 w-5" />
                    Import AIESEC Opportunities
                  </CardTitle>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• Import opportunities from the AIESEC Global Portal.</p>
                    <p>• Review and edit imported opportunities in the "Manage Projects" tab.</p>
                    <p>• Save approved opportunities to appear on the Projects page.</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Action Buttons */}
                    <div className="flex space-x-4">
                      <Button variant="outline" onClick={() => setShowImportModal(true)}>
                        <Upload className="mr-2 h-4 w-4" />
                        Import Data Manually
                      </Button>

                      <Button variant="outline" onClick={handleCopyExtractionScript}>
                        <Copy className="mr-2 h-4 w-4" />
                        {copyStatus === "copied" ? "Copied!" : "Copy Extraction Script"}
                      </Button>
                    </div>

                    {/* Instructions */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start space-x-2">
                        <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="space-y-2">
                          <h4 className="font-medium text-blue-900">How to import opportunities:</h4>
                          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                            <li>Visit the AIESEC Opportunities Portal</li>
                            <li>Copy the extraction script using the button above</li>
                            <li>Run the script in your browser console</li>
                            <li>Import the data using "Import Data Manually"</li>
                            <li>Review and edit opportunities in "Manage Projects"</li>
                            <li>Save approved opportunities to the Projects page</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="manage" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Edit className="mr-2 h-5 w-5" />
                      Manage Opportunities
                    </div>
                    <Button onClick={handleSaveToProjects} className="bg-green-600 hover:bg-green-700 text-white">
                      <Save className="mr-2 h-4 w-4" />
                      Save to Projects Page
                    </Button>
                  </CardTitle>
                  <div className="text-sm text-gray-600">
                    Edit, manage, and organize your imported opportunities before publishing them.
                  </div>
                </CardHeader>
                <CardContent>
                  {opportunities.length === 0 ? (
                    <div className="text-center py-16">
                      <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No opportunities imported yet</h3>
                      <p className="text-gray-500 mb-6">Import opportunities from the AIESEC portal to get started.</p>
                      <Button onClick={() => setShowImportModal(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Import Opportunities
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Summary Stats */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">{opportunities.length}</div>
                          <div className="text-sm text-blue-800">Total Opportunities</div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            {groupedOpportunities["Global Volunteer"]?.length || 0}
                          </div>
                          <div className="text-sm text-green-800">Global Volunteer</div>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg">
                          <div className="text-2xl font-bold text-purple-600">
                            {groupedOpportunities["Global Talent"]?.length || 0}
                          </div>
                          <div className="text-sm text-purple-800">Global Talent</div>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <div className="text-2xl font-bold text-orange-600">
                            {groupedOpportunities["Global Teacher"]?.length || 0}
                          </div>
                          <div className="text-sm text-orange-800">Global Teacher</div>
                        </div>
                      </div>

                      {/* Opportunities Table */}
                      <div className="bg-white rounded-lg shadow overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Opportunity Name</TableHead>
                              <TableHead>Product</TableHead>
                              <TableHead>Host MC</TableHead>
                              <TableHead>Host LC</TableHead>
                              <TableHead>Remaining Slots</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {opportunities.map((opportunity) => (
                              <TableRow key={opportunity.id}>
                                <TableCell className="font-medium max-w-xs">
                                  <div className="truncate" title={opportunity.opportunity_name}>
                                    {opportunity.opportunity_name}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge className={getProductColor(opportunity.product)}>{opportunity.product}</Badge>
                                </TableCell>
                                <TableCell>{opportunity.host_mc}</TableCell>
                                <TableCell>{opportunity.host_lc}</TableCell>
                                <TableCell>
                                  <Badge
                                    className={`${getSlotsColor(opportunity.remaining_slots)} rounded-full w-8 h-8 flex items-center justify-center`}
                                  >
                                    {opportunity.remaining_slots}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <div className="flex space-x-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleEditOpportunity(opportunity)}
                                    >
                                      <Edit className="h-4 w-4 mr-1" />
                                      Edit
                                    </Button>
                                    {opportunity.link && (
                                      <Button size="sm" variant="outline" asChild>
                                        <a href={opportunity.link} target="_blank" rel="noopener noreferrer">
                                          <Eye className="h-4 w-4 mr-1" />
                                          View
                                        </a>
                                      </Button>
                                    )}
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleDeleteOpportunity(opportunity.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="country">
              <Card>
                <CardHeader>
                  <CardTitle>Country Projects</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Country-specific project features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Import Modal - Compact */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowImportModal(false)} />
          <div className="relative z-50 w-full max-w-2xl bg-white rounded-lg shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Import Opportunities</h2>
              <button onClick={() => setShowImportModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium text-blue-900 mb-1">Quick Steps:</p>
                      <ol className="text-blue-800 space-y-0.5 list-decimal list-inside text-xs">
                        <li>Visit AIESEC Portal</li>
                        <li>Open Developer Tools (F12) → Console</li>
                        <li>Copy & run the extraction script</li>
                        <li>Paste the JSON data below</li>
                      </ol>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">JSON Data:</label>
                  <Textarea
                    placeholder="Paste extracted JSON data here..."
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    rows={8}
                    className="font-mono text-xs resize-none w-full"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 p-4 border-t border-gray-200 bg-gray-50">
              <Button variant="outline" onClick={() => setShowImportModal(false)} size="sm">
                Cancel
              </Button>
              <Button
                onClick={handleImportData}
                disabled={isImporting || !importData.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                size="sm"
              >
                {isImporting ? "Importing..." : "Import & Review"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowReviewModal(false)} />
          <div className="relative z-50 w-full max-w-4xl bg-white rounded-lg shadow-2xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Review Imported Opportunities</h2>
                <p className="text-sm text-gray-600">
                  Review {pendingOpportunities.length} opportunities before saving
                </p>
              </div>
              <button onClick={() => setShowReviewModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <div className="space-y-3">
                {pendingOpportunities.map((opportunity, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Name:</span>
                        <p className="text-gray-900 truncate" title={opportunity.opportunity_name}>
                          {opportunity.opportunity_name}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Product:</span>
                        <Badge className={getProductColor(opportunity.product)} size="sm">
                          {opportunity.product}
                        </Badge>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Location:</span>
                        <p className="text-gray-900">
                          {opportunity.host_lc}, {opportunity.host_mc}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Slots:</span>
                        <Badge className={getSlotsColor(opportunity.remaining_slots)} size="sm">
                          {opportunity.remaining_slots}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center p-4 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">{pendingOpportunities.length} opportunities ready to import</div>
              <div className="flex space-x-3">
                <Button variant="outline" onClick={() => setShowReviewModal(false)} size="sm">
                  Cancel
                </Button>
                <Button onClick={handleConfirmImport} className="bg-green-600 hover:bg-green-700 text-white" size="sm">
                  Confirm & Save to Database
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingOpportunity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowEditModal(false)} />
          <div className="relative z-50 w-full max-w-2xl bg-white rounded-lg shadow-2xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Edit Opportunity</h2>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Opportunity Name</Label>
                  <Input
                    id="edit-name"
                    value={editingOpportunity.opportunity_name}
                    onChange={(e) => setEditingOpportunity({ ...editingOpportunity, opportunity_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-product">Product</Label>
                  <Select
                    value={editingOpportunity.product}
                    onValueChange={(value) =>
                      setEditingOpportunity({
                        ...editingOpportunity,
                        product: value as "Global Volunteer" | "Global Talent" | "Global Teacher",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Global Volunteer">Global Volunteer</SelectItem>
                      <SelectItem value="Global Talent">Global Talent</SelectItem>
                      <SelectItem value="Global Teacher">Global Teacher</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-mc">Host MC</Label>
                    <Input
                      id="edit-mc"
                      value={editingOpportunity.host_mc}
                      onChange={(e) => setEditingOpportunity({ ...editingOpportunity, host_mc: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-lc">Host LC</Label>
                    <Input
                      id="edit-lc"
                      value={editingOpportunity.host_lc}
                      onChange={(e) => setEditingOpportunity({ ...editingOpportunity, host_lc: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-slots">Remaining Slots</Label>
                    <Input
                      id="edit-slots"
                      type="number"
                      value={editingOpportunity.remaining_slots}
                      onChange={(e) =>
                        setEditingOpportunity({
                          ...editingOpportunity,
                          remaining_slots: Number.parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-image">Image URL</Label>
                    <Input
                      id="edit-image"
                      value={editingOpportunity.image || ""}
                      onChange={(e) => setEditingOpportunity({ ...editingOpportunity, image: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-link">Application Link</Label>
                  <Input
                    id="edit-link"
                    value={editingOpportunity.link}
                    onChange={(e) => setEditingOpportunity({ ...editingOpportunity, link: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
                    value={editingOpportunity.description || ""}
                    onChange={(e) => setEditingOpportunity({ ...editingOpportunity, description: e.target.value })}
                    rows={3}
                    placeholder="Brief description of the opportunity..."
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 p-4 border-t border-gray-200 bg-gray-50">
              <Button variant="outline" onClick={() => setShowEditModal(false)} size="sm">
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} className="bg-blue-600 hover:bg-blue-700 text-white" size="sm">
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
