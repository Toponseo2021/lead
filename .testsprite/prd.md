# S NEW ROOF - Product Requirements Document

## Project Overview

S NEW ROOF is a professional lead generation campaign manager for a roofing company operating in Orange County and Los Angeles County, California. The application helps discover, manage, and convert leads from various sources including web search, Instagram, and OpenStreetMap.

## Business Objectives

1. **Automate Lead Discovery**: Find potential business partners (real estate agents, property managers, contractors, etc.) in target locations
2. **Streamline Lead Management**: Track leads through the pipeline from discovery to partnership
3. **AI-Powered Outreach**: Generate personalized emails and analyze lead quality
4. **Professional Reporting**: Export branded reports for business analysis

## Target Users

- **Primary**: S NEW ROOF sales team managing lead generation campaigns
- **Secondary**: Business development managers tracking partnerships

## Service Area

### Orange County (38 ZIP Codes)
- Fullerton (92831-92838)
- Anaheim (92801-92807)
- Brea (92821-92823)
- Placentia (92870-92871)
- Yorba Linda (92885-92887)
- La Habra (90631-90633)
- Buena Park (90620-90624)
- Orange (92865-92869)
- Stanton (90680)
- Cypress (90630)
- Villa Park (92861)

### Los Angeles County (19 ZIP Codes)
- La Mirada (90637-90639)
- Whittier (90601-90605)
- Santa Fe Springs (90607, 90670, 90671)
- Norwalk (90650-90652)
- Cerritos (90701, 90703)
- Hacienda Heights (91745)
- Rowland Heights (91748)
- Diamond Bar (91765)

## Feature Specifications

### 1. Dashboard
**Description**: Central hub showing key metrics and recent activity

**Components**:
- Total leads counter with status breakdown
- Monthly goals progress (contacts/partnerships)
- Lead category distribution chart
- Recent leads list with status badges
- Quick action buttons

**User Flows**:
- View overall campaign health
- Track goal progress
- Navigate to specific leads

### 2. Lead Management
**Description**: Full CRUD operations for lead database

**Fields**:
- Business Name (required)
- Contact Name
- Email (required)
- Phone
- Address
- Website
- Category (required, linked to LeadCategory)
- Location (linked to TargetLocation)
- Score (0-100)
- Status (PENDING, CONTACTED, RESPONDED, PARTNERED, DECLINED)
- Notes

**Actions**:
- Add new lead
- Edit lead details
- Delete lead (with confirmation)
- Filter by category/status
- Search by name/email

### 3. Lead Generation (AI-Powered)
**Description**: Discover new leads using Z-AI web search

**Flow**:
1. User selects location (ZIP code)
2. User selects business category
3. System searches for businesses via web search
4. AI scores and ranks leads
5. Results displayed with import option

**Categories**:
- Real Estate Agents (Priority 1)
- Real Estate Offices (Priority 1)
- Home Inspectors (Priority 2)
- Property Managers (Priority 2)
- Insurance Agents (Priority 3)
- Mortgage Brokers (Priority 3)
- General Contractors (Priority 2)
- Solar Companies (Priority 3)
- Restoration Companies (Priority 3)
- Landscaping (Priority 4)

### 4. Instagram Lead Discovery
**Description**: Find real Instagram profiles for businesses

**Flow**:
1. Select county/city/category
2. System searches Instagram via web search
3. Extract profile info, bio, contact details
4. AI scores profiles for relevance
5. Results shown with direct Instagram links

**Data Captured**:
- Business name
- Instagram handle
- Profile URL
- Bio text
- Email/phone (if available)
- Lead score

### 5. AI Assistant
**Description**: AI-powered lead analysis and outreach

**Capabilities**:
- Lead quality analysis
- Email content generation
- Market analysis
- Talking points generation

**Integration**: Z-AI SDK with OpenRouter

### 6. Geo Intelligence (OSM)
**Description**: Location-based lead discovery via OpenStreetMap

**Features**:
- Search businesses by category in radius
- Find nearby points of interest
- Coverage analysis for ZIP codes

**Categories**:
- Real estate offices
- Insurance agencies
- Contractors
- Property management

### 7. Apify Actor Management
**Description**: Create and manage Apify actors

**Features**:
- Create actor versions
- AI code generation (main.js, package.json)
- Version recommendations
- Build management

**Source Types**:
- GIT_REPO
- SOURCE_FILES
- GITHUB_GIST
- TARBALL

### 8. Download Center
**Description**: Professional branded exports

**Export Formats**:
- CSV (spreadsheet compatible)
- JSON (developer-friendly)
- HTML (print-ready PDF reports)

**Branding**:
- Company: S NEW ROOF
- Website: https://snewroof.com
- Contact: (714) 555-ROOF
- Service Area: Orange County & Los Angeles County, CA

**Export Types**:
- Lead database
- Target locations
- Business categories
- Instagram leads
- Generated leads
- Actor code
- Complete database export

## Technical Requirements

### Frontend
- Next.js 16 with App Router
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui components
- Responsive design (mobile-first)

### Backend
- Next.js API Routes
- Prisma ORM
- SQLite database
- Z-AI SDK for AI features

### API Endpoints
- `/api/leads` - Lead CRUD
- `/api/categories` - Business categories
- `/api/locations` - Target locations
- `/api/dashboard` - Dashboard stats
- `/api/templates` - Email templates
- `/api/goals` - Monthly goals
- `/api/download` - Data exports
- `/api/ai` - AI features
- `/api/instagram` - Instagram lead discovery
- `/api/geo/*` - Geo intelligence
- `/api/apify/*` - Apify integration

## Quality Requirements

### Performance
- Page load < 3 seconds
- API response < 500ms
- AI operations < 30 seconds

### Reliability
- Graceful error handling
- Loading states for all async operations
- Form validation

### Security
- Input sanitization
- API key protection
- No sensitive data in client code

## Success Metrics

1. Lead discovery rate: 50+ leads per session
2. Lead import success rate: 90%+
3. Report generation: < 5 seconds
4. User satisfaction: Professional UI/UX

## Test Priorities

### High Priority
1. Lead CRUD operations
2. Lead generation flow
3. Instagram discovery
4. Download exports
5. Dashboard statistics

### Medium Priority
1. AI assistant features
2. Geo intelligence
3. Apify integration
4. Goal tracking

### Low Priority
1. Template management
2. UI responsiveness
3. Error states
