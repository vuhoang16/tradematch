# TradeMatch — System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTS                              │
│                                                             │
│   ┌───────────────┐          ┌───────────────┐              │
│   │   iOS App     │          │  Android App  │              │
│   │ (React Native)│          │ (React Native)│              │
│   └───────┬───────┘          └───────┬───────┘              │
│           │                          │                      │
│           └──────────┬───────────────┘                      │
└──────────────────────│──────────────────────────────────────┘
                       │ HTTPS/REST + WebSocket
┌──────────────────────▼──────────────────────────────────────┐
│                    AWS CloudFront CDN                        │
│              (static assets, profile images)                │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              API Gateway / Load Balancer                     │
│                  (AWS ALB + ECS Fargate)                     │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                  Backend Monolith (MVP)                      │
│            Node.js 20 LTS + TypeScript + Express            │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌───────────┐ ┌─────────────┐   │
│  │   Auth   │ │   User   │ │ Discovery │ │    Chat     │   │
│  │ Service  │ │ Service  │ │  Service  │ │   Service   │   │
│  └──────────┘ └──────────┘ └───────────┘ └─────────────┘   │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌───────────┐ ┌─────────────┐   │
│  │   Sub.   │ │  Notif.  │ │ Affiliate │ │    Admin    │   │
│  │ Service  │ │ Service  │ │  Service  │ │   Service   │   │
│  └──────────┘ └──────────┘ └───────────┘ └─────────────┘   │
└──────┬────────────────────────────────────────┬────────────┘
       │                                        │
       │ SQL + Redis                            │ WebSocket
┌──────▼──────────────┐               ┌────────▼───────────┐
│   Data Layer        │               │  Real-Time Layer    │
│                     │               │                     │
│ ┌─────────────────┐ │               │  Socket.io          │
│ │  PostgreSQL 16  │ │               │  (chat messages,    │
│ │  (RDS Multi-AZ) │ │               │   presence,         │
│ └─────────────────┘ │               │   notifications)    │
│                     │               └────────────────────┘
│ ┌─────────────────┐ │
│ │   Redis 7       │ │
│ │  (ElastiCache)  │ │
│ └─────────────────┘ │
│                     │
│ ┌─────────────────┐ │
│ │  MongoDB Atlas  │ │
│ │  (chat history) │ │
│ └─────────────────┘ │
└─────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   External Services                          │
│                                                             │
│  Firebase Auth        Stripe Connect      Jumio/Onfido      │
│  (authentication)     (payments)          (KYC)             │
│                                                             │
│  Firebase FCM         AWS S3              AWS SQS           │
│  (push notifications) (media storage)     (async queues)    │
└─────────────────────────────────────────────────────────────┘
```

---

## Service Descriptions

### Auth Service
- Issues and validates JWTs
- Orchestrates Firebase Auth social login (Google/Apple)
- Handles refresh token rotation
- Sets custom Firebase claims: `role`, `kycStatus`

### User Service
- Profile CRUD for both Expert and Retail Trader user types
- Preference management (markets, capital range, risk tolerance)
- KYC status tracking (delegates verification to Jumio)

### Discovery Service
- Generates and manages the swipe card queue per retail trader
- Processes swipe events (right/left/super-like)
- Detects mutual interest and triggers match formation
- Queue preload strategy: 20 cards preloaded, refresh at 5 remaining

### Chat Service
- Manages WebSocket connections per authenticated user
- Persists messages to MongoDB with TTL for media
- Handles media upload via pre-signed S3 URLs
- Provides message read/delivery receipts

### Subscription Service
- Handles Stripe webhooks for subscription lifecycle events
- Manages expert service listings (title, description, pricing)
- Calculates and tracks 20% platform commission
- Manages expert Stripe Connect Express onboarding

### Notification Service
- Dispatches FCM push notifications via react-native-firebase
- Maintains per-user in-app notification log (MongoDB)
- Respects user notification preferences per type

### Affiliate Service
- Generates unique broker referral tracking links per expert-broker pair
- Logs click events with expert ID + retail trader ID + broker ID
- Receives and processes broker webhooks (account events)
- Maintains commission ledger; triggers Stripe payouts on monthly cycle

### Admin Service
- Internal dashboard API (IP-allowlisted, VPN-gated)
- User management, KYC review queue, payment oversight
- Content moderation queue, broker partner management
- Basic analytics endpoints

---

## Data Flow: Swipe and Match

```
Retail App          Discovery Service      Redis            Expert App
    │                       │                │                  │
    │── GET /swipe/queue ──>│                │                  │
    │                       │── Check cache─>│                  │
    │                       │<── Hit/Miss ───│                  │
    │                       │── (Miss) Query PostgreSQL         │
    │                       │── Cache result │                  │
    │<── 20 expert cards ───│                │                  │
    │                       │                │                  │
    │── POST /swipe/right ─>│                │                  │
    │   {expertId}          │── Log event ──>│                  │
    │                       │── Check if expert already         │
    │                       │   swiped right on this retail ──> │
    │                       │   (No: queue for expert)          │
    │                       │── Push to expert interested queue  │
    │<── 200 OK ────────────│                │                  │
    │                       │                │    Expert app    │
    │                       │                │ ── GET /matches/interested
    │                       │<── Accept ─────────────────────── │
    │                       │── Create Match record (PostgreSQL) │
    │                       │── Open Chat thread (MongoDB)       │
    │                       │── FCM push to both parties ──>────>│
    │<── Push: "You matched"│                │                  │
```

---

## Environments

| Environment | Purpose | Infrastructure |
|---|---|---|
| Development | Local developer environment | Docker Compose (Postgres, Redis, MongoDB) |
| Staging | Pre-production testing, QA | AWS ECS Fargate (single-AZ, smaller instances) |
| Production | Live users | AWS ECS Fargate (Multi-AZ, auto-scaling) |

---

## Security Architecture

- All API endpoints require JWT authentication (except `/auth/*` and public leaderboard)
- HTTPS enforced at CloudFront and ALB layers; HTTP redirected
- API rate limiting: 100 req/min per user (Redis counter), 20 swipes/day for free retail (Redis counter)
- KYC data never stored in TradeMatch databases; Jumio/Onfido retain documents, TradeMatch stores status only
- Broker API keys encrypted at rest via AWS KMS
- Stripe keys stored in AWS Secrets Manager; never in environment variables or code
- Admin dashboard accessible only via VPN or IP allowlist
- WebSocket connections authenticated via JWT token passed in connection handshake
