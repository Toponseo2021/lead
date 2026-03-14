'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Users, Building2, MapPin, Mail, Target, TrendingUp, 
  Plus, Search, Star, ExternalLink, Phone, Mail as MailIcon,
  Calendar, CheckCircle, Clock, XCircle, Send, Edit, Trash2,
  Zap, RefreshCw, Download, Globe, FileJson, FileSpreadsheet,
  FileDown, Archive
} from 'lucide-react'
import { toast } from 'sonner'

// Types
interface Category {
  id: string
  name: string
  searchQuery: string
  priority: number
  value: number
  emailFocus: string
  color: string
  _count?: { leads: number; templates: number }
}

interface Location {
  id: string
  zipCode: string
  city: string
  area: string
  _count?: { leads: number }
}

interface Lead {
  id: string
  businessName: string
  contactName: string | null
  email: string
  phone: string | null
  address: string | null
  website: string | null
  notes: string | null
  score: number
  status: 'PENDING' | 'CONTACTED' | 'RESPONDED' | 'PARTNERED' | 'DECLINED'
  category: Category
  location: Location | null
  createdAt: string
  _count?: { emails: number }
}

interface Template {
  id: string
  name: string
  subject: string
  body: string
  category: Category
}

interface MonthlyGoal {
  id: string
  categoryId: string
  month: number
  year: number
  contactGoal: number
  partnershipGoal: number
  contactsMade: number
  partnershipsWon: number
  category: Category
}

interface DashboardData {
  totalLeads: number
  leadsByStatus: { status: string; _count: { id: number } }[]
  recentLeads: Lead[]
  totalLocations: number
  totalTemplates: number
  categoryStats: {
    id: string
    name: string
    priority: number
    color: string
    totalLeads: number
    statusCounts: Record<string, number>
  }[]
  monthlyGoals: MonthlyGoal[]
  currentMonth: number
  currentYear: number
}

