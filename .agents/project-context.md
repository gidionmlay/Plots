# Project Context — Tanzania Land Marketplace & Broker Management Platform

## Product definition
A broker-first digital land marketplace and management platform for Tanzania. It combines property advertising, interactive geographical mapping, plot management, and customer relationship management.

Product name: undecided.
Status: concept / prototype stage.
Initial market: Tanzania; potential launch locations listed in the brief include Dar es Salaam, Dodoma, Arusha, Mwanza, Morogoro, Tanga, Mbeya, and Pwani. These are proposed areas, not validated demand rankings.

## Product environments
### 1. Broker Workspace
Dashboard; plot inventory; guided Add Plot; map manager; media library; leads/CRM; site visits; sales pipeline; profile/settings.

### 2. Public Land Marketplace
Homepage; searchable plot discovery; filters; map explorer; plot details; broker profiles; saved properties.

### 3. Admin Dashboard
Platform overview; broker management and review; account verification; listing moderation; reports; user management; location/category management; activity logs; settings.

## Primary users
- Individual land broker (primary): manages multiple plots, pricing, media, boundaries, advertising, enquiries, and visits.
- Small brokerage business: shared inventory, multiple agents, lead assignment, activity and sales reporting. Multi-agent functionality may be deferred from MVP.
- Land buyer: searches by location, price, and size; views property details and indicative boundaries; contacts brokers and requests visits.
- Platform administrator: reviews brokers/listings and handles reports and suspicious activity.

## MVP focus
Broker:
- Registration/login and profile.
- Dashboard.
- Add/edit plots.
- Upload photographs.
- Draw and edit indicative plot boundaries.
- Approximate area calculation.
- Submit listings and view moderation status.
- Basic enquiry management.
- Update plot availability.

Buyer:
- Browse/search/filter plots by location, price, and size.
- View map boundaries and property details.
- Contact broker and request inspection.

Admin:
- Review brokers and listings.
- Approve/reject listings.
- Handle reported properties and listing statuses.

Deferred from first MVP unless repository/product decisions have changed: payment processing, commission payments, automated legal verification, official ownership transfers, advanced analytics, native mobile apps, full WhatsApp Business API automation, advanced GIS imports, and full multi-agent management.

## Critical end-to-end journey
Broker registers → sets up profile → adds plot → enters property information → uploads media → locates plot → draws and reviews polygon → saves → submits listing → admin reviews → listing is published → buyer discovers plot → buyer enquires → broker manages lead → broker arranges site visit → broker updates negotiation/sale and availability.

## Plot record fields in the brief
Basic: plot title, description, region, district, ward, street/neighbourhood, landmarks.
Characteristics: area, width/length, land use, road access, water/electricity availability, terrain where available.
Pricing: asking price, price per square metre, negotiability, cash/installment details.
Documentation: survey status, ownership category, available documents, survey plan, supporting evidence, verification status.
Media: main/additional photographs, video, location photos, documents.
Statuses: Draft, Submitted, Under Review, Published, Reserved, Sold, Withdrawn, Rejected.

## Boundary trust model
- Broker-drawn boundary: indicative polygon drawn by broker.
- Survey-supported boundary: supported by an uploaded survey document, pending appropriate review.
- Authoritatively verified boundary: supporting information confirmed through an appropriate authoritative process.
Do not conflate these categories. A manually drawn polygon must never be presented as an official cadastral boundary.

## Brand direction
Selected palette:
- `#FEF4D5` — warm cream
- `#F1E49A` — soft pale yellow
- `#E6D17B` — golden sand
- `#2C1810` — deep brown

This is the selected brand direction, not a finished UI palette. Create semantic color tokens and verify contrast. Product name and final brand identity remain undecided.

## Design direction from brief
Professional, trustworthy, modern, accessible, and easy to operate. Function over decoration. Broker workspace: clean navigation, structured forms, guided workflows, map-first plot registration, readable tables, visible statuses, responsive mobile layout. Marketplace: visual discovery, strong property photography, simple filters, map/list views, clear pricing, accessible details, prominent contact actions. Map editor: generous map area, search, map layer switch, drawing controls, undo/redo, area measurement, save action, clear instructions.

## Proposed stack (verify against repository)
Next.js, TypeScript, Tailwind CSS, shadcn/ui, Django REST Framework, PostgreSQL/PostGIS, MapLibre GL JS, Terra Draw, Turf.js, S3-compatible storage or Cloudinary, secure session/token authentication + OTP, email and WhatsApp integration.
These are recommendations in the brief, not confirmed facts about the existing codebase.

## Open decisions
Product name; first launch region; pricing; map/satellite imagery provider; mandatory broker verification policy; document review process; whether buyers need accounts to enquire; WhatsApp vs in-platform messaging; guest site-visit requests; complaints/fraud handling.
Do not silently decide these where they materially affect product behavior. Surface a recommendation and trade-offs.

