export type UserRole = 'admin' | 'manager' | 'coordinator' | 'viewer'

export type Platform = 'instagram' | 'youtube' | 'tiktok' | 'twitter' | 'linkedin'

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'cancelled'

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'overdue' | 'cancelled'

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'

export type NotificationType = 'campaign' | 'payment' | 'approval' | 'reminder' | 'system'

export type DeliverableStatus = 'pending' | 'submitted' | 'approved' | 'rejected'

export interface Address {
  street: string
  city: string
  state: string
  country: string
  zipCode: string
}

export interface ContactPerson {
  name: string
  email: string
  phone: string
  role: string
}

export interface Brand {
  id: string
  name: string
  industry: string
  website: string
  logo?: string
  description: string
  address: Address
  contact: ContactPerson
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export interface Client {
  id: string
  brandId: string
  companyName: string
  contact: ContactPerson
  billingEmail: string
  taxId?: string
  address: Address
  contractValue: number
  status: 'active' | 'inactive' | 'prospect'
  notes: string
  createdAt: string
  updatedAt: string
}

export interface SocialProfile {
  platform: Platform
  handle: string
  url: string
  followers: number
  engagementRate: number
}

export interface Document {
  id: string
  name: string
  type: 'contract' | 'kyc' | 'invoice' | 'other'
  url: string
  uploadedAt: string
}

export interface Influencer {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  niche: string[]
  location: string
  platforms: SocialProfile[]
  rateCard: {
    post: number
    story: number
    reel: number
    video: number
  }
  status: 'active' | 'inactive' | 'blacklisted'
  documents: Document[]
  notes: string
  createdAt: string
  updatedAt: string
}

export interface Deliverable {
  id: string
  title: string
  type: 'post' | 'story' | 'reel' | 'video' | 'live'
  dueDate: string
  status: DeliverableStatus
  submittedAt?: string
  notes: string
}

export interface CampaignInfluencer {
  influencerId: string
  fee: number
  deliverables: Deliverable[]
  paymentStatus: PaymentStatus
}

export interface CampaignMetrics {
  reach: number
  impressions: number
  engagement: number
  clicks: number
  conversions: number
  roi: number
}

export interface Campaign {
  id: string
  name: string
  brandId: string
  clientId: string
  description: string
  budget: number
  spent: number
  startDate: string
  endDate: string
  status: CampaignStatus
  influencers: CampaignInfluencer[]
  metrics: CampaignMetrics
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: NotificationType
  read: boolean
  link?: string
  createdAt: string
}

export interface Message {
  id: string
  campaignId?: string
  senderId: string
  senderName: string
  recipientId: string
  recipientName: string
  subject: string
  body: string
  read: boolean
  createdAt: string
}

export interface Payment {
  id: string
  campaignId: string
  influencerId: string
  amount: number
  currency: string
  status: PaymentStatus
  dueDate: string
  paidDate?: string
  method?: string
  reference?: string
  notes: string
  createdAt: string
}

export interface InvoiceLineItem {
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  clientId: string
  campaignId?: string
  lineItems: InvoiceLineItem[]
  subtotal: number
  tax: number
  total: number
  status: InvoiceStatus
  issueDate: string
  dueDate: string
  paidDate?: string
  notes: string
  createdAt: string
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  lastActive: string
  status: 'active' | 'inactive'
}

export interface AppState {
  brands: Brand[]
  clients: Client[]
  influencers: Influencer[]
  campaigns: Campaign[]
  notifications: Notification[]
  messages: Message[]
  payments: Payment[]
  invoices: Invoice[]
  teamMembers: TeamMember[]
}