const statusConfig = {
  PENDING: { label: 'Pending', color: 'bg-slate-500', icon: Clock },
  CONTACTED: { label: 'Contacted', color: 'bg-blue-500', icon: Send },
  RESPONDED: { label: 'Responded', color: 'bg-amber-500', icon: MailIcon },
  PARTNERED: { label: 'Partnered', color: 'bg-emerald-500', icon: CheckCircle },
  DECLINED: { label: 'Declined', color: 'bg-red-500', icon: XCircle }
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December']

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  
  // Form states
  const [showAddLead, setShowAddLead] = useState(false)
  const [showAddTemplate, setShowAddTemplate] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  // Form data
  const [leadForm, setLeadForm] = useState({
    businessName: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    notes: '',
    score: 0,
    status: 'PENDING' as Lead['status'],
    categoryId: '',
    locationId: ''
  })

  const [templateForm, setTemplateForm] = useState({
    name: '',
    subject: '',
    body: '',
    categoryId: ''
  })

  // Lead Generation states
  const [generatedLeads, setGeneratedLeads] = useState<Array<{
    name: string
    businessName: string
    email?: string
    phone?: string
    address?: string
    website?: string
    source: string
    score: number
    category: string
    notes?: string
  }>>([])
  const [importCategory, setImportCategory] = useState<string>('')

  // AI Assistant states
  const [aiLoading, setAiLoading] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState<{
    score: number
    value: string
    strategy: string
    talkingPoints: string[]
  } | null>(null)
  const [generatedEmail, setGeneratedEmail] = useState<{
    subject: string
    body: string
  } | null>(null)
  const [marketAnalysis, setMarketAnalysis] = useState<{
    analysis: string
    generatedAt: string
  } | null>(null)

  // Geo Intelligence states
  const [osmResults, setOsmResults] = useState<Array<{
    name: string
    type: string
    lat: number
    lon: number
    address?: string
    phone?: string
    website?: string
  }>>([])
  const [geoLoading, setGeoLoading] = useState(false)

  // Instagram Lead Generation states
  const [instagramLoading, setInstagramLoading] = useState(false)
  const [instagramLeads, setInstagramLeads] = useState<Array<{
    id: string
    businessName: string
    instagramHandle: string
    instagramUrl: string
    bio?: string
    category: string
    city: string
    zipCode: string
    county: string
    score: number
    email?: string
    phone?: string
  }>>([])
  const [igCounty, setIgCounty] = useState<string>('')
  const [igCity, setIgCity] = useState<string>('')
  const [igCategory, setIgCategory] = useState<string>('')
  const [igLimit, setIgLimit] = useState<string>('50')

  // Apify Actor Version Management states
  const [actorLoading, setActorLoading] = useState(false)
  const [actorId, setActorId] = useState<string>('')
  const [actorVersions, setActorVersions] = useState<Array<{
    versionNumber: string
    sourceType: string
    buildTag?: string
    createdAt: string
  }>>([])
  const [newVersionNumber, setNewVersionNumber] = useState<string>('0.1')
  const [sourceType, setSourceType] = useState<string>('GIT_REPO')
  const [gitRepoUrl, setGitRepoUrl] = useState<string>('')
  const [gitBranch, setGitBranch] = useState<string>('main')
  const [buildTag, setBuildTag] = useState<string>('latest')
  const [changeDescription, setChangeDescription] = useState<string>('')
  const [generatedCode, setGeneratedCode] = useState<{
    mainJs: string
    packageJson: string
    inputSchema: string
  } | null>(null)
  const [actorType, setActorType] = useState<string>('scraper')
  const [actorDescription, setActorDescription] = useState<string>('')

  const [coverageData, setCoverageData] = useState<{
    coveredZips: string[]
    totalBusinesses: number
    potentialRevenue: number
  } | null>(null)
  const [marketData, setMarketData] = useState<{
    topCategories: Array<{ category: string; count: number }>
    avgDistance: number
    opportunities: Array<{ area: string; potential: number }>
  } | null>(null)
  const [osmCategory, setOsmCategory] = useState('real_estate')
  const [osmZipCode, setOsmZipCode] = useState('')
  const [osmRadius, setOsmRadius] = useState('5')

  // Fetch functions
  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      const data = await res.json()
      setDashboardData(data)
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    }
  }, [])

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }, [])

  const fetchLocations = useCallback(async () => {
    try {
      const res = await fetch('/api/locations')
      const data = await res.json()
      setLocations(data)
    } catch (error) {
      console.error('Error fetching locations:', error)
    }
  }, [])

  const fetchTemplates = useCallback(async () => {
    try {
      const res = await fetch('/api/templates')
      const data = await res.json()
      setTemplates(data)
    } catch (error) {
      console.error('Error fetching templates:', error)
    }
  }, [])

  // Track initial mount and filter changes
  const isInitialMount = useRef(true)
  const prevFiltersRef = useRef({ filterCategory: 'all', filterStatus: 'all' })

  const loadLeads = useCallback(async (category: string, status: string) => {
    try {
      const params = new URLSearchParams()
      if (category !== 'all') params.append('categoryId', category)
      if (status !== 'all') params.append('status', status)
      
      const res = await fetch(`/api/leads?${params}`)
      const data = await res.json()
      setLeads(data)
    } catch (error) {
      console.error('Error fetching leads:', error)
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await Promise.all([fetchDashboard(), fetchCategories(), fetchLocations(), fetchTemplates()])
      await loadLeads('all', 'all')
      setLoading(false)
    }
    init()
  }, [fetchDashboard, fetchCategories, fetchLocations, fetchTemplates, loadLeads])

  // Handle filter changes
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      prevFiltersRef.current = { filterCategory, filterStatus }
      return
    }
    
    // Only fetch if filters actually changed
    if (prevFiltersRef.current.filterCategory !== filterCategory || 
        prevFiltersRef.current.filterStatus !== filterStatus) {
      prevFiltersRef.current = { filterCategory, filterStatus }
      // Use queueMicrotask to defer the state update outside the effect
      queueMicrotask(() => {
        loadLeads(filterCategory, filterStatus)
      })
    }
  }, [filterCategory, filterStatus, loadLeads])

  // Handlers
  const handleAddLead = async () => {
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadForm)
      })
      if (res.ok) {
        toast.success('Lead added successfully')
        setShowAddLead(false)
        setLeadForm({
          businessName: '', contactName: '', email: '', phone: '',
          address: '', website: '', notes: '', score: 0, status: 'PENDING',
          categoryId: '', locationId: ''
        })
        loadLeads(filterCategory, filterStatus)
        fetchDashboard()
      }
    } catch (error) {
      toast.error('Failed to add lead')
    }
  }

  const handleUpdateLead = async () => {
    if (!editingLead) return
    try {
      const res = await fetch(`/api/leads/${editingLead.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadForm)
      })
      if (res.ok) {
        toast.success('Lead updated successfully')
        setEditingLead(null)
        loadLeads(filterCategory, filterStatus)
        fetchDashboard()
      }
    } catch (error) {
      toast.error('Failed to update lead')
    }
  }

  const handleDeleteLead = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return
    try {
      const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Lead deleted')
        loadLeads(filterCategory, filterStatus)
        fetchDashboard()
      }
    } catch (error) {
      toast.error('Failed to delete lead')
    }
  }

  const handleAddTemplate = async () => {
    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateForm)
      })
      if (res.ok) {
        toast.success('Template added successfully')
        setShowAddTemplate(false)
        setTemplateForm({ name: '', subject: '', body: '', categoryId: '' })
        fetchTemplates()
      }
    } catch (error) {
      toast.error('Failed to add template')
    }
  }

  const handleUpdateGoal = async (goalId: string, field: 'contactsMade' | 'partnershipsWon', value: number) => {
    try {
      const goal = dashboardData?.monthlyGoals.find(g => g.id === goalId)
      if (!goal) return
      
      const res = await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactsMade: field === 'contactsMade' ? value : goal.contactsMade,
          partnershipsWon: field === 'partnershipsWon' ? value : goal.partnershipsWon
        })
      })
      if (res.ok) {
        fetchDashboard()
      }
    } catch (error) {
      toast.error('Failed to update goal')
    }
  }

  const filteredLeads = leads.filter(lead => 
    lead.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (lead.contactName?.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const renderStars = (value: number) => {
    return Array.from({ length: 3 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < value ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
    ))
  }

  // Download helper functions
  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const downloadJSON = (data: unknown, filename: string) => {
    const content = JSON.stringify(data, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadLeads = async (format: 'csv' | 'json' | 'html' = 'csv') => {
    try {
      const params = new URLSearchParams()
      params.append('type', 'leads')
      params.append('format', format)
      if (filterCategory !== 'all') params.append('categoryId', filterCategory)
      if (filterStatus !== 'all') params.append('status', filterStatus)
      
      const res = await fetch(`/api/download?${params}`)
      
      if (format === 'html') {
        const html = await res.text()
        const blob = new Blob([html], { type: 'text/html' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `SNEWROOF-Lead-Report-${new Date().toISOString().split('T')[0]}.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      } else if (format === 'csv') {
        const content = await res.text()
        downloadCSV(content, `SNEWROOF-Leads-${new Date().toISOString().split('T')[0]}.csv`)
      } else {
        const data = await res.json()
        downloadJSON(data, `SNEWROOF-Leads-${new Date().toISOString().split('T')[0]}.json`)
      }
      toast.success('Download complete!')
    } catch (error) {
      toast.error('Download failed')
    }
  }

  const handleDownloadInstagramLeads = async (format: 'csv' | 'json' = 'csv') => {
    if (!instagramLeads || instagramLeads.length === 0) {
      toast.error('No Instagram leads to download')
      return
    }
    
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'instagram-leads',
          data: instagramLeads,
          format,
          metadata: {
            source: 'Instagram Lead Generation',
            totalProfiles: instagramLeads.length
          }
        })
      })
      
      if (format === 'json') {
        const data = await res.json()
        downloadJSON(data, `SNEWROOF-Instagram-Leads-${new Date().toISOString().split('T')[0]}.json`)
      } else {
        const content = await res.text()
        downloadCSV(content, `SNEWROOF-Instagram-Leads-${new Date().toISOString().split('T')[0]}.csv`)
      }
      toast.success('Download complete!')
    } catch (error) {
      toast.error('Download failed')
    }
  }

  const handleDownloadGeneratedLeads = async (format: 'csv' | 'json' = 'csv') => {
    if (!generatedLeads || generatedLeads.length === 0) {
      toast.error('No generated leads to download')
      return
    }
    
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'generated-leads',
          data: generatedLeads,
          format,
          metadata: {
            source: 'AI Lead Generation',
            totalLeads: generatedLeads.length
          }
        })
      })
      
      if (format === 'json') {
        const data = await res.json()
        downloadJSON(data, `SNEWROOF-Generated-Leads-${new Date().toISOString().split('T')[0]}.json`)
      } else {
        const content = await res.text()
        downloadCSV(content, `SNEWROOF-Generated-Leads-${new Date().toISOString().split('T')[0]}.csv`)
      }
      toast.success('Download complete!')
    } catch (error) {
      toast.error('Download failed')
    }
  }

  const handleDownloadActorCode = () => {
    if (!generatedCode) {
      toast.error('No Actor code to download')
      return
    }
    
    downloadJSON({
      _branding: {
        company: 'S NEW ROOF',
        website: 'https://snewroof.com',
        contact: { phone: '(714) 555-ROOF', email: 'info@snewroof.com' }
      },
      _metadata: {
        type: 'apify-actor',
        generatedAt: new Date().toISOString(),
        actorType,
        description: actorDescription
      },
      files: generatedCode
    }, `SNEWROOF-Apify-Actor-${actorType}-${new Date().toISOString().split('T')[0]}.json`)
    toast.success('Actor code downloaded!')
  }

  const handleDownloadLocations = async (format: 'csv' | 'json' = 'csv') => {
    try {
      const res = await fetch(`/api/download?type=locations&format=${format}`)
      
      if (format === 'csv') {
        const content = await res.text()
        downloadCSV(content, `SNEWROOF-Locations-${new Date().toISOString().split('T')[0]}.csv`)
      } else {
        const data = await res.json()
        downloadJSON(data, `SNEWROOF-Locations-${new Date().toISOString().split('T')[0]}.json`)
      }
      toast.success('Download complete!')
    } catch (error) {
      toast.error('Download failed')
    }
  }

  const handleDownloadCategories = async (format: 'csv' | 'json' = 'csv') => {
    try {
      const res = await fetch(`/api/download?type=categories&format=${format}`)
      
      if (format === 'csv') {
        const content = await res.text()
        downloadCSV(content, `SNEWROOF-Categories-${new Date().toISOString().split('T')[0]}.csv`)
      } else {
        const data = await res.json()
        downloadJSON(data, `SNEWROOF-Categories-${new Date().toISOString().split('T')[0]}.json`)
      }
      toast.success('Download complete!')
    } catch (error) {
      toast.error('Download failed')
    }
  }

  const handleDownloadAllData = async () => {
    try {
      toast.info('Preparing complete export...')
      
      // Download all data types
      const [leadsRes, locationsRes, categoriesRes] = await Promise.all([
        fetch('/api/download?type=leads&format=json'),
        fetch('/api/download?type=locations&format=json'),
        fetch('/api/download?type=categories&format=json')
      ])
      
      const leadsData = await leadsRes.json()
      const locationsData = await locationsRes.json()
      const categoriesData = await categoriesRes.json()
      
      const completeExport = {
        _branding: {
          company: 'S NEW ROOF',
          tagline: 'Professional Roofing Services',
          website: 'https://snewroof.com',
          contact: {
            phone: '(714) 555-ROOF',
            email: 'info@snewroof.com'
          },
          serviceArea: 'Orange County & Los Angeles County, CA'
        },
        _metadata: {
          exportedAt: new Date().toISOString(),
          exportedAtFormatted: new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          version: '2.0.0'
        },
        summary: {
          totalLeads: leadsData._metadata?.recordCount || leadsData.data?.length || 0,
          totalLocations: locationsData._metadata?.recordCount || locationsData.data?.length || 0,
          totalCategories: categoriesData._metadata?.recordCount || categoriesData.data?.length || 0
        },
        leads: leadsData.data || [],
        locations: locationsData.data || [],
        categories: categoriesData.data || []
      }
      
      downloadJSON(completeExport, `SNEWROOF-Complete-Export-${new Date().toISOString().split('T')[0]}.json`)
      toast.success('Complete export downloaded!')
    } catch (error) {
      toast.error('Export failed')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">SNew Roof</h1>
                <p className="text-xs text-slate-500">Lead Generation Campaign</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                {dashboardData?.totalLeads || 0} Total Leads
              </Badge>
              <a href="https://snewroof.com" target="_blank" rel="noopener noreferrer" 
                 className="text-sm text-slate-500 hover:text-emerald-600 flex items-center gap-1">
                snewroof.com <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-9 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="leads" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Leads</span>
            </TabsTrigger>
            <TabsTrigger value="scrape" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Scrape</span>
            </TabsTrigger>
            <TabsTrigger value="geo" className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">Geo</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">Categories</span>
            </TabsTrigger>
            <TabsTrigger value="locations" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Locations</span>
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline">Templates</span>
            </TabsTrigger>
            <TabsTrigger value="ai" className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-500" />
              <span className="hidden sm:inline">AI</span>
            </TabsTrigger>
            <TabsTrigger value="downloads" className="flex items-center gap-2">
              <FileDown className="h-4 w-4 text-emerald-500" />
              <span className="hidden sm:inline">Downloads</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Users className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{dashboardData?.totalLeads || 0}</p>
                      <p className="text-xs text-slate-500">Total Leads</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">
                        {dashboardData?.leadsByStatus.find(s => s.status === 'PARTNERED')?._count.id || 0}
                      </p>
                      <p className="text-xs text-slate-500">Partnerships</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{dashboardData?.totalLocations || 0}</p>
                      <p className="text-xs text-slate-500">Target ZIPs</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-violet-100 flex items-center justify-center">
                      <Mail className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{dashboardData?.totalTemplates || 0}</p>
                      <p className="text-xs text-slate-500">Email Templates</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Monthly Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {monthNames[dashboardData?.currentMonth || 1 - 1]} {dashboardData?.currentYear} Goals
                </CardTitle>
                <CardDescription>Track your monthly partnership targets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData?.monthlyGoals.map(goal => (
                    <div key={goal.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: goal.category.color }} />
                          <span className="font-medium">{goal.category.name}</span>
                        </div>
                        <Badge variant="outline">{goal.partnershipsWon}/{goal.partnershipGoal} Partnerships</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-slate-500">Contacts</span>
                            <span className="font-medium">{goal.contactsMade}/{goal.contactGoal}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress value={(goal.contactsMade / goal.contactGoal) * 100} className="h-2 flex-1" />
                            <Input
                              type="number"
                              className="w-16 h-8 text-xs"
                              value={goal.contactsMade}
                              onChange={(e) => handleUpdateGoal(goal.id, 'contactsMade', parseInt(e.target.value) || 0)}
                              min={0}
                              max={goal.contactGoal}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-slate-500">Partnerships</span>
                            <span className="font-medium">{goal.partnershipsWon}/{goal.partnershipGoal}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress value={(goal.partnershipsWon / goal.partnershipGoal) * 100} className="h-2 flex-1" />
                            <Input
                              type="number"
                              className="w-16 h-8 text-xs"
                              value={goal.partnershipsWon}
                              onChange={(e) => handleUpdateGoal(goal.id, 'partnershipsWon', parseInt(e.target.value) || 0)}
                              min={0}
                              max={goal.partnershipGoal}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Stats */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Lead Categories</CardTitle>
                  <CardDescription>Distribution by priority level</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {dashboardData?.categoryStats.map(stat => (
                      <div key={stat.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: stat.color }} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{stat.name}</span>
                            <span className="text-sm text-slate-500">{stat.totalLeads} leads</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">Priority {stat.priority}</Badge>
                            {stat.totalLeads > 0 && (
                              <div className="flex gap-1">
                                {Object.entries(stat.statusCounts).map(([status, count]) => (
                                  <span key={status} className="text-xs text-slate-400">
                                    {count} {status.toLowerCase()}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Leads</CardTitle>
                  <CardDescription>Latest additions to your pipeline</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {dashboardData?.recentLeads.map(lead => (
                      <div key={lead.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                          <Building2 className="h-4 w-4 text-slate-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{lead.businessName}</p>
                          <p className="text-xs text-slate-500 truncate">{lead.category.name}</p>
                        </div>
                        <Badge className={`${statusConfig[lead.status].color} text-white text-xs`}>
                          {statusConfig[lead.status].label}
                        </Badge>
                      </div>
                    ))}
                    {(!dashboardData?.recentLeads || dashboardData.recentLeads.length === 0) && (
                      <p className="text-center text-sm text-slate-400 py-4">No leads yet. Add your first lead!</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads" className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search leads..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-full sm:w-64"
                  />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {Object.entries(statusConfig).map(([key, val]) => (
                      <SelectItem key={key} value={key}>{val.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Download Leads</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleDownloadLeads('csv')}>
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Export as CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDownloadLeads('json')}>
                      <FileJson className="h-4 w-4 mr-2" />
                      Export as JSON
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Dialog open={showAddLead} onOpenChange={setShowAddLead}>
                  <DialogTrigger asChild>
                    <Button className="w-full sm:w-auto">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Lead
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Lead</DialogTitle>
                    <DialogDescription>Add a new potential partner to your pipeline</DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4 py-4">
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Business Name *</Label>
                      <Input
                        value={leadForm.businessName}
                        onChange={(e) => setLeadForm({...leadForm, businessName: e.target.value})}
                        placeholder="ABC Real Estate"
                      />
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Contact Name</Label>
                      <Input
                        value={leadForm.contactName}
                        onChange={(e) => setLeadForm({...leadForm, contactName: e.target.value})}
                        placeholder="John Smith"
                      />
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Email *</Label>
                      <Input
                        type="email"
                        value={leadForm.email}
                        onChange={(e) => setLeadForm({...leadForm, email: e.target.value})}
                        placeholder="john@example.com"
                      />
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Phone</Label>
                      <Input
                        value={leadForm.phone}
                        onChange={(e) => setLeadForm({...leadForm, phone: e.target.value})}
                        placeholder="(555) 123-4567"
                      />
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Category *</Label>
                      <Select value={leadForm.categoryId} onValueChange={(v) => setLeadForm({...leadForm, categoryId: v})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Location</Label>
                      <Select value={leadForm.locationId} onValueChange={(v) => setLeadForm({...leadForm, locationId: v})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations.map(loc => (
                            <SelectItem key={loc.id} value={loc.id}>{loc.city} - {loc.zipCode}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Status</Label>
                      <Select value={leadForm.status} onValueChange={(v) => setLeadForm({...leadForm, status: v as Lead['status']})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusConfig).map(([key, val]) => (
                            <SelectItem key={key} value={key}>{val.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 col-span-2 sm:col-span-1">
                      <Label>Lead Score (0-100)</Label>
                      <Input
                        type="number"
                        value={leadForm.score}
                        onChange={(e) => setLeadForm({...leadForm, score: parseInt(e.target.value) || 0})}
                        min={0}
                        max={100}
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Address</Label>
                      <Input
                        value={leadForm.address}
                        onChange={(e) => setLeadForm({...leadForm, address: e.target.value})}
                        placeholder="123 Main St, City, CA 90210"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Website</Label>
                      <Input
                        value={leadForm.website}
                        onChange={(e) => setLeadForm({...leadForm, website: e.target.value})}
                        placeholder="https://example.com"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Notes</Label>
                      <Textarea
                        value={leadForm.notes}
                        onChange={(e) => setLeadForm({...leadForm, notes: e.target.value})}
                        placeholder="Additional notes about this lead..."
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddLead(false)}>Cancel</Button>
                    <Button onClick={handleAddLead} disabled={!leadForm.businessName || !leadForm.email || !leadForm.categoryId}>
                      Add Lead
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <Card>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business</TableHead>
                        <TableHead className="hidden md:table-cell">Category</TableHead>
                        <TableHead className="hidden lg:table-cell">Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden sm:table-cell">Score</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLeads.map(lead => (
                        <TableRow key={lead.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{lead.businessName}</p>
                              <p className="text-xs text-slate-500">{lead.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: lead.category.color }} />
                              <span className="text-sm">{lead.category.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden lg:table-cell">
                            {lead.location ? (
                              <span className="text-sm">{lead.location.city} ({lead.location.zipCode})</span>
                            ) : (
                              <span className="text-sm text-slate-400">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge className={`${statusConfig[lead.status].color} text-white`}>
                              {statusConfig[lead.status].label}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <div className="flex items-center gap-1">
                              <div className="h-2 w-12 rounded-full bg-slate-200">
                                <div 
                                  className="h-full rounded-full bg-emerald-500" 
                                  style={{ width: `${lead.score}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-500">{lead.score}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingLead(lead)
                                  setLeadForm({
                                    businessName: lead.businessName,
                                    contactName: lead.contactName || '',
                                    email: lead.email,
                                    phone: lead.phone || '',
                                    address: lead.address || '',
                                    website: lead.website || '',
                                    notes: lead.notes || '',
                                    score: lead.score,
                                    status: lead.status,
                                    categoryId: lead.categoryId,
                                    locationId: lead.locationId || ''
                                  })
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteLead(lead.id)}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredLeads.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                            No leads found. Add your first lead to get started!
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Edit Lead Dialog */}
            <Dialog open={!!editingLead} onOpenChange={(open) => !open && setEditingLead(null)}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Lead</DialogTitle>
                  <DialogDescription>Update lead information</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label>Business Name *</Label>
                    <Input
                      value={leadForm.businessName}
                      onChange={(e) => setLeadForm({...leadForm, businessName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label>Contact Name</Label>
                    <Input
                      value={leadForm.contactName}
                      onChange={(e) => setLeadForm({...leadForm, contactName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({...leadForm, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label>Phone</Label>
                    <Input
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({...leadForm, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label>Category *</Label>
                    <Select value={leadForm.categoryId} onValueChange={(v) => setLeadForm({...leadForm, categoryId: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label>Status</Label>
                    <Select value={leadForm.status} onValueChange={(v) => setLeadForm({...leadForm, status: v as Lead['status']})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(statusConfig).map(([key, val]) => (
                          <SelectItem key={key} value={key}>{val.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Notes</Label>
                    <Textarea
                      value={leadForm.notes}
                      onChange={(e) => setLeadForm({...leadForm, notes: e.target.value})}
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setEditingLead(null)}>Cancel</Button>
                  <Button onClick={handleUpdateLead}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              {[1, 2, 3].map(priority => (
                <Card key={priority}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {priority === 1 && <><Star className="h-5 w-5 text-emerald-500 fill-emerald-500" /> Priority 1: High-Value</>}
                      {priority === 2 && <><Star className="h-5 w-5 text-amber-500 fill-amber-500" /> Priority 2: Storm Damage</>}
                      {priority === 3 && <><Star className="h-5 w-5 text-violet-500 fill-violet-500" /> Priority 3: Home Services</>}
                    </CardTitle>
                    <CardDescription>
                      {priority === 1 && 'Referral Partners - Direct client contacts'}
                      {priority === 2 && 'Insurance claim-related referrals'}
                      {priority === 3 && 'Cross-referral opportunities'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {categories.filter(c => c.priority === priority).map(cat => (
                        <div key={cat.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                            <div>
                              <p className="font-medium text-sm">{cat.name}</p>
                              <p className="text-xs text-slate-500">{cat.emailFocus}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {renderStars(cat.value)}
                            <Badge variant="outline" className="text-xs">
                              {cat._count?.leads || 0} leads
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Locations Tab */}
          <TabsContent value="locations" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-800">Target Locations</h3>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Locations
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleDownloadLocations('csv')}>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDownloadLocations('json')}>
                    <FileJson className="h-4 w-4 mr-2" />
                    Export as JSON
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {['Affluent', 'High-Volume', 'Growing'].map(area => (
                <Card key={area}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {area} Areas
                    </CardTitle>
                    <CardDescription>
                      {area === 'Affluent' && 'Higher home values = bigger projects'}
                      {area === 'High-Volume' && 'More homes = more leads'}
                      {area === 'Growing' && 'New construction = roofing needs'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[300px]">
                      <div className="space-y-1">
                        {locations.filter(l => l.area === area).map(loc => (
                          <div key={loc.id} className="flex items-center justify-between p-2 rounded hover:bg-slate-50">
                            <div>
                              <span className="font-medium text-sm">{loc.city}</span>
                              <span className="text-sm text-slate-400 ml-2">{loc.zipCode}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {loc._count?.leads || 0}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={showAddTemplate} onOpenChange={setShowAddTemplate}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Template
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add Email Template</DialogTitle>
                    <DialogDescription>Create a new email template for outreach</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Template Name</Label>
                      <Input
                        value={templateForm.name}
                        onChange={(e) => setTemplateForm({...templateForm, name: e.target.value})}
                        placeholder="Real Estate Agent Outreach"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select value={templateForm.categoryId} onValueChange={(v) => setTemplateForm({...templateForm, categoryId: v})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Subject Line</Label>
                      <Input
                        value={templateForm.subject}
                        onChange={(e) => setTemplateForm({...templateForm, subject: e.target.value})}
                        placeholder="Partner With SNew Roof - Fast Roof Certs for Your Clients"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email Body</Label>
                      <Textarea
                        value={templateForm.body}
                        onChange={(e) => setTemplateForm({...templateForm, body: e.target.value})}
                        placeholder="Dear [Agent Name],..."
                        rows={10}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowAddTemplate(false)}>Cancel</Button>
                    <Button onClick={handleAddTemplate} disabled={!templateForm.name || !templateForm.subject || !templateForm.categoryId}>
                      Add Template
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {templates.map(template => (
                <Card key={template.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: template.category.color }} />
                          {template.category.name}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Subject:</p>
                        <p className="text-sm font-medium">{template.subject}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Preview:</p>
                        <p className="text-sm text-slate-600 line-clamp-3">{template.body}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {templates.length === 0 && (
                <Card className="col-span-2">
                  <CardContent className="py-12 text-center text-slate-400">
                    No email templates yet. Create your first template to streamline your outreach!
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Scrape Tab - AI-Powered Lead Generation */}
          <TabsContent value="scrape" className="space-y-6">
            {/* Z-AI Powered Lead Generation */}
            <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-emerald-500" />
                  Z-AI Lead Generation Engine
                </CardTitle>
                <CardDescription>AI-powered lead generation using Google, Social Media, and custom search</CardDescription>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {/* 1. Google Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-blue-500" />
                    Google Search
                  </CardTitle>
                  <CardDescription>Find leads using Google search with AI scoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Business Type</Label>
                    <Select defaultValue="real estate agents" id="google-category">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="real estate agents">Real Estate Agents</SelectItem>
                        <SelectItem value="home inspectors">Home Inspectors</SelectItem>
                        <SelectItem value="property managers">Property Managers</SelectItem>
                        <SelectItem value="insurance agents">Insurance Agents</SelectItem>
                        <SelectItem value="mortgage brokers">Mortgage Brokers</SelectItem>
                        <SelectItem value="general contractors">General Contractors</SelectItem>
                        <SelectItem value="roofing contractors">Roofing Contractors</SelectItem>
                        <SelectItem value="solar companies">Solar Companies</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input placeholder="Anaheim, CA" defaultValue="Anaheim, CA" id="google-location" />
                  </div>
                  <div className="space-y-2">
                    <Label>Number of Results</Label>
                    <Select defaultValue="20">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10 results</SelectItem>
                        <SelectItem value="20">20 results</SelectItem>
                        <SelectItem value="30">30 results</SelectItem>
                        <SelectItem value="50">50 results</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={async () => {
                      const category = (document.getElementById('google-category') as HTMLElement)?.textContent || 'real estate agents'
                      const location = (document.getElementById('google-location') as HTMLInputElement)?.value || 'Anaheim, CA'
                      
                      toast.info('Searching Google...')
                      
                      try {
                        const res = await fetch('/api/leads/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            source: 'google',
                            query: category,
                            location,
                            numResults: 20,
                            enhance: true
                          })
                        })
                        
                        const data = await res.json()
                        
                        if (data.success) {
                          setGeneratedLeads(data.leads)
                          toast.success(`Found ${data.total} leads from Google!`)
                        } else {
                          toast.error(data.error || 'Search failed')
                        }
                      } catch (error) {
                        toast.error('Failed to search Google')
                      }
                    }}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    Search Google
                  </Button>
                </CardContent>
              </Card>

              {/* 2. Social Media Platforms */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-pink-500" />
                    Social Media Platforms
                  </CardTitle>
                  <CardDescription>Find leads on LinkedIn, Yelp, Facebook, Instagram</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Platform</Label>
                    <Select defaultValue="all" id="social-platform">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Platforms</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="yelp">Yelp</SelectItem>
                        <SelectItem value="facebook">Facebook</SelectItem>
                        <SelectItem value="instagram">Instagram</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Business Type</Label>
                    <Select defaultValue="real estate" id="social-category">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="real estate">Real Estate</SelectItem>
                        <SelectItem value="home inspector">Home Inspector</SelectItem>
                        <SelectItem value="property management">Property Management</SelectItem>
                        <SelectItem value="insurance">Insurance</SelectItem>
                        <SelectItem value="contractor">Contractor</SelectItem>
                        <SelectItem value="roofing">Roofing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input placeholder="Orange County, CA" defaultValue="Orange County, CA" id="social-location" />
                  </div>
                  <Button 
                    className="w-full bg-pink-600 hover:bg-pink-700"
                    onClick={async () => {
                      const platform = (document.getElementById('social-platform') as HTMLElement)?.textContent?.toLowerCase() || 'all'
                      const category = (document.getElementById('social-category') as HTMLElement)?.textContent || 'real estate'
                      const location = (document.getElementById('social-location') as HTMLInputElement)?.value || 'Orange County, CA'
                      
                      toast.info(`Searching ${platform}...`)
                      
                      try {
                        const res = await fetch('/api/leads/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            source: 'social',
                            platform,
                            query: category,
                            location
                          })
                        })
                        
                        const data = await res.json()
                        
                        if (data.success) {
                          setGeneratedLeads(data.leads)
                          toast.success(`Found ${data.total} leads on social media!`)
                        } else {
                          toast.error(data.error || 'Search failed')
                        }
                      } catch (error) {
                        toast.error('Failed to search social media')
                      }
                    }}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Search Social Media
                  </Button>
                </CardContent>
              </Card>

              {/* 3. Location & Radius */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-green-500" />
                    Location & Radius
                  </CardTitle>
                  <CardDescription>Find leads within a specific radius of ZIP codes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>ZIP Code</Label>
                    <Select defaultValue="92801" id="location-zip">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="92801">92801 - Anaheim</SelectItem>
                        <SelectItem value="92802">92802 - Anaheim</SelectItem>
                        <SelectItem value="92804">92804 - Anaheim</SelectItem>
                        <SelectItem value="92805">92805 - Anaheim</SelectItem>
                        <SelectItem value="92806">92806 - Anaheim</SelectItem>
                        <SelectItem value="92807">92807 - Anaheim</SelectItem>
                        <SelectItem value="92831">92831 - Fullerton</SelectItem>
                        <SelectItem value="92832">92832 - Fullerton</SelectItem>
                        <SelectItem value="92833">92833 - Fullerton</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Business Category</Label>
                    <Select defaultValue="real estate agent" id="location-category">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="real estate agent">Real Estate Agent</SelectItem>
                        <SelectItem value="home inspector">Home Inspector</SelectItem>
                        <SelectItem value="property manager">Property Manager</SelectItem>
                        <SelectItem value="insurance agent">Insurance Agent</SelectItem>
                        <SelectItem value="contractor">Contractor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Radius (miles)</Label>
                    <Select defaultValue="5" id="location-radius">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 miles</SelectItem>
                        <SelectItem value="5">5 miles</SelectItem>
                        <SelectItem value="10">10 miles</SelectItem>
                        <SelectItem value="15">15 miles</SelectItem>
                        <SelectItem value="20">20 miles</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={async () => {
                      const zipCode = (document.getElementById('location-zip') as HTMLElement)?.textContent?.split(' - ')[0] || '92801'
                      const category = (document.getElementById('location-category') as HTMLElement)?.textContent || 'real estate agent'
                      const radius = (document.getElementById('location-radius') as HTMLElement)?.textContent?.split(' ')[0] || '5'
                      
                      toast.info('Searching by location...')
                      
                      try {
                        const res = await fetch('/api/leads/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            source: 'location',
                            zipCode,
                            category,
                            radiusMiles: parseInt(radius)
                          })
                        })
                        
                        const data = await res.json()
                        
                        if (data.success) {
                          setGeneratedLeads(data.leads)
                          toast.success(`Found ${data.total} leads within ${radius} miles!`)
                        } else {
                          toast.error(data.error || 'Search failed')
                        }
                      } catch (error) {
                        toast.error('Failed to search by location')
                      }
                    }}
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Search by Location
                  </Button>
                </CardContent>
              </Card>

              {/* 4. Custom Demand (AI-Powered) */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-purple-500" />
                    Custom Demand (AI-Powered)
                  </CardTitle>
                  <CardDescription>Describe your ideal lead and let AI find them</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Target Type</Label>
                    <Select defaultValue="real estate agents" id="custom-target">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="real estate agents">Real Estate Agents</SelectItem>
                        <SelectItem value="property managers">Property Managers</SelectItem>
                        <SelectItem value="home inspectors">Home Inspectors</SelectItem>
                        <SelectItem value="insurance agents">Insurance Agents</SelectItem>
                        <SelectItem value="contractors">Contractors</SelectItem>
                        <SelectItem value="businesses">Any Business</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Custom Requirements</Label>
                    <Textarea 
                      placeholder="e.g., 'Companies with 5+ years experience, licensed, good reviews'"
                      id="custom-query"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Location (optional)</Label>
                    <Input placeholder="Orange County, CA" id="custom-location" />
                  </div>
                  <Button 
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    onClick={async () => {
                      const targetType = (document.getElementById('custom-target') as HTMLElement)?.textContent || 'real estate agents'
                      const customQuery = (document.getElementById('custom-query') as HTMLTextAreaElement)?.value || ''
                      const location = (document.getElementById('custom-location') as HTMLInputElement)?.value || ''
                      
                      if (!customQuery) {
                        toast.error('Please enter custom requirements')
                        return
                      }
                      
                      toast.info('AI is generating optimized searches...')
                      
                      try {
                        const res = await fetch('/api/leads/generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            source: 'custom',
                            targetType,
                            customQuery,
                            location
                          })
                        })
                        
                        const data = await res.json()
                        
                        if (data.success) {
                          setGeneratedLeads(data.leads)
                          toast.success(`AI found ${data.total} matching leads!`)
                        } else {
                          toast.error(data.error || 'Search failed')
                        }
                      } catch (error) {
                        toast.error('Failed to run custom search')
                      }
                    }}
                  >
                    <Target className="h-4 w-4 mr-2" />
                    AI Search
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Instagram Lead Generation - Dedicated Section */}
            <Card className="border-pink-200 bg-gradient-to-r from-pink-50 via-purple-50 to-indigo-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-pink-500" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  Instagram Lead Generation
                </CardTitle>
                <CardDescription>Find real Instagram profiles for businesses in Orange County & LA County</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4 mb-4">
                  <div className="space-y-2">
                    <Label>County</Label>
                    <Select value={igCounty} onValueChange={setIgCounty}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Counties" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Counties</SelectItem>
                        <SelectItem value="Orange County">Orange County</SelectItem>
                        <SelectItem value="Los Angeles County">Los Angeles County</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>City (Optional)</Label>
                    <Select value={igCity} onValueChange={setIgCity}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Cities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Cities</SelectItem>
                        {/* Orange County Cities */}
                        <SelectItem value="Fullerton">Fullerton</SelectItem>
                        <SelectItem value="Anaheim">Anaheim</SelectItem>
                        <SelectItem value="Brea">Brea</SelectItem>
                        <SelectItem value="Placentia">Placentia</SelectItem>
                        <SelectItem value="Yorba Linda">Yorba Linda</SelectItem>
                        <SelectItem value="La Habra">La Habra</SelectItem>
                        <SelectItem value="Buena Park">Buena Park</SelectItem>
                        <SelectItem value="Orange">Orange</SelectItem>
                        <SelectItem value="Stanton">Stanton</SelectItem>
                        <SelectItem value="Cypress">Cypress</SelectItem>
                        <SelectItem value="Villa Park">Villa Park</SelectItem>
                        {/* LA County Cities */}
                        <SelectItem value="La Mirada">La Mirada</SelectItem>
                        <SelectItem value="Whittier">Whittier</SelectItem>
                        <SelectItem value="Santa Fe Springs">Santa Fe Springs</SelectItem>
                        <SelectItem value="Norwalk">Norwalk</SelectItem>
                        <SelectItem value="Cerritos">Cerritos</SelectItem>
                        <SelectItem value="Hacienda Heights">Hacienda Heights</SelectItem>
                        <SelectItem value="Rowland Heights">Rowland Heights</SelectItem>
                        <SelectItem value="Diamond Bar">Diamond Bar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Business Type</Label>
                    <Select value={igCategory} onValueChange={setIgCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="Real Estate Agent">Real Estate Agent</SelectItem>
                        <SelectItem value="Real Estate Office">Real Estate Office</SelectItem>
                        <SelectItem value="Home Inspector">Home Inspector</SelectItem>
                        <SelectItem value="Property Manager">Property Manager</SelectItem>
                        <SelectItem value="Mortgage Broker">Mortgage Broker</SelectItem>
                        <SelectItem value="Insurance Agent">Insurance Agent</SelectItem>
                        <SelectItem value="General Contractor">General Contractor</SelectItem>
                        <SelectItem value="Solar Company">Solar Company</SelectItem>
                        <SelectItem value="Restoration Company">Restoration Company</SelectItem>
                        <SelectItem value="Landscaping">Landscaping</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Max Results</Label>
                    <Select value={igLimit} onValueChange={setIgLimit}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="20">20 leads</SelectItem>
                        <SelectItem value="50">50 leads</SelectItem>
                        <SelectItem value="100">100 leads</SelectItem>
                        <SelectItem value="200">200 leads</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button 
                  className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:from-pink-600 hover:via-purple-600 hover:to-indigo-600"
                  onClick={async () => {
                    setInstagramLoading(true)
                    toast.info('Searching Instagram profiles...')
                    
                    try {
                      const res = await fetch('/api/instagram', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          action: 'generate',
                          county: igCounty === 'all' ? undefined : igCounty,
                          city: igCity === 'all' ? undefined : igCity,
                          category: igCategory === 'all' ? undefined : igCategory,
                          limit: parseInt(igLimit)
                        })
                      })
                      
                      const data = await res.json()
                      
                      if (data.success) {
                        setInstagramLeads(data.leads)
                        toast.success(`Found ${data.total} Instagram profiles!`)
                      } else {
                        toast.error(data.error || 'Search failed')
                      }
                    } catch (error) {
                      toast.error('Failed to search Instagram')
                    }
                    setInstagramLoading(false)
                  }}
                  disabled={instagramLoading}
                >
                  {instagramLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Searching Instagram...
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
                      </svg>
                      Search Instagram Profiles
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Instagram Leads Results */}
            {instagramLeads && instagramLeads.length > 0 && (
              <Card className="border-pink-200">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <svg className="h-5 w-5 text-pink-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z"/>
                      </svg>
                      Instagram Profiles ({instagramLeads.length})
                    </CardTitle>
                    <CardDescription>Real Instagram profiles with contact information</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuLabel>Download Instagram Leads</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDownloadInstagramLeads('csv')}>
                          <FileSpreadsheet className="h-4 w-4 mr-2" />
                          Export as CSV
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadInstagramLeads('json')}>
                          <FileJson className="h-4 w-4 mr-2" />
                          Export as JSON
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Select value={importCategory} onValueChange={setImportCategory}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={async () => {
                        if (!importCategory) {
                          toast.error('Please select a category')
                          return
                        }
                        
                        toast.info('Importing Instagram leads...')
                        
                        try {
                          const res = await fetch('/api/instagram', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              action: 'generate',
                              saveToDb: true,
                              categoryId: importCategory,
                              leads: instagramLeads
                            })
                          })
                          
                          const data = await res.json()
                          
                          if (data.success) {
                            toast.success(`Imported ${data.saved} Instagram leads!`)
                            setInstagramLeads([])
                            loadLeads(filterCategory, filterStatus)
                            fetchDashboard()
                          }
                        } catch (error) {
                          toast.error('Failed to import leads')
                        }
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Import All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {instagramLeads.map((lead, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-pink-100 hover:bg-pink-50/50">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{lead.businessName}</p>
                              <a 
                                href={lead.instagramUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-pink-500 hover:text-pink-600 text-sm"
                              >
                                {lead.instagramHandle}
                              </a>
                              <Badge variant="outline" className="text-xs bg-pink-50">{lead.category}</Badge>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                              <span>{lead.city}, {lead.county}</span>
                              <span>{lead.zipCode}</span>
                              {lead.email && <span className="text-emerald-600">{lead.email}</span>}
                              {lead.phone && <span className="text-blue-600">{lead.phone}</span>}
                            </div>
                            {lead.bio && (
                              <p className="text-xs text-slate-400 mt-1 line-clamp-1">{lead.bio}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-center">
                              <p className="text-lg font-bold text-pink-600">{lead.score}</p>
                              <p className="text-xs text-slate-400">Score</p>
                            </div>
                            <a 
                              href={lead.instagramUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="h-8 w-8 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 flex items-center justify-center text-white"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Generated Leads Results */}
            {generatedLeads && generatedLeads.length > 0 && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Generated Leads ({generatedLeads.length})</CardTitle>
                    <CardDescription>AI-scored leads ready for import</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuLabel>Download Generated Leads</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDownloadGeneratedLeads('csv')}>
                          <FileSpreadsheet className="h-4 w-4 mr-2" />
                          Export as CSV
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadGeneratedLeads('json')}>
                          <FileJson className="h-4 w-4 mr-2" />
                          Export as JSON
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Select value={importCategory} onValueChange={setImportCategory}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={async () => {
                        if (!importCategory) {
                          toast.error('Please select a category')
                          return
                        }
                        
                        toast.info('Importing leads...')
                        
                        try {
                          const res = await fetch('/api/leads/generate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              source: 'import',
                              saveToDb: true,
                              categoryId: importCategory,
                              leads: generatedLeads
                            })
                          })
                          
                          const data = await res.json()
                          
                          if (data.success) {
                            toast.success(`Imported ${data.saved} leads!`)
                            setGeneratedLeads([])
                            loadLeads(filterCategory, filterStatus)
                            fetchDashboard()
                          }
                        } catch (error) {
                          toast.error('Failed to import leads')
                        }
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Import All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {generatedLeads.map((lead, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{lead.businessName}</p>
                              <Badge variant="outline" className="text-xs">{lead.source}</Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{lead.notes?.substring(0, 100)}...</p>
                            {lead.website && (
                              <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">
                                {lead.website}
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-center">
                              <p className="text-lg font-bold text-emerald-600">{lead.score}</p>
                              <p className="text-xs text-slate-400">Score</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Apify Actor Version Management */}
            <Card className="border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  Apify Actor Version Management
                </CardTitle>
                <CardDescription>Create and manage Apify Actor versions with Z-AI powered recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Create New Version */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm text-slate-700">Create New Version</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label>Actor ID</Label>
                        <Input 
                          placeholder="my-username/my-actor" 
                          value={actorId}
                          onChange={(e) => setActorId(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Version Number</Label>
                          <Input 
                            placeholder="0.1" 
                            value={newVersionNumber}
                            onChange={(e) => setNewVersionNumber(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Source Type</Label>
                          <Select value={sourceType} onValueChange={setSourceType}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="GIT_REPO">Git Repository</SelectItem>
                              <SelectItem value="SOURCE_FILES">Source Files</SelectItem>
                              <SelectItem value="GITHUB_GIST">GitHub Gist</SelectItem>
                              <SelectItem value="TARBALL">Tarball URL</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {sourceType === 'GIT_REPO' && (
                        <>
                          <div className="space-y-2">
                            <Label>Git Repository URL</Label>
                            <Input 
                              placeholder="https://github.com/user/repo" 
                              value={gitRepoUrl}
                              onChange={(e) => setGitRepoUrl(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Branch</Label>
                            <Input 
                              placeholder="main" 
                              value={gitBranch}
                              onChange={(e) => setGitBranch(e.target.value)}
                            />
                          </div>
                        </>
                      )}
                      <div className="space-y-2">
                        <Label>Build Tag</Label>
                        <Select value={buildTag} onValueChange={setBuildTag}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="latest">latest</SelectItem>
                            <SelectItem value="beta">beta</SelectItem>
                            <SelectItem value="stable">stable</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button 
                        className="w-full bg-amber-600 hover:bg-amber-700"
                        onClick={async () => {
                          if (!actorId) {
                            toast.error('Please enter an Actor ID')
                            return
                          }
                          
                          setActorLoading(true)
                          toast.info('Creating Actor version...')
                          
                          try {
                            const config: Record<string, unknown> = {
                              versionNumber: newVersionNumber,
                              sourceType,
                              buildTag
                            }
                            
                            if (sourceType === 'GIT_REPO') {
                              config.gitRepoUrl = gitRepoUrl
                              config.gitBranch = gitBranch
                            }
                            
                            const res = await fetch('/api/apify/actor', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                action: 'create',
                                actorId,
                                config
                              })
                            })
                            
                            const data = await res.json()
                            
                            if (data.success) {
                              toast.success(`Version ${newVersionNumber} created!`)
                              setActorVersions(prev => [...prev, {
                                versionNumber: newVersionNumber,
                                sourceType,
                                buildTag,
                                createdAt: new Date().toISOString()
                              }])
                            } else {
                              toast.error(data.error || 'Failed to create version')
                            }
                          } catch (error) {
                            toast.error('Failed to create Actor version')
                          }
                          setActorLoading(false)
                        }}
                        disabled={actorLoading}
                      >
                        {actorLoading ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Version
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* AI Version Recommendation */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm text-slate-700">AI Version Recommendation</h4>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label>Change Description</Label>
                        <Textarea 
                          placeholder="Describe your changes (e.g., 'Added new scraping feature for Instagram profiles')"
                          value={changeDescription}
                          onChange={(e) => setChangeDescription(e.target.value)}
                          rows={3}
                        />
                      </div>
                      <Button 
                        variant="outline"
                        className="w-full"
                        onClick={async () => {
                          if (!actorId || !changeDescription) {
                            toast.error('Please enter Actor ID and change description')
                            return
                          }
                          
                          setActorLoading(true)
                          toast.info('AI analyzing changes...')
                          
                          try {
                            const res = await fetch('/api/apify/actor', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                action: 'recommend-version',
                                actorId,
                                changeDescription
                              })
                            })
                            
                            const data = await res.json()
                            
                            if (data.success && data.recommendation) {
                              setNewVersionNumber(data.recommendation.recommendedVersion)
                              toast.success(`AI recommends version ${data.recommendation.recommendedVersion}`)
                            } else {
                              toast.error(data.error || 'Failed to get recommendation')
                            }
                          } catch (error) {
                            toast.error('Failed to get AI recommendation')
                          }
                          setActorLoading(false)
                        }}
                        disabled={actorLoading}
                      >
                        <Target className="h-4 w-4 mr-2" />
                        Get AI Recommendation
                      </Button>
                    </div>

                    <div className="border-t border-slate-200 pt-4 mt-4">
                      <h4 className="font-medium text-sm text-slate-700 mb-3">AI Code Generator</h4>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label>Actor Type</Label>
                          <Select value={actorType} onValueChange={setActorType}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="scraper">Web Scraper</SelectItem>
                              <SelectItem value="crawler">Web Crawler</SelectItem>
                              <SelectItem value="automation">Automation</SelectItem>
                              <SelectItem value="api">API Integration</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea 
                            placeholder="Describe what the Actor should do..."
                            value={actorDescription}
                            onChange={(e) => setActorDescription(e.target.value)}
                            rows={2}
                          />
                        </div>
                        <Button 
                          variant="outline"
                          className="w-full"
                          onClick={async () => {
                            if (!actorDescription) {
                              toast.error('Please enter a description')
                              return
                            }
                            
                            setActorLoading(true)
                            toast.info('AI generating Actor code...')
                            
                            try {
                              const res = await fetch('/api/apify/actor', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  action: 'generate-code',
                                  actorType,
                                  description: actorDescription
                                })
                              })
                              
                              const data = await res.json()
                              
                              if (data.success && data.code) {
                                setGeneratedCode({
                                  mainJs: data.code.mainJs,
                                  packageJson: data.code.packageJson,
                                  inputSchema: data.code.inputSchema
                                })
                                toast.success('Actor code generated!')
                              } else {
                                toast.error(data.error || 'Failed to generate code')
                              }
                            } catch (error) {
                              toast.error('Failed to generate code')
                            }
                            setActorLoading(false)
                          }}
                          disabled={actorLoading}
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          Generate Code
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Generated Code Display */}
                {generatedCode && (
                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-sm text-slate-700">Generated Actor Code</h4>
                      <Button variant="outline" size="sm" onClick={handleDownloadActorCode}>
                        <Download className="h-4 w-4 mr-2" />
                        Download All
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-slate-500">main.js</span>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(generatedCode.mainJs)
                              toast.success('Copied main.js')
                            }}
                          >
                            Copy
                          </Button>
                        </div>
                        <pre className="text-xs bg-slate-900 text-green-400 p-3 rounded-lg overflow-auto max-h-48">
                          {generatedCode.mainJs}
                        </pre>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-slate-500">package.json</span>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(generatedCode.packageJson)
                              toast.success('Copied package.json')
                            }}
                          >
                            Copy
                          </Button>
                        </div>
                        <pre className="text-xs bg-slate-900 text-blue-400 p-3 rounded-lg overflow-auto max-h-48">
                          {generatedCode.packageJson}
                        </pre>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-slate-500">INPUT_SCHEMA.json</span>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(generatedCode.inputSchema)
                              toast.success('Copied INPUT_SCHEMA.json')
                            }}
                          >
                            Copy
                          </Button>
                        </div>
                        <pre className="text-xs bg-slate-900 text-yellow-400 p-3 rounded-lg overflow-auto max-h-48">
                          {generatedCode.inputSchema}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* Actor Versions List */}
                {actorVersions.length > 0 && (
                  <div className="mt-6 border-t border-slate-200 pt-4">
                    <h4 className="font-medium text-sm text-slate-700 mb-3">Recent Versions</h4>
                    <div className="flex flex-wrap gap-2">
                      {actorVersions.map((version, i) => (
                        <Badge key={i} variant="outline" className="bg-amber-50">
                          v{version.versionNumber} ({version.sourceType})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 5. Existing Apify Integration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  Apify Scrapers (Existing)
                </CardTitle>
                <CardDescription>Scrape real estate agents and properties from Zillow & Realtor.com</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input placeholder="Anaheim, CA" defaultValue="Anaheim, CA" id="apify-location" />
                  </div>
                  <div className="space-y-2">
                    <Label>Data Type</Label>
                    <Select defaultValue="realtor-agents" id="apify-type">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realtor-agents">Realtor.com Agents</SelectItem>
                        <SelectItem value="zillow-agents">Zillow Agents</SelectItem>
                        <SelectItem value="realtor-properties">Realtor.com Properties</SelectItem>
                        <SelectItem value="zillow-properties">Zillow Properties</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>&nbsp;</Label>
                    <Button 
                      className="w-full bg-amber-600 hover:bg-amber-700"
                      onClick={async () => {
                        const location = (document.getElementById('apify-location') as HTMLInputElement)?.value || 'Anaheim, CA'
                        const selectEl = document.getElementById('apify-type')
                        const selectValue = selectEl?.textContent?.includes('Zillow') ? 'zillow-agents' : 'realtor-agents'
                        
                        toast.info('Starting Apify scrape...')
                        
                        try {
                          const res = await fetch('/api/apify', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              scrapeType: selectValue,
                              location
                            })
                          })
                          
                          const data = await res.json()
                          
                          if (data.success) {
                            toast.success(`Scrape started! Run ID: ${data.runId}`)
                          } else {
                            toast.error(data.error || 'Failed to start scrape')
                          }
                        } catch (error) {
                          toast.error('Failed to start Apify scraping')
                        }
                      }}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Run Apify
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Data Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-emerald-600">{dashboardData?.totalLeads || 0}</p>
                    <p className="text-xs text-slate-500 mt-1">Total Leads</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-teal-600">{dashboardData?.totalLocations || 0}</p>
                    <p className="text-xs text-slate-500 mt-1">Target ZIPs</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-amber-600">{categories.length}</p>
                    <p className="text-xs text-slate-500 mt-1">Categories</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-violet-600">{generatedLeads?.length || 0}</p>
                    <p className="text-xs text-slate-500 mt-1">Generated</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Geo Intelligence Tab */}
          <TabsContent value="geo" className="space-y-6">
            {/* Interactive Map */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-emerald-500" />
                  Service Area Map
                </CardTitle>
                <CardDescription>Visual overview of your target service areas in Orange County & LA County</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden border border-slate-200">
                  {/* Static OpenStreetMap image placeholder for Orange County area */}
                  <img 
                    src="https://www.openstreetmap.org/export/embed.html?bbox=-118.2%2C33.6%2C-117.5%2C34.0&layer=mapnik&marker=33.8%2C-117.9"
                    alt="Service Area Map"
                    className="w-full h-[400px] object-cover bg-slate-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      target.nextElementSibling?.classList.remove('hidden')
                    }}
                  />
                  <div className="hidden w-full h-[400px] bg-slate-100 flex items-center justify-center">
                    <div className="text-center text-slate-400">
                      <Globe className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p>Interactive map coming soon</p>
                      <p className="text-xs mt-2">Service Area: Orange County & LA County, CA</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {/* OSM Business Scraper */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-amber-500" />
                    OSM Business Scraper
                  </CardTitle>
                  <CardDescription>Find businesses in your service area using OpenStreetMap</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Business Category</Label>
                    <Select value={osmCategory} onValueChange={setOsmCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="real_estate">Real Estate</SelectItem>
                        <SelectItem value="insurance">Insurance</SelectItem>
                        <SelectItem value="property_management">Property Management</SelectItem>
                        <SelectItem value="contractor">Contractor</SelectItem>
                        <SelectItem value="solar">Solar</SelectItem>
                        <SelectItem value="home_inspector">Home Inspector</SelectItem>
                        <SelectItem value="mortgage">Mortgage</SelectItem>
                        <SelectItem value="restoration">Restoration</SelectItem>
                        <SelectItem value="landscaping">Landscaping</SelectItem>
                        <SelectItem value="painting">Painting</SelectItem>
                        <SelectItem value="gutter">Gutter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>ZIP Code</Label>
                    <Select value={osmZipCode} onValueChange={setOsmZipCode}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select ZIP code" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map(loc => (
                          <SelectItem key={loc.id} value={loc.zipCode}>
                            {loc.city} - {loc.zipCode}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Search Radius (miles)</Label>
                    <Input 
                      type="number" 
                      value={osmRadius} 
                      onChange={(e) => setOsmRadius(e.target.value)}
                      min={1}
                      max={50}
                    />
                  </div>
                  <Button 
                    className="w-full"
                    onClick={async () => {
                      if (!osmZipCode) {
                        toast.error('Please select a ZIP code')
                        return
                      }
                      setGeoLoading(true)
                      try {
                        const res = await fetch(`/api/geo/osm?action=search&category=${osmCategory}&zipCode=${osmZipCode}&radius=${osmRadius}`)
                        const data = await res.json()
                        if (data.success && data.results) {
                          setOsmResults(data.results)
                          toast.success(`Found ${data.results.length} businesses`)
                        } else {
                          toast.error(data.error || 'Failed to search OSM')
                        }
                      } catch (error) {
                        toast.error('Failed to search OSM')
                      }
                      setGeoLoading(false)
                    }}
                    disabled={geoLoading}
                  >
                    {geoLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4 mr-2" />
                        Search OSM
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Service Area Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-teal-500" />
                    Service Area Analysis
                  </CardTitle>
                  <CardDescription>Coverage statistics and revenue potential</CardDescription>
                </CardHeader>
                <CardContent>
                  {coverageData ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 rounded-lg bg-emerald-50">
                          <p className="text-2xl font-bold text-emerald-600">{coverageData.coveredZips.length}</p>
                          <p className="text-xs text-slate-500">Covered ZIPs</p>
                        </div>
                        <div className="text-center p-4 rounded-lg bg-teal-50">
                          <p className="text-2xl font-bold text-teal-600">{coverageData.totalBusinesses}</p>
                          <p className="text-xs text-slate-500">Total Businesses</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-lg bg-amber-50">
                        <p className="text-sm text-slate-600">Potential Revenue</p>
                        <p className="text-2xl font-bold text-amber-600">${coverageData.potentialRevenue.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">Covered ZIP Codes:</p>
                        <div className="flex flex-wrap gap-1">
                          {coverageData.coveredZips.map(zip => (
                            <Badge key={zip} variant="outline">{zip}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Button 
                        variant="outline"
                        className="w-full"
                        onClick={async () => {
                          setGeoLoading(true)
                          try {
                            const res = await fetch('/api/geo/isochrone?action=coverage')
                            const data = await res.json()
                            if (data.success) {
                              setCoverageData(data)
                              toast.success('Coverage data loaded')
                            } else {
                              toast.error(data.error || 'Failed to load coverage')
                            }
                          } catch (error) {
                            toast.error('Failed to load coverage data')
                          }
                          setGeoLoading(false)
                        }}
                        disabled={geoLoading}
                      >
                        <RefreshCw className={`h-4 w-4 mr-2 ${geoLoading ? 'animate-spin' : ''}`} />
                        Load Coverage Data
                      </Button>
                      <p className="text-xs text-slate-400 text-center">
                        Click to analyze your service area coverage
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* OSM Results */}
            {osmResults.length > 0 && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>OSM Search Results</CardTitle>
                    <CardDescription>{osmResults.length} businesses found</CardDescription>
                  </div>
                  <Button
                    onClick={async () => {
                      try {
                        let imported = 0
                        for (const result of osmResults) {
                          // Find matching category
                          const matchingCategory = categories.find(c => 
                            c.name.toLowerCase().includes(osmCategory.replace('_', ' ')) ||
                            osmCategory.includes(c.name.toLowerCase().replace(' ', '_'))
                          )
                          
                          if (matchingCategory) {
                            const res = await fetch('/api/leads', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                businessName: result.name,
                                email: `contact@${result.name.toLowerCase().replace(/\s+/g, '')}.com`,
                                address: result.address,
                                phone: result.phone,
                                website: result.website,
                                categoryId: matchingCategory.id,
                                status: 'PENDING',
                                score: 50
                              })
                            })
                            if (res.ok) imported++
                          }
                        }
                        toast.success(`Imported ${imported} leads from OSM`)
                        setOsmResults([])
                        loadLeads(filterCategory, filterStatus)
                        fetchDashboard()
                      } catch (error) {
                        toast.error('Failed to import leads')
                      }
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Import All as Leads
                  </Button>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {osmResults.map((result, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50">
                          <div>
                            <p className="font-medium">{result.name}</p>
                            <p className="text-xs text-slate-500">{result.type} • {result.address || 'No address'}</p>
                          </div>
                          <Badge variant="outline">{result.type}</Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Market Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-violet-500" />
                  Market Analysis
                </CardTitle>
                <CardDescription>Market opportunities and competitive insights</CardDescription>
              </CardHeader>
              <CardContent>
                {marketData ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Top Business Categories</p>
                      <div className="space-y-2">
                        {marketData.topCategories.map((cat, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <span className="text-sm">{cat.category}</span>
                            <Badge variant="outline">{cat.count} businesses</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50">
                      <p className="text-sm text-slate-600">Average Distance to Business</p>
                      <p className="text-xl font-bold">{marketData.avgDistance.toFixed(1)} miles</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Opportunity Areas</p>
                      <div className="space-y-2">
                        {marketData.opportunities.map((opp, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded bg-emerald-50">
                            <span className="text-sm">{opp.area}</span>
                            <span className="text-sm font-medium text-emerald-600">${opp.potential.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Button 
                      variant="outline"
                      className="w-full"
                      onClick={async () => {
                        setGeoLoading(true)
                        try {
                          const res = await fetch('/api/geo/isochrone?action=market-analysis')
                          const data = await res.json()
                          if (data.success) {
                            setMarketData(data)
                            toast.success('Market analysis loaded')
                          } else {
                            toast.error(data.error || 'Failed to load analysis')
                          }
                        } catch (error) {
                          toast.error('Failed to load market analysis')
                        }
                        setGeoLoading(false)
                      }}
                      disabled={geoLoading}
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Load Market Analysis
                    </Button>
                    <p className="text-xs text-slate-400 text-center">
                      Analyze market opportunities in your service area
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Assistant Tab - Powered by OpenRouter & Z-AI */}
          <TabsContent value="ai" className="space-y-6">
            {/* AI Status Banner */}
            <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-600" />
                  AI Assistant - Powered by OpenRouter & Z-AI
                </CardTitle>
                <CardDescription>Intelligent lead generation, analysis, and outreach powered by Claude, GPT-4, and more</CardDescription>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {/* AI Lead Analyzer */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    AI Lead Analyzer
                  </CardTitle>
                  <CardDescription>Analyze lead quality and get strategic recommendations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Business Name</Label>
                    <Input placeholder="ABC Real Estate" id="ai-business-name" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select defaultValue="real-estate" id="ai-category">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="real-estate">Real Estate</SelectItem>
                          <SelectItem value="home-inspector">Home Inspector</SelectItem>
                          <SelectItem value="property-manager">Property Manager</SelectItem>
                          <SelectItem value="insurance">Insurance Agent</SelectItem>
                          <SelectItem value="contractor">Contractor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input placeholder="Anaheim, CA" id="ai-location" defaultValue="Anaheim, CA" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Website (optional)</Label>
                    <Input placeholder="https://example.com" id="ai-website" />
                  </div>
                  <div className="space-y-2">
                    <Label>Additional Notes</Label>
                    <Textarea placeholder="Any additional information about this lead..." id="ai-notes" rows={2} />
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    onClick={async () => {
                      const businessName = (document.getElementById('ai-business-name') as HTMLInputElement)?.value
                      const category = (document.getElementById('ai-category') as HTMLElement)?.textContent || 'Real Estate'
                      const location = (document.getElementById('ai-location') as HTMLInputElement)?.value || 'Anaheim, CA'
                      const website = (document.getElementById('ai-website') as HTMLInputElement)?.value
                      const notes = (document.getElementById('ai-notes') as HTMLTextAreaElement)?.value

                      if (!businessName) {
                        toast.error('Please enter a business name')
                        return
                      }

                      setAiLoading(true)
                      toast.info('AI is analyzing the lead...')

                      try {
                        const res = await fetch('/api/ai', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            action: 'analyze',
                            data: { businessName, category, location, website, notes }
                          })
                        })

                        const data = await res.json()

                        if (data.success) {
                          setAiAnalysis(data.analysis)
                          toast.success('Lead analyzed!')
                        } else {
                          toast.error(data.error || 'Analysis failed')
                        }
                      } catch (error) {
                        toast.error('Failed to analyze lead')
                      }
                      setAiLoading(false)
                    }}
                    disabled={aiLoading}
                  >
                    {aiLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Target className="h-4 w-4 mr-2" />
                        Analyze Lead
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* AI Email Generator */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-emerald-500" />
                    AI Email Generator
                  </CardTitle>
                  <CardDescription>Generate personalized outreach emails instantly</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Business Name</Label>
                    <Input placeholder="ABC Real Estate" id="email-business" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Contact Name</Label>
                      <Input placeholder="John Smith" id="email-contact" />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select defaultValue="real-estate" id="email-category">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="real-estate">Real Estate</SelectItem>
                          <SelectItem value="home-inspector">Home Inspector</SelectItem>
                          <SelectItem value="property-manager">Property Manager</SelectItem>
                          <SelectItem value="insurance">Insurance Agent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Lead Score (0-100)</Label>
                    <Input type="number" placeholder="75" id="email-score" defaultValue="75" />
                  </div>
                  <div className="space-y-2">
                    <Label>Key Talking Points (comma-separated)</Label>
                    <Input placeholder="roofing referrals, partnership, mutual benefit" id="email-points" />
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                    onClick={async () => {
                      const businessName = (document.getElementById('email-business') as HTMLInputElement)?.value
                      const contactName = (document.getElementById('email-contact') as HTMLInputElement)?.value
                      const category = (document.getElementById('email-category') as HTMLElement)?.textContent || 'Real Estate'
                      const score = parseInt((document.getElementById('email-score') as HTMLInputElement)?.value) || 75
                      const talkingPoints = (document.getElementById('email-points') as HTMLInputElement)?.value?.split(',').map(p => p.trim())

                      if (!businessName) {
                        toast.error('Please enter a business name')
                        return
                      }

                      setAiLoading(true)
                      toast.info('AI is generating email...')

                      try {
                        const res = await fetch('/api/ai', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            action: 'generate_email',
                            data: { businessName, contactName, category, score, talkingPoints }
                          })
                        })

                        const data = await res.json()

                        if (data.success) {
                          setGeneratedEmail(data.email)
                          toast.success('Email generated!')
                        } else {
                          toast.error(data.error || 'Email generation failed')
                        }
                      } catch (error) {
                        toast.error('Failed to generate email')
                      }
                      setAiLoading(false)
                    }}
                    disabled={aiLoading}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Generate Email
                  </Button>
                </CardContent>
              </Card>

              {/* AI Smart Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-purple-500" />
                    AI Smart Search
                  </CardTitle>
                  <CardDescription>AI-powered lead discovery with automatic scoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>What are you looking for?</Label>
                    <Input placeholder="real estate agents, home inspectors..." id="smart-query" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input placeholder="Anaheim, CA" id="smart-location" defaultValue="Orange County, CA" />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select defaultValue="Real Estate" id="smart-category">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Real Estate">Real Estate</SelectItem>
                          <SelectItem value="Home Inspector">Home Inspector</SelectItem>
                          <SelectItem value="Property Manager">Property Manager</SelectItem>
                          <SelectItem value="Insurance">Insurance</SelectItem>
                          <SelectItem value="Contractor">Contractor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    onClick={async () => {
                      const query = (document.getElementById('smart-query') as HTMLInputElement)?.value
                      const location = (document.getElementById('smart-location') as HTMLInputElement)?.value || 'Orange County, CA'
                      const category = (document.getElementById('smart-category') as HTMLElement)?.textContent || 'Real Estate'

                      if (!query) {
                        toast.error('Please enter what you are looking for')
                        return
                      }

                      setAiLoading(true)
                      toast.info('AI is searching and scoring leads...')

                      try {
                        const res = await fetch('/api/ai', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            action: 'smart_search',
                            data: { query, location, category }
                          })
                        })

                        const data = await res.json()

                        if (data.success) {
                          setGeneratedLeads(data.leads)
                          toast.success(`Found ${data.total} AI-scored leads!`)
                        } else {
                          toast.error(data.error || 'Search failed')
                        }
                      } catch (error) {
                        toast.error('Failed to search')
                      }
                      setAiLoading(false)
                    }}
                    disabled={aiLoading}
                  >
                    <Search className="h-4 w-4 mr-2" />
                    AI Smart Search
                  </Button>
                </CardContent>
              </Card>

              {/* Market Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-amber-500" />
                    AI Market Analysis
                  </CardTitle>
                  <CardDescription>Get AI-powered market insights and opportunities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input placeholder="Orange County, CA" id="market-location" defaultValue="Orange County, CA" />
                    </div>
                    <div className="space-y-2">
                      <Label>Industry</Label>
                      <Select defaultValue="Real Estate" id="market-category">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Real Estate">Real Estate</SelectItem>
                          <SelectItem value="Home Inspection">Home Inspection</SelectItem>
                          <SelectItem value="Property Management">Property Management</SelectItem>
                          <SelectItem value="Roofing">Roofing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button 
                    className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                    onClick={async () => {
                      const location = (document.getElementById('market-location') as HTMLInputElement)?.value || 'Orange County, CA'
                      const category = (document.getElementById('market-category') as HTMLElement)?.textContent || 'Real Estate'

                      setAiLoading(true)
                      toast.info('AI is analyzing the market...')

                      try {
                        const res = await fetch('/api/ai', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            action: 'market_analysis',
                            data: { location, category }
                          })
                        })

                        const data = await res.json()

                        if (data.success) {
                          setMarketAnalysis(data.market)
                          toast.success('Market analysis complete!')
                        } else {
                          toast.error(data.error || 'Analysis failed')
                        }
                      } catch (error) {
                        toast.error('Failed to analyze market')
                      }
                      setAiLoading(false)
                    }}
                    disabled={aiLoading}
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Analyze Market
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* AI Analysis Results */}
            {aiAnalysis && (
              <Card className="border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    Lead Analysis Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-4 rounded-lg bg-blue-50">
                      <p className="text-3xl font-bold text-blue-600">{aiAnalysis.score}</p>
                      <p className="text-sm text-slate-500">Quality Score</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-emerald-50">
                      <p className="text-xl font-bold text-emerald-600">{aiAnalysis.value}</p>
                      <p className="text-sm text-slate-500">Partnership Value</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-purple-50">
                      <p className="text-sm font-bold text-purple-600">Strategy Ready</p>
                      <p className="text-sm text-slate-500">AI Recommended</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="font-medium mb-2">Recommended Strategy:</p>
                      <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">{aiAnalysis.strategy}</p>
                    </div>
                    <div>
                      <p className="font-medium mb-2">Key Talking Points:</p>
                      <div className="flex flex-wrap gap-2">
                        {aiAnalysis.talkingPoints?.map((point: string, i: number) => (
                          <Badge key={i} variant="outline" className="bg-emerald-50">{point}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Generated Email */}
            {generatedEmail && (
              <Card className="border-emerald-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-emerald-500" />
                    Generated Email
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="font-medium mb-2">Subject:</p>
                      <p className="text-sm bg-slate-50 p-3 rounded-lg">{generatedEmail.subject}</p>
                    </div>
                    <div>
                      <p className="font-medium mb-2">Body:</p>
                      <pre className="text-sm bg-slate-50 p-4 rounded-lg whitespace-pre-wrap font-sans">{generatedEmail.body}</pre>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          navigator.clipboard.writeText(generatedEmail.body)
                          toast.success('Email copied to clipboard!')
                        }}
                      >
                        Copy to Clipboard
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(`Subject: ${generatedEmail.subject}\n\n${generatedEmail.body}`)
                          toast.success('Full email copied!')
                        }}
                      >
                        Copy with Subject
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Market Analysis Results */}
            {marketAnalysis && (
              <Card className="border-amber-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-amber-500" />
                    Market Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap bg-slate-50 p-4 rounded-lg text-sm">
                      {marketAnalysis.analysis}
                    </pre>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    Generated: {new Date(marketAnalysis.generatedAt).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* AI API Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-500" />
                  AI API Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-50 to-indigo-50">
                    <Zap className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">OpenRouter</p>
                    <p className="text-xs text-emerald-600">Connected</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50">
                    <Globe className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">Z-AI SDK</p>
                    <p className="text-xs text-emerald-600">Active</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                    <Target className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">Lead Scoring</p>
                    <p className="text-xs text-emerald-600">AI-Powered</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50">
                    <Mail className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">Email Gen</p>
                    <p className="text-xs text-emerald-600">AI-Powered</p>
                  </div>
                </div>
                <div className="mt-4 p-4 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500 text-center">
                    Powered by OpenRouter (Claude, GPT-4, Llama) + Z-AI Web Search | 
                    <span className="text-purple-600 font-medium"> SNew Roof AI Assistant</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Downloads Tab - Professional Export Center */}
          <TabsContent value="downloads" className="space-y-6">
            {/* Download Center Header */}
            <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <span className="text-emerald-700">S NEW ROOF</span>
                    <span className="text-slate-600 ml-2">Export Center</span>
                  </div>
                </CardTitle>
                <CardDescription className="text-base">
                  Professional branded reports and data exports for your lead generation campaign
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                <CardContent className="pt-6 text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 opacity-80" />
                  <p className="text-3xl font-bold">{dashboardData?.totalLeads || 0}</p>
                  <p className="text-sm opacity-80">Total Leads</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
                <CardContent className="pt-6 text-center">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-80" />
                  <p className="text-3xl font-bold">{dashboardData?.leadsByStatus.find(s => s.status === 'PARTNERED')?._count.id || 0}</p>
                  <p className="text-sm opacity-80">Partnerships</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
                <CardContent className="pt-6 text-center">
                  <MapPin className="h-8 w-8 mx-auto mb-2 opacity-80" />
                  <p className="text-3xl font-bold">{dashboardData?.totalLocations || 0}</p>
                  <p className="text-sm opacity-80">Locations</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="pt-6 text-center">
                  <Target className="h-8 w-8 mx-auto mb-2 opacity-80" />
                  <p className="text-3xl font-bold">{dashboardData?.totalTemplates || 0}</p>
                  <p className="text-sm opacity-80">Templates</p>
                </CardContent>
              </Card>
            </div>

            {/* Professional Reports Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileDown className="h-5 w-5 text-emerald-600" />
                  Professional Reports
                </CardTitle>
                <CardDescription>
                  Generate branded PDF reports ready for presentations and client meetings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="border-2 border-emerald-200 hover:border-emerald-400 transition-colors cursor-pointer" 
                        onClick={() => window.open('/api/download?type=leads&format=html', '_blank')}>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mx-auto mb-4">
                          <FileSpreadsheet className="h-8 w-8 text-emerald-600" />
                        </div>
                        <h3 className="font-semibold text-lg mb-1">Lead Pipeline Report</h3>
                        <p className="text-sm text-slate-500 mb-4">Complete lead pipeline with status tracking</p>
                        <Badge className="bg-emerald-100 text-emerald-700">PDF Ready</Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-2 border-teal-200 hover:border-teal-400 transition-colors cursor-pointer"
                        onClick={() => window.open('/api/download?type=categories&format=html', '_blank')}>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center mx-auto mb-4">
                          <Target className="h-8 w-8 text-teal-600" />
                        </div>
                        <h3 className="font-semibold text-lg mb-1">Category Analysis</h3>
                        <p className="text-sm text-slate-500 mb-4">Lead distribution by business category</p>
                        <Badge className="bg-teal-100 text-teal-700">PDF Ready</Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="border-2 border-cyan-200 hover:border-cyan-400 transition-colors cursor-pointer"
                        onClick={() => window.open('/api/download?type=locations&format=html', '_blank')}>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center mx-auto mb-4">
                          <MapPin className="h-8 w-8 text-cyan-600" />
                        </div>
                        <h3 className="font-semibold text-lg mb-1">Location Coverage</h3>
                        <p className="text-sm text-slate-500 mb-4">Geographic analysis by ZIP code</p>
                        <Badge className="bg-cyan-100 text-cyan-700">PDF Ready</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Data Exports Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Archive className="h-5 w-5 text-purple-600" />
                  Data Exports
                </CardTitle>
                <CardDescription>
                  Export your data in CSV or JSON format for CRM integration and analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Leads Export */}
                  <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                        <Users className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium">Lead Database</p>
                        <p className="text-sm text-slate-500">{dashboardData?.totalLeads || 0} records</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDownloadLeads('csv')}>
                        <FileSpreadsheet className="h-4 w-4 mr-1" /> CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDownloadLeads('json')}>
                        <FileJson className="h-4 w-4 mr-1" /> JSON
                      </Button>
                    </div>
                  </div>
                  
                  {/* Locations Export */}
                  <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                        <MapPin className="h-5 w-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-medium">Target Locations</p>
                        <p className="text-sm text-slate-500">{dashboardData?.totalLocations || 0} ZIP codes</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDownloadLocations('csv')}>
                        <FileSpreadsheet className="h-4 w-4 mr-1" /> CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDownloadLocations('json')}>
                        <FileJson className="h-4 w-4 mr-1" /> JSON
                      </Button>
                    </div>
                  </div>
                  
                  {/* Categories Export */}
                  <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Target className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Business Categories</p>
                        <p className="text-sm text-slate-500">{categories.length} categories</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDownloadCategories('csv')}>
                        <FileSpreadsheet className="h-4 w-4 mr-1" /> CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDownloadCategories('json')}>
                        <FileJson className="h-4 w-4 mr-1" /> JSON
                      </Button>
                    </div>
                  </div>
                  
                  {/* Instagram Leads Export */}
                  <div className="flex items-center justify-between p-4 rounded-lg border border-pink-200 bg-gradient-to-r from-pink-50 to-purple-50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center">
                        <svg className="h-5 w-5 text-pink-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium">Instagram Leads</p>
                        <p className="text-sm text-slate-500">{instagramLeads.length} profiles discovered</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDownloadInstagramLeads('csv')} disabled={instagramLeads.length === 0}>
                        <FileSpreadsheet className="h-4 w-4 mr-1" /> CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDownloadInstagramLeads('json')} disabled={instagramLeads.length === 0}>
                        <FileJson className="h-4 w-4 mr-1" /> JSON
                      </Button>
                    </div>
                  </div>
                  
                  {/* Generated Leads Export */}
                  <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <Zap className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">Generated Leads</p>
                        <p className="text-sm text-slate-500">{generatedLeads.length} AI-discovered leads</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDownloadGeneratedLeads('csv')} disabled={generatedLeads.length === 0}>
                        <FileSpreadsheet className="h-4 w-4 mr-1" /> CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDownloadGeneratedLeads('json')} disabled={generatedLeads.length === 0}>
                        <FileJson className="h-4 w-4 mr-1" /> JSON
                      </Button>
                    </div>
                  </div>
                  
                  {/* Actor Code Export */}
                  {generatedCode && (
                    <div className="flex items-center justify-between p-4 rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                          <FileJson className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium">Apify Actor Code</p>
                          <p className="text-sm text-slate-500">main.js, package.json, INPUT_SCHEMA.json</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleDownloadActorCode}>
                        <FileDown className="h-4 w-4 mr-1" /> Download
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Complete Export */}
            <Card className="border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                      <Archive className="h-7 w-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">Complete Database Export</h3>
                      <p className="text-sm text-slate-600">Download all your data in a single JSON file with S NEW ROOF branding</p>
                    </div>
                  </div>
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                    onClick={handleDownloadAllData}
                  >
                    <Download className="h-5 w-5 mr-2" />
                    Export Everything
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Export Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Export Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">File Formats</h4>
                    <ul className="space-y-1 text-slate-600">
                      <li className="flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                        <span><strong>CSV</strong> - Spreadsheet compatible (Excel, Google Sheets)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <FileJson className="h-4 w-4 text-blue-500" />
                        <span><strong>JSON</strong> - Developer friendly, API integration</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <FileDown className="h-4 w-4 text-purple-500" />
                        <span><strong>HTML</strong> - Print-ready professional reports</span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Branding Included</h4>
                    <ul className="space-y-1 text-slate-600">
                      <li>✓ S NEW ROOF company branding</li>
                      <li>✓ Export date and timestamp</li>
                      <li>✓ Record count and metadata</li>
                      <li>✓ Professional formatting</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
            <p>© 2024 SNew Roof - Lead Generation Campaign Manager</p>
            <p>Orange County & Los Angeles County, CA</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
