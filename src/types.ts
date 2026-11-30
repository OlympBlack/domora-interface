export type Role = {
  id: number
  slug: string
  name: string
}

export type User = {
  id: number
  name: string
  email: string
  phone: string | null
  partner_type: string | null
  company_name: string | null
  registration_number: string | null
  professional_status: string
  account_status: string
  city: string | null
  address: string | null
  bio: string | null
  avatar: string | null
  show_phone: boolean
  show_email: boolean
  email_verified_at: string | null
  roles: Role[]
  created_at: string | null
}

export type Property = {
  id: number
  property_type: string
  address: string
  city: string
  neighborhood: string | null
  latitude: string | null
  longitude: string | null
  surface: string
  rooms: number
  bedrooms: number
  bathrooms: number
  floor: number | null
  year_built: number | null
  features: string[]
  description: string | null
  certification_status: string
}

export type ListingMedia = {
  id: number
  type: string
  url: string
  path: string
  sort_order: number
  moderation_status: string
}

export type Listing = {
  id: number
  title: string
  description: string
  kind: string
  price: string
  city: string
  status: string
  availability: string
  is_available_immediately: boolean
  available_from: string | null
  views_count: number
  published_at: string | null
  created_at: string | null
  updated_at: string | null
  rejection_note: string | null
  rejection_reason?: string | null
  property?: Property | null
  media?: ListingMedia[]
  is_favorite?: boolean
  partner?: {
    id: number
    name: string
    avatar: string | null
    city: string | null
    company_name: string | null
    professional_status: string
    member_since: string | null
    phone: string | null
    email: string | null
  } | null
}

export type PaginationMeta = {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type Paginated<T> = {
  data: T[]
  meta?: PaginationMeta
  current_page?: number
  last_page?: number
  per_page?: number
  total?: number
}

export type HomePayload = {
  featured: Listing[]
  cities: { city: string; listings_count: number }[]
  stats: { listings: number; partners: number; cities: number }
}

export type AppNotification = {
  id: number
  type: string
  title: string
  body: string
  data: Record<string, unknown>
  read_at: string | null
  created_at: string
}

export type Favorite = Listing

export type SavedSearch = {
  id: number
  name: string
  criteria: Record<string, unknown>
  alerts_enabled: boolean
  created_at: string
}

export type Interest = {
  id: number
  listing_id: number
  listing_title: string | null
  percentage: string
  guaranteed_amount: string
  status: string
  note: string | null
  created_at: string
}

export type Visit = {
  id: number
  listing_id: number
  listing_title: string | null
  scheduled_at: string
  status: string
  message: string | null
  requester?: { id: number; name: string }
  owner?: { id: number; name: string }
  created_at: string
}

export type Recommendation = {
  id: number
  name: string
  email: string
  phone: string | null
  description: string | null
  status: string
  created_at: string
}

export type WantedListing = {
  id: number
  title: string
  description: string | null
  city: string
  property_type: string
  budget_min: string | null
  budget_max: string | null
  surface_min: string | null
  rooms: number | null
  status: string
  user?: { id: number; name: string; city: string | null } | null
  created_at: string
}

export type AdminOverview = {
  stats: Record<string, number>
  monthly: { label: string; listings: number; contacts: number }[]
  queue: Listing[]
}

export type ContactMessage = {
  id: number
  listing_id: number
  listing_title: string | null
  visitor_name: string
  visitor_email: string
  visitor_phone: string | null
  message: string
  status: string
  created_at: string
}

export type Report = {
  id: number
  reason: string
  details: string | null
  status: string
  reporter?: { id: number; name: string }
  reportable?: { id: number; title?: string; name?: string }
  created_at: string
}

export type Certification = {
  id: number
  status: string
  note: string | null
  property?: Property & { user?: { id: number; name: string; email: string } }
  created_at: string
}

export type AppSetting = {
  id: number
  key: string
  value: string
}

export type AuditLog = {
  id: number
  action: string
  subject_type: string | null
  subject_id: number | null
  details: Record<string, unknown> | null
  user?: { id: number; name: string }
  created_at: string
}
