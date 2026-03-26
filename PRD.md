# Product Requirements Document (PRD)

## TradeMatch — Swipe-to-Connect Trading Platform

**Document Version:** 1.0
**Date:** March 25, 2026
**Status:** Draft — Awaiting Stakeholder Review
**Owner:** Product Team

---

## Table of Contents

1. [Product Vision and Problem Statement](#1-product-vision-and-problem-statement)
2. [User Personas](#2-user-personas)
3. [Core Features (MVP vs Post-MVP)](#3-core-features-mvp-vs-post-mvp)
4. [User Flows](#4-user-flows)
5. [Tech Stack Recommendations](#5-tech-stack-recommendations)
6. [Monetization Model](#6-monetization-model)
7. [Compliance and Risk Considerations](#7-compliance-and-risk-considerations)
8. [Success Metrics (KPIs)](#8-success-metrics-kpis)
9. [MVP Scope and Phased Roadmap](#9-mvp-scope-and-phased-roadmap)
10. [Open Questions and Assumptions](#10-open-questions-and-assumptions)

---

## 1. Product Vision and Problem Statement

### 1.1 The Problems We Solve

**For Retail Traders**

The retail trading space is saturated with noise. A beginner or intermediate trader attempting to find trustworthy guidance faces a minefield: anonymous social media accounts posting cherry-picked trades, paid signal services with no verifiable track records, and YouTube influencers whose monetization model is selling courses, not generating alpha. The core pain points are:

- **Discoverability:** There is no structured, personalized discovery mechanism to find an expert who trades the same markets, operates within the same risk tolerance, and works with a compatible capital range.
- **Trust deficit:** No centralized, verified performance record. Win rates and return percentages are trivially fabricated on screenshots.
- **Mismatch of service type:** A retail trader wanting copy trading gets pushed toward a coaching package, and vice versa. There is no preference-matching layer.
- **Fragmented tools:** Finding an expert happens on Twitter/X, subscribing happens on a third-party platform, copy trading happens on a broker terminal. The journey is stitched together manually.
- **High cost of bad decisions:** Entrusting capital to an unverified signal provider can result in significant financial loss, and there is little recourse.

**For Expert Affiliate Traders**

Experienced traders with genuine track records operate in an equally frustrating environment when attempting to monetize their expertise:

- **Lead quality problem:** Marketing on social media produces followers, not qualified leads. An expert trading futures with a $50k minimum viable portfolio attracts DMs from retail traders with $200 accounts.
- **Distribution costs:** Building a following requires significant time investment in content creation, and platform algorithms constantly change. CAC (Customer Acquisition Cost) is high and unpredictable.
- **No matchmaking layer:** An expert specializing in crypto spot trading on Binance has no efficient mechanism to find retail traders who specifically want crypto guidance and already have a funded exchange account.
- **Broker affiliate friction:** Driving broker referrals requires custom tracking links, manual onboarding of referred clients, and opaque commission reporting. The pipeline from "interested retail trader" to "funded account with my referral code" is leaky and untracked.
- **Commoditized signal services:** Signal platforms (Telegram groups, MQL5 Market) commoditize expert services and offer no differentiation based on compatibility or relationship quality.

### 1.2 Vision Statement

TradeMatch is the first intelligent, trust-first marketplace where verified expert traders and qualified retail traders discover each other through a compatibility-driven matching engine. By combining the frictionless UX of swipe-based discovery with the rigor of verified performance data, structured service tiers, and integrated copy trading infrastructure, TradeMatch collapses the fragmented trader ecosystem into a single platform -- creating value for retail traders seeking guidance, for expert affiliates seeking qualified clients, and for broker partners seeking funded retail accounts.

**Tagline:** *Find your trading edge. Find your match.*

### 1.3 Strategic Positioning

TradeMatch sits at the intersection of three existing market categories:

- **Social trading platforms** (eToro, ZuluTrade): TradeMatch adds the discovery and matchmaking layer these platforms lack.
- **Professional networking** (LinkedIn): TradeMatch is purpose-built for traders with performance verification, not resume-style self-reporting.
- **Dating apps** (Tinder, Hinge): TradeMatch borrows the swipe UX and mutual-interest matching mechanic, applied to professional service discovery.

---

## 2. User Personas

### 2.1 Persona A -- The Expert Affiliate Trader

**Name:** Marcus, 34
**Location:** London, UK
**Experience:** 9 years trading Forex and CFDs; 4 years as a regulated affiliate for two FCA-authorized brokers

**Background:**
Marcus trades a live account with a verified 3-year track record: 22% average annual return, 8% max drawdown, Sharpe ratio of 1.4. He currently earns income from three sources: proprietary trading profits, a coaching Discord with 340 paying members at $49/month, and broker affiliate commissions (CPA model, approximately $600 per funded account). He currently spends 6-8 hours per week on lead generation via Twitter/X and YouTube Shorts. His biggest frustration is that 80% of inquiries he receives are from people with under $500 in capital who cannot viably copy his trades or fund a broker account.

**Goals on TradeMatch:**
- Attract 20-30 new qualified retail trader clients per month with $5,000+ in deployable capital
- Reduce time spent on lead generation from 8 hours/week to under 2 hours/week
- Streamline broker referral tracking so commission reporting is transparent and automated
- Offer tiered services (signal alerts, 1-on-1 coaching, copy trading) through a single platform

**Technical comfort:** High. Uses TradingView, MetaTrader 4/5, cTrader, and multiple broker portals daily.

**Subscription willingness:** Will pay up to $199/month for a platform that delivers qualified leads and automated commission tracking.

**Key concerns:**
- Performance data must be verifiable and pulled from live accounts, not manually entered.
- Platform must not commoditize his services by showing him alongside unverified "traders."
- Needs clear separation between his copy trading clients and his coaching clients.

---

### 2.2 Persona B -- The Retail Trader (Beginner-to-Intermediate)

**Name:** Sofia, 27
**Location:** Toronto, Canada
**Experience:** 14 months of active trading; self-taught via YouTube and Reddit; trades crypto spot and has dabbled in stock options

**Background:**
Sofia works in marketing and allocates $3,000-$5,000 of disposable savings to trading. She has had one profitable quarter and two losing quarters. She follows six trading accounts on Twitter/X and has purchased two online courses, neither of which improved her results. She is aware that copy trading and signal services exist but does not know which ones are trustworthy. She tried a Telegram signal group for three months; the provider disappeared without notice. She is not interested in becoming a professional trader -- she wants guided exposure to markets, consistent education, and ideally a mentorship relationship with someone who understands her risk tolerance and time constraints.

**Goals on TradeMatch:**
- Find a verified expert who trades crypto and/or options, communicates clearly, and fits her risk profile (moderate risk, 5-15% target annual return)
- Potentially use copy trading to grow her account passively while she learns
- Access a mentor who will answer questions and explain trade rationale, not just send entry/exit alerts
- Avoid scams -- needs visible verification and transparent performance history

**Technical comfort:** Medium. Comfortable with mobile apps, uses Coinbase and a stock broker app, but has never used MetaTrader.

**Willingness to pay:** $30-$80/month for a verified, responsive expert. Would consider copy trading fee (% of profits) if performance is proven.

**Key concerns:**
- Verification and trust are the primary barrier. She will not pay without social proof and audited track records.
- Wants to understand what she is paying for before committing. Free trial or freemium tier is important.
- Does not want to be pushed toward a broker she has never heard of.

---

### 2.3 Persona C -- The Broker Partnership Manager (B2B Persona)

**Name:** James, 41
**Role:** Head of Affiliates, mid-tier FX/CFD broker (regulated, EU-based)

**Background:**
James manages a network of 120+ IB (Introducing Broker) affiliates. His current affiliate acquisition is primarily done via affiliate networks and direct outreach at trading expos. He pays CPA commissions of $400-$800 per funded account. His biggest challenge is affiliate quality: many affiliates drive low-quality leads (demo accounts, low-deposit clients who churn within 30 days). He is looking for a channel that connects his broker brand with pre-qualified retail traders who are already engaged with a trusted expert.

**Goals via TradeMatch:**
- Integrate his broker's copy trading infrastructure with TradeMatch so that retail traders can fund accounts and follow expert traders seamlessly.
- Pay competitive CPA commissions only for genuinely funded, active retail accounts.
- Access performance analytics on the TradeMatch-referred cohort (deposit size, retention, trading volume).

---

## 3. Core Features (MVP vs Post-MVP)

### 3.1 MVP Features (Phase 1, Months 0-3)

---

**Feature 1: Swipe/Discovery Engine**
Priority: MVP -- Core product mechanic

Description: The primary discovery interface presents expert trader profile cards in a swipe-based UI. Retail traders swipe right to express interest, left to pass. Experts see aggregated interest and can choose to match with specific retail traders who swiped right.

Specific requirements:
- Card stack UI showing one expert card at a time (Tinder-style, not a grid)
- Each card displays: Expert name, verified badge (if KYC complete), headline trading stat (e.g., "38% annual return, 3-year track record"), markets traded, service type (copy/coaching/referral), and profile photo
- Swipe right = retail trader expresses interest; swipe left = pass; swipe up = "super like" / priority interest
- Expert-side: experts see a queue of retail traders who have swiped right on them; expert can accept or decline
- Both sides must express interest for a match to form (mutual opt-in)
- Daily swipe limit for free retail traders (10 swipes/day); unlimited for subscribed experts
- Card animations must meet 60fps on mid-range Android devices (Samsung Galaxy A-series as benchmark)

---

**Feature 2: Expert Profile**
Priority: MVP -- Trust infrastructure

Description: A comprehensive, structured profile page that displays a verified expert's credentials, track record, and service offerings. This is the primary trust signal for retail traders.

Specific requirements:
- Profile fields: Display name, profile photo, country, years of experience, brief bio (max 300 characters), markets traded (multi-select from predefined list), trading style (scalping/day trading/swing trading/position trading), preferred timeframes
- Performance section (MVP: manually submitted, Phase 2: broker API verified): Total return (%), max drawdown (%), win rate (%), average trade duration, number of closed trades, track record period (start date), broker name
- Verified badge: Awarded after KYC completion and at least one manual performance document submission (account statement PDF). Full auto-verification is Phase 2.
- Services offered: Toggle options for "Copy Trading," "Coaching/Mentorship," "Broker Referral." Each toggled service reveals a pricing field.
- Broker affiliation disclosure: Required field listing broker(s) the expert is affiliated with for referral purposes.
- Social links (optional): Twitter/X, TradingView profile URL -- displayed for transparency, not verified in MVP.
- Reviews section: Visible in MVP (read-only); retail traders can leave reviews post-connection. Minimum 72-hour wait after match before review is permitted.

---

**Feature 3: Retail Trader Profile**
Priority: MVP

Description: A preference-driven profile that informs the matchmaking algorithm and is visible to experts reviewing interested retail traders.

Specific requirements:
- Profile fields: Display name, profile photo, country, trading experience level (Beginner / Intermediate / Experienced, self-reported), markets of interest (multi-select), capital range (predefined brackets: Under $1k / $1k-$5k / $5k-$25k / $25k-$100k / $100k+), risk tolerance (Conservative / Moderate / Aggressive), primary goal (Learn to trade / Copy trade passively / Find broker / All of the above)
- Experience months/years (self-reported, free text numeric field)
- Time availability (Less than 1hr/day / 1-3hrs/day / Active full time)
- "What I'm looking for" free-text bio (max 200 characters)
- Capital range is not exposed to other retail traders; it is only visible to matched experts

---

**Feature 4: Mutual Match and In-App Chat**
Priority: MVP -- Core engagement loop

Description: When a mutual interest is confirmed, both users receive a notification and a chat thread is opened.

Specific requirements:
- Match notification: push notification + in-app notification for both parties
- Chat interface: text messaging, emoji support, image sharing (for charts/screenshots), maximum file size 10MB for images
- Message read receipts
- Chat history persisted for the lifetime of the connection (stored in MongoDB)
- Report/block functionality available from within the chat thread
- Unmatching: either party can unmatch; chat history retained for the unmatching user, deleted for the other party
- No voice or video in MVP (Phase 2 feature)
- Chat is available only between matched pairs; no cold-messaging capability

---

**Feature 5: Expert Subscription Tiers and Service Listing**
Priority: MVP -- Revenue generation

Description: Experts configure their service offerings and pricing. Retail traders can subscribe to these services directly within the app after matching.

Specific requirements:
- Three platform subscription tiers for experts (Basic, Pro, Elite -- see Section 6 for pricing)
- Expert service cards within their profile: each service has a title, description (max 150 characters), pricing (monthly or one-time), and a "Subscribe" CTA
- Payments processed via Stripe Connect. Experts onboarded as Stripe Connect Express accounts.
- Platform takes a 20% commission on all retail trader subscription payments to experts
- Retail trader can hold multiple active subscriptions to different experts
- Subscription management page: retail trader can view, pause, or cancel active subscriptions
- Expert dashboard shows subscriber count, monthly recurring revenue (MRR), and payout schedule

---

**Feature 6: KYC / Identity Verification for Experts**
Priority: MVP -- Trust and compliance

Description: Experts must complete identity verification before being surfaced in discovery.

Specific requirements:
- KYC provider: Jumio or Onfido (SDK integration within the app). Jumio recommended for React Native SDK quality.
- Required documents: Government-issued ID (passport or national ID), selfie liveness check
- KYC status displayed on profile: "Unverified," "Pending Review," "Verified"
- Verified experts receive a badge on their profile card and profile page
- Unverified experts can create a profile but are excluded from the discovery swipe queue
- KYC data stored separately from application database, handled by KYC provider; TradeMatch retains only the status result
- Failed KYC: expert is notified with reason; one re-submission permitted within 30 days

---

**Feature 7: Notifications and Alerts**
Priority: MVP

Specific requirements:
- Push notification triggers: New match, new chat message, subscription payment confirmed, subscription payment failed, expert goes live in discovery (after KYC), KYC status update
- In-app notification center: bell icon in top navigation; badge count for unread notifications
- Notification preferences page: users can toggle each notification type on/off
- Provider: Firebase Cloud Messaging (FCM) for both iOS and Android
- Deep linking: notifications must deep-link directly to the relevant screen

---

**Feature 8: Admin Dashboard**
Priority: MVP (internal tooling, not user-facing)

Specific requirements:
- User management: view, search, flag, suspend, or delete expert and retail trader accounts
- KYC review queue: list of pending manual KYC reviews with document viewer
- Subscription and payment oversight: view all active subscriptions, revenue totals, commission splits, failed payments
- Content moderation: reported chat messages, flagged profiles
- Broker partner management: add/edit broker partner records, manage CPA/rev-share configurations
- Basic analytics: DAU/MAU, new signups per day (expert/retail split), match rate, subscription conversion rate
- Built with: React (web) + Node.js API, accessible only via internal VPN or IP allowlist

---

### 3.2 Post-MVP Features (Phase 2 and Phase 3)

**Feature 9: Smart Filters** (Phase 2)
Filter controls allowing retail traders to narrow the expert swipe queue before swiping.
- Dimensions: Market, minimum track record length, maximum drawdown, annualized return range, service type, minimum capital required, expert subscription tier

**Feature 10: Algorithmic Matchmaking** (Phase 2)
ML-based recommendation feed based on compatibility scoring.
- Signals: market overlap (30%), capital range compatibility (25%), risk tolerance vs. drawdown (20%), trading style vs. time availability (15%), service type match (10%)
- Cold start: "featured experts" feed for new users until 10+ swipes collected
- A/B testable ranking models without client app release

**Feature 11: Broker Integration API -- Copy Trading** (Phase 2)
Direct API integration with MetaTrader 4/5 and cTrader for automated copy trading.
- Expert connects live MT4/5 or cTrader account via broker API credentials
- Retail trader connects funded broker account and sets copy parameters (lot multiplier, max drawdown stop)
- Trade signal relay within 500ms latency target
- Broker API key storage encrypted at rest (AWS KMS)

**Feature 12: Leaderboard and Social Proof** (Phase 2)
Public leaderboard ranking verified experts by performance metrics.
- Tabs: Top by Return (30d/90d/1yr), Top by Follower Count, Top by Subscriber Growth
- Publicly visible (marketing surface for non-logged-in visitors)
- Opt-out available for experts

**Feature 13: In-App Voice and Video** (Phase 2)
Native voice and video calling for coaching session delivery.
- Provider: Daily.co or Agora SDK
- Scheduling: experts set available time slots; retail traders book from profile
- Session recording with explicit consent

**Feature 14: Advanced Analytics for Experts** (Phase 3)
- Subscriber retention cohort analysis
- Broker referral funnel analytics
- Copy trading PnL vs. expert PnL, slippage reporting
- MRR trend, churn rate, revenue forecasting

**Feature 15: White-Label Platform for Brokers** (Phase 3)
TradeMatch's matchmaking platform offered as a white-label SaaS product for brokers.

---

## 4. User Flows

### 4.1 Expert Onboarding and Go-Live Flow

```
Step 1: Download app → Select "I am an Expert Trader"

Step 2: Account creation
  → Email + password (or social login via Google/Apple)
  → Email verification (6-digit OTP)

Step 3: Basic profile setup (required before KYC)
  → Upload profile photo
  → Display name, Country
  → Markets traded (multi-select)
  → Trading style, Years of experience
  → Bio (300 char max)

Step 4: KYC verification
  → Explanation screen: why KYC is required
  → Launch Jumio/Onfido SDK in-app
  → Upload government ID + selfie liveness check
  → Confirmation: "Your identity is being reviewed. This typically takes 2-24 hours."
  → Push notification when KYC result is available

Step 5: Subscription tier selection
  → Presented with three tier cards (Basic / Pro / Elite)
  → Select tier → Enter payment details (Stripe)
  → Stripe Connect Express onboarding (bank account for payouts)

Step 6: Performance data submission (MVP: manual)
  → Upload most recent account statement (PDF)
  → Manually enter: total return %, max drawdown %, win rate %,
    track record start date, broker name
  → Note: "Performance data will be marked as self-reported
    until Phase 2 broker API verification is available"

Step 7: Services setup
  → Toggle services on: Copy Trading / Coaching / Broker Referral
  → For each: add title, description, pricing
  → Broker affiliation disclosure (required if broker referral toggled)

Step 8: Profile review screen
  → Preview how profile card appears to retail traders
  → "Go Live" button (requires: KYC verified + payment confirmed + 1 service configured)
  → Profile enters the discovery queue

Step 9: Expert receives first swipes
  → Notification: "3 traders are interested in your profile"
  → Expert navigates to "Interested" queue → reviews retail trader profiles
  → Expert swipes right to accept match, left to decline
```

---

### 4.2 Retail Trader Onboarding and Discovery Flow

```
Step 1: Download app → Select "I am a Retail Trader"

Step 2: Account creation
  → Email + password (or social login via Google/Apple)
  → Email verification

Step 3: Preference setup (critical for matchmaking quality)
  → Experience level (Beginner / Intermediate / Experienced)
  → Markets of interest (multi-select)
  → Capital range (bracket selection)
  → Risk tolerance (Conservative / Moderate / Aggressive)
  → Primary goal (copy trade / learn / find broker / all)
  → Time availability per day
  → "What I'm looking for" bio

Step 4: Profile photo + display name (optional in MVP, encouraged via prompt)

Step 5: Tutorial overlay on discovery screen
  → Brief animation: swipe right = interested, left = not a match, up = super like
  → "Got it" dismisses tutorial (accessible again from settings)

Step 6: Discovery / Swipe
  → Expert cards presented based on preference overlap
  → Swipe right → card goes to "interested" queue on expert side
  → Swipe left → card removed; not shown again for 30 days
  → Swipe up → "Super like" badge; expert sees this retail trader at top of interested queue

Step 7: Match notification
  → When expert accepts interest: both parties receive push notification "You matched with [Name]!"
  → Notification deep-links to new chat thread

Step 8: Discovery continues
  → Retail trader can continue swiping after a match
  → "Matches" tab shows all current matches and chat threads
```

---

### 4.3 Match to Paid Subscription Flow

```
Step 1: Match formed (mutual interest confirmed)

Step 2: Chat opens
  → Auto-generated opening prompt (configurable by expert):
    "Hi! Tell me about your trading goals and what you're looking for."

Step 3: Expert shares service offering (in chat or via "View Services" on profile)

Step 4: Retail trader taps "Subscribe" on a service card
  → Service details screen: title, description, pricing, cancellation policy
  → "Start Free Trial" (3-7 days, if configured) or "Subscribe Now"

Step 5: Stripe payment sheet (native Stripe SDK)
  → Enter card details or use Apple Pay / Google Pay
  → Confirm subscription

Step 6: Subscription confirmation
  → Retail trader: "Subscription active" confirmation
  → Expert: "New subscriber" notification; subscriber count increments

Step 7: Active subscription state
  → Chat continues with "Active Subscriber" badge in thread header
  → Expert delivers service (signals via chat, coaching sessions booked, copy trade activated)

Step 8: Subscription management
  → Settings → Subscriptions → view active subscriptions; pause or cancel
  → Cancellation: effective at end of current billing period

Step 9: Review prompt
  → 72 hours after subscription start, retail trader prompted to leave optional review
  → Review appears on expert's profile (visible to all)
```

---

### 4.4 Affiliate Referral Tracking Flow

```
Step 1: Expert configures broker referral service
  → Select broker partner from TradeMatch's registered partners list
  → TradeMatch generates a unique affiliate tracking link for this expert-broker pair
  → Expert's unique referral code embedded in tracking link

Step 2: Expert shares referral in-app
  → In chat: tap "Share Broker Link" → tracking link copied or shared as tappable link
  → Tracking link opens broker's registration page with affiliate code pre-populated

Step 3: Retail trader clicks referral link
  → Event logged: click timestamp, expert ID, retail trader app user ID, broker ID

Step 4: Broker webhook (Phase 2 full automation; MVP: manual reporting)
  → Broker sends webhook to TradeMatch API on:
    account_created, account_kyc_complete, account_funded, first_trade_executed
  → Each event logged against the affiliate tracking record

Step 5: Commission calculation
  → CPA trigger: configurable per broker (typically account_funded + min $500 deposit)
  → Revenue share trigger: monthly trading volume report from broker API

Step 6: Commission payout
  → Accrued commissions visible in expert's dashboard: pending / confirmed / paid out
  → Payout processed via Stripe Connect on monthly cycle (net 30 from broker payment)

Step 7: Reporting
  → Expert sees: clicks, registrations, funded accounts, commission earned (per broker/month)
  → Admin sees: all affiliate activity; anomaly detection for click fraud
```

---

## 5. Tech Stack Recommendations

### 5.1 Mobile Application

**Framework:** React Native with Expo managed workflow for MVP; bare workflow if broker API native modules require it in Phase 2.

**Key libraries:**

| Library | Purpose |
|---|---|
| React Navigation v7 | Stack + tab navigator |
| react-native-deck-swiper / Reanimated 3 | Swipe card UI (60fps) |
| React Native Reanimated 3 + Gesture Handler | Animations |
| Zustand | Client state management |
| React Query (TanStack Query) | Server state and cache management |
| react-native-gifted-chat | Chat UI |
| react-native-firebase | Push notifications (FCM) |
| @stripe/stripe-react-native | Payments |
| Jumio React Native SDK | KYC |

**Minimum supported OS:** iOS 15.0+, Android 10 (API level 29)+

---

### 5.2 Backend Services

**Runtime:** Node.js 20 LTS with TypeScript
**Framework:** Express.js (or Fastify if performance testing favors it)
**API design:** REST (`/api/v1/`) for CRUD + WebSocket (Socket.io) for real-time chat and presence

**Internal service modules (monolith in MVP, extractable to microservices in Phase 2):**

| Service | Responsibility |
|---|---|
| Auth Service | JWT issuance, refresh token rotation, social login orchestration |
| User Service | Profile CRUD, preference management, KYC status |
| Discovery Service | Card queue generation, swipe event processing, match formation |
| Chat Service | Message persistence, WebSocket relay, media upload handling |
| Subscription Service | Stripe webhook handling, subscription lifecycle, commission calculation |
| Notification Service | FCM push dispatch, in-app notification storage |
| Affiliate Service | Referral link generation, click/conversion tracking, commission ledger |
| Admin Service | Internal dashboard API |

---

### 5.3 Database Layer

| Database | Use Case | Justification |
|---|---|---|
| PostgreSQL 16 | Users, profiles, matches, subscriptions, payments, affiliate records | Relational integrity, FK constraints, JSONB for flexible fields |
| Redis 7 | Session tokens, JWT blocklist, rate limiting, swipe queue cache, presence | Sub-ms read latency for swipe queue and session ops |
| MongoDB Atlas | Chat message history, notification log | Document model for variable-length threads; TTL indexing for cleanup |

- ORM: Prisma (TypeScript-native, migration tooling)
- Connection pooling: PgBouncer in front of PostgreSQL

---

### 5.4 Authentication

**Provider:** Firebase Authentication

- Social login (Google + Apple -- Apple required by App Store guidelines)
- Email/password + OTP flows
- Custom claims on Firebase tokens: `role` (expert/retail/admin), `kycStatus` (unverified/pending/verified)
- Integrated with FCM (same SDK, fewer integrations)

---

### 5.5 Payments

**Provider:** Stripe Connect

- TradeMatch = platform account
- Expert traders = Stripe Connect Express accounts (simplified onboarding, Stripe handles payout compliance)
- Retail subscriptions: Stripe Subscriptions API
- Platform commission: `application_fee_amount` parameter (20% deducted at charge time)

**Webhooks to handle:** `customer.subscription.created`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`, `account.updated`

**App Store IAP consideration:** Expert platform subscriptions should be purchased via web checkout to avoid Apple's 15-30% IAP commission. Requires legal/policy review before App Store submission.

---

### 5.6 AI/ML Matchmaking (Phase 2+)

**Phase 2 V1 -- Rule-based compatibility scoring:**
- Weighted feature overlap score (0-100) per expert-retail pair:
  - Market overlap: 30%
  - Capital range compatibility: 25%
  - Risk tolerance vs. drawdown alignment: 20%
  - Trading style vs. time availability: 15%
  - Service type match: 10%
- Discovery queue sorted by descending compatibility score

**Phase 3 V2 -- Collaborative filtering:**
- Matrix factorization on match/subscription outcome data
- Features: swipe history, subscription conversions, chat session depth
- Infrastructure: MLflow for experiment tracking, SageMaker or Vertex AI
- A/B testing framework for ranking model comparison

---

### 5.7 Cloud Infrastructure

**Provider:** AWS

| Service | Usage |
|---|---|
| ECS Fargate | Containerized Node.js services |
| RDS PostgreSQL | Multi-AZ in production |
| ElastiCache Redis | Managed Redis cluster |
| MongoDB Atlas | Managed MongoDB (avoids operational overhead) |
| S3 | Profile photos, chat media, KYC document staging |
| CloudFront | Profile image delivery, static assets |
| SQS | Async event processing (notifications, webhook processing) |
| Secrets Manager | Database credentials, API keys, Stripe keys |
| CloudWatch + Datadog | APM, log aggregation, alerting |

**CI/CD:** GitHub Actions → ECR (Docker image registry) → ECS deployment
**IaC:** Terraform
**Environments:** Development, Staging, Production

---

## 6. Monetization Model

### 6.1 Expert Platform Subscriptions

Experts pay TradeMatch a monthly subscription to access the platform and appear in retail trader discovery.

| Tier | Monthly Price | Key Features |
|---|---|---|
| Basic | $29/month | Profile in discovery queue, up to 20 active matches, 1 service listing, standard support |
| Pro | $79/month | Unlimited matches, 3 service listings, priority placement in discovery queue, performance analytics dashboard, verified performance badge (after manual document review), broker affiliate link generation (1 broker) |
| Elite | $199/month | All Pro features, unlimited service listings, top-of-queue placement, 3 broker affiliate integrations, featured in "Top Experts" leaderboard section, dedicated onboarding support, early access to Phase 2 features |

Annual billing: 2 months free (~16% discount). Presented as upsell on monthly subscription confirmation.

Note: Expert subscriptions are 100% platform revenue (separate from retail trader service revenue share).

---

### 6.2 Retail Trader Service Subscription Commission

When a retail trader subscribes to an expert's service through the in-app payment flow:

- **Platform commission: 20%** of all retail-to-expert subscription payments
- Expert receives: 80%
- Applied at time of charge via Stripe `application_fee_amount`

Example: Retail trader pays $100/month for signal service. Expert receives $80; TradeMatch retains $20.

---

### 6.3 Broker Partnership Revenue

**Model A: CPA**
- Fixed fee per funded retail trader account referred via the platform
- Range: $200-$800 per funded account
- Split: 70% to expert, 30% to TradeMatch
- Trigger: configurable per broker (typically: account funded + min $500 deposit + 30 days active)

**Model B: Revenue Share**
- Percentage of trading spread/commission generated by referred accounts
- Range: 20-40% of broker's margin
- Split: 60% to expert, 40% to TradeMatch
- Monthly settlement from broker's volume report

**Model C: Hybrid** (preferred for high-LTV accounts)
- CPA on first deposit + reduced rev share on ongoing trading volume

---

### 6.4 Future Monetization (Phase 3)

- **Copy trading performance fee:** 5-10% of expert's copy trading profits (profitable periods only)
- **Boosted visibility:** Experts pay for temporary "Boosted" badge in discovery queue (per-day/week pricing)
- **White-label licensing:** $50,000-$200,000/year per broker
- **Institutional data products:** Aggregated, anonymized matchmaking data sold to financial research firms (requires explicit user consent + legal review)

---

### 6.5 Unit Economics Projections (Year 1 Targets)

| Metric | Target |
|---|---|
| Expert subscriptions (Month 12) | 500 active experts |
| Blended expert ARPU | $95/month |
| Expert subscription ARR | $570,000 |
| Retail subscriptions to experts (active) | 2,500 |
| Average retail subscription value | $60/month |
| Platform commission (20%) | $30,000/month |
| Broker CPA revenue (Month 12) | $40,000/month |
| Total blended MRR (Month 12) | ~$117,500 |
| Estimated total Year 1 revenue | ~$650,000 |

*Illustrative planning numbers only. Actual results depend on marketing spend and broker partner pipeline.*

---

## 7. Compliance and Risk Considerations

### 7.1 Financial Advice Regulatory Framework

**Core risk:** Expert services may constitute "investment advice," "portfolio management," or "managed accounts" under local financial regulation.

**United States:**
- Copy trading where an expert's trades are automatically replicated may constitute discretionary portfolio management under the Investment Advisers Act of 1940. Legal opinion required on whether copy trading experts need RIA (Registered Investment Adviser) designation.
- Signal services (general buy/sell alerts, not personalized) may qualify for the "publisher exception" under the IAA.
- CFTC registration may be required for experts in commodity futures and forex markets (CPO/CTA registration).

**European Union (MiFID II):**
- Copy trading or personalized signals to EU retail traders may require authorization from national competent authority.
- TradeMatch itself may require MiFID authorization depending on level of facilitation.

**MVP risk mitigation:**
- Mandatory disclaimer on every expert profile and subscription confirmation screen:
  > *"The services offered on TradeMatch are for educational and informational purposes only. TradeMatch does not provide financial advice. Trading involves substantial risk of loss. Expert traders on this platform are independent operators; TradeMatch does not endorse or verify their trading strategies."*
- Experts self-certify during onboarding that they are compliant with regulations in their jurisdiction.
- **US retail traders excluded from MVP** to avoid SEC/CFTC exposure. US market reopens after legal review and compliance infrastructure is in place.
- Engage a financial regulatory specialist (FCA and SEC experience) before launch.

---

### 7.2 KYC and AML

**Expert KYC (MVP):**
- Identity verification via Jumio/Onfido (government ID + selfie liveness)
- Mandatory before discovery exposure (experts receive payments through the platform)
- OFAC/UN/EU sanctions list screening (included in Jumio/Onfido standard workflow)

**Retail trader KYC:**
- Not required in MVP (subscription payments equivalent to content subscription)
- Required in Phase 2 if copy trading involves real money movement under regulated framework

**AML:**
- Stripe handles AML compliance for payment processing
- TradeMatch maintains transaction records for 5 years (US BSA requirement)
- Flag accounts with unusually high subscription revenue growth for suspicious activity review
- 7-day payout hold on expert payouts to provide dispute window

---

### 7.3 Data Privacy

**GDPR (EU/EEA users):**
- Legal bases: legitimate interest (matchmaking), contract performance (service delivery), consent (marketing)
- Data minimization: capital range collected as bracket, not exact figure
- Right to erasure: cascade deletion of profile data, chat history, match records. Financial records retained 7 years (anonymized).
- Data portability: users can export profile data and chat history
- DPA required with all third-party processors (Stripe, Jumio, Firebase, MongoDB Atlas, AWS)
- EU data residency: evaluate separate EU region (AWS eu-west-1 or eu-central-1) if significant EU user base

**CCPA (California users):**
- "Do Not Sell My Personal Information" option
- Respond to consumer data requests within 45 days

---

### 7.4 Platform Safety and Conduct

- **Community standards:** Prohibit guarantees of returns, misleading performance claims, requests for off-platform money transfers, financial fraud of any kind.
- **Fake performance data (MVP risk):** Performance data is self-reported and clearly labeled. Phase 2 broker API verification reduces this risk.
- **Dispute resolution:** 7-day payout hold provides dispute window. Clear process for retail traders to dispute subscription charges. ToS states TradeMatch is not responsible for trading losses.
- **Content moderation (MVP):** Reactive only -- user reports reviewed by admin within 24 hours. Phase 2: AI-assisted proactive moderation for high-risk patterns (off-platform solicitation, wire transfer requests).

---

## 8. Success Metrics (KPIs)

### 8.1 Acquisition Metrics

| Metric | Definition | Month 3 Target | Month 6 Target |
|---|---|---|---|
| Expert sign-ups | Experts who complete registration | 200 | 600 |
| Expert KYC completion rate | KYC verified / total registered experts | 60% | 70% |
| Expert go-live rate | Go-live / KYC verified | 80% | 85% |
| Retail trader sign-ups | Retail traders who complete onboarding | 2,000 | 8,000 |
| CAC (Expert) | Marketing spend / new expert subscribers | TBD | Target < $150 |
| CAC (Retail) | Marketing spend / new retail DAU | TBD | Target < $15 |

### 8.2 Engagement Metrics

| Metric | Definition | Month 3 Target | Month 6 Target |
|---|---|---|---|
| DAU/MAU (Expert) | Expert daily active / monthly active | 40% | 50% |
| DAU/MAU (Retail) | Retail trader daily active / monthly active | 30% | 40% |
| Swipes per retail session | Average swipes per app open | 8 | 12 |
| Match rate | Mutual matches / total right swipes by retail | 15% | 20% |
| Chat initiation rate | Chat messages sent / total matches | 70% | 80% |
| Messages per matched pair (7-day) | Indicator of conversation depth | 10 | 15 |

### 8.3 Conversion and Revenue Metrics

| Metric | Definition | Month 3 Target | Month 6 Target |
|---|---|---|---|
| Match-to-subscription rate | Paid subscriptions / total matches | 8% | 15% |
| Time to first subscription | Median days from match to first payment | 14 days | 7 days |
| Expert subscription MRR | Sum of expert platform sub revenue | $10,000 | $35,000 |
| Retail subscription MRR (gross) | Sum of retail-to-expert subscription revenue | $15,000 | $60,000 |
| Platform commission MRR (20%) | 20% of retail subscription MRR | $3,000 | $12,000 |
| Broker CPA revenue (monthly) | Commission from funded referral accounts | $0 (MVP) | $15,000 |

### 8.4 Retention and Quality Metrics

| Metric | Definition | Target |
|---|---|---|
| Expert 90-day retention | Experts still active 90 days after go-live | 70% |
| Retail 30-day retention | Retail traders with at least 1 app open in month 2 | 45% |
| Subscription churn rate | Monthly cancellations / active subscriptions | < 10% |
| Expert average subscriber count | Average paying retail subscribers per expert | 5 (Month 6) |
| Expert NPS | Net Promoter Score (quarterly survey) | 40+ |
| Retail NPS | Net Promoter Score (quarterly survey) | 35+ |
| Flagged/removed expert rate | Experts removed for misconduct / total experts | < 1% |

### 8.5 Broker Partner Metrics (Phase 2+)

| Metric | Definition | Target |
|---|---|---|
| Referral click-to-registration rate | Registrations / affiliate link clicks | 20% |
| Registration-to-funded rate | Funded accounts / registrations | 35% |
| Broker partner count | Active broker integrations | 3 (Month 6), 8 (Month 12) |
| Average CPA per funded account | Total broker revenue / funded accounts | $350 |

---

## 9. MVP Scope and Phased Roadmap

### 9.1 Phase 1 -- MVP (Months 0-3)

**Goal:** Validate the core swipe-match-subscribe mechanic with a small, high-quality cohort. Generate first revenue. Prove match-to-subscription conversion.

**In scope:**
- Expert profile creation with manual performance submission
- Retail trader profile and preference setup
- Swipe/discovery engine (basic preference overlap sorting)
- KYC for experts (Jumio integration)
- Mutual match formation
- In-app chat (text + image)
- Expert service listing + subscription creation
- Stripe Connect payments (20% platform commission)
- Expert platform subscription billing (Basic/Pro/Elite)
- Push notifications (FCM)
- Basic admin dashboard
- iOS + Android app (TestFlight + Play Store internal testing → public launch end of Phase 1)

**Out of scope (deferred to Phase 2):**
- Smart filters, Broker API copy trading, Leaderboard, Voice/video, ML matchmaking, Automated broker affiliate commission tracking

**Team for Phase 1:**
- 2 React Native engineers
- 2 Node.js backend engineers
- 1 UI/UX designer
- 1 Product Manager
- 0.5 DevOps/infrastructure engineer
- Legal counsel (contract basis)

**13-Week Milestone Table:**

| Week | Milestone |
|---|---|
| 1-2 | Technical architecture finalized, design system established, Figma prototypes approved |
| 3-4 | Auth, user profiles (both types), onboarding flows complete (dev environment) |
| 5-6 | Swipe engine, card UI, match formation logic complete |
| 7-8 | Chat system (WebSocket), push notifications, KYC integration |
| 9-10 | Stripe Connect integration, expert subscription billing, service listing/payment |
| 11 | Admin dashboard V1, QA testing, bug fixes |
| 12 | TestFlight / Play Store internal testing; beta with 10 experts + 50 retail traders |
| 13 | App Store / Play Store submission; launch marketing begins |

---

### 9.2 Phase 2 -- Growth (Months 4-9)

**Goal:** Increase match quality and conversion. Unlock broker revenue stream. Launch copy trading with first broker partner.

**Scope:**
- Smart filters on discovery screen
- Automated broker affiliate referral tracking (tracking links, webhooks, commission ledger)
- V1 copy trading: MetaTrader 4/5 API integration with first broker partner
- Leaderboard (verified experts only)
- Expert performance auto-verification via broker API
- In-app coaching session scheduling and voice/video (Daily.co)
- Rule-based compatibility scoring for discovery queue ranking
- Enhanced expert analytics dashboard
- App Store rating prompt (triggered after 3rd match for retail, 1st subscriber for expert)

---

### 9.3 Phase 3 -- Scale (Months 10-18)

**Goal:** Deepen the platform moat through AI matchmaking, expand broker partnerships, develop B2B white-label product.

**Scope:**
- ML-based matchmaking (collaborative filtering trained on Phase 1-2 behavioral data)
- cTrader API integration
- White-label platform for broker partners
- Advanced expert analytics (cohort analysis, slippage reporting, revenue forecasting)
- Copy trading performance fee infrastructure (5-10% of expert profits)
- Multi-language support (Spanish, Portuguese, Arabic -- prioritized by Phase 1-2 geo data)
- US market soft launch (pending legal review)
- Expert certification program ("TradeMatch Certified Expert" tier)

---

## 10. Open Questions and Assumptions

### 10.1 Regulatory and Legal (Requires Legal Counsel Decision)

1. **Copy trading and RIA registration (US):** Does automated copy trading constitute discretionary portfolio management under the Investment Advisers Act of 1940? This decision gates the US market launch timeline. *[BLOCKER]*

2. **MiFID II platform authorization (EU):** Does facilitating expert-retail connections + payment processing require TradeMatch to seek MiFID II authorization? Preliminary assumption: no, if TradeMatch is a marketplace/software platform rather than an investment firm -- but this requires a qualified legal opinion. *[BLOCKER]*

3. **Apple IAP for expert subscriptions:** Do expert platform subscriptions (Basic/Pro/Elite) trigger the App Store section 3.1.1 IAP requirement? If yes, Apple's 15-30% commission severely impacts margin. Planned mitigation: web-based subscription checkout for experts. Requires App Store policy review. *[BLOCKER]*

4. **Geographic restrictions for MVP launch:** Which jurisdictions should be excluded from MVP due to regulatory complexity? Assumption: US excluded, plus any jurisdiction requiring broker licensing for the platform. Needs legal confirmation. *[BLOCKER]*

### 10.2 Product and Business Model

5. **Expert verification depth (MVP):** Is government ID KYC + one account statement PDF sufficient for MVP launch without significant expert fraud risk? *[Assumption: yes, with clear "self-reported" labeling on performance data]*

6. **Retail trader capital verification:** Should retail traders verify capital via brokerage account read-only connection? *[Deferred to Phase 2 as optional "Verified Capital" badge with incentive]*

7. **Basic tier discovery visibility:** Should Basic tier experts be deprioritized in the sort order (not excluded) relative to Pro/Elite? *[Proposed: yes -- deprioritized but not excluded; requires stakeholder sign-off]*

8. **Broker partner onboarding timeline:** Which broker partners are in active discussions? At least one broker MOU should be signed before Phase 1 launch to de-risk Phase 2 copy trading timeline. *[Open -- business development must confirm]*

9. **Content moderation for implausible performance claims:** Does TradeMatch have grounds to remove profiles with implausible self-reported data? *[Assumption: yes, via ToS and admin review process]*

10. **Chat content moderation:** AI-assisted proactive moderation deferred to Phase 2. MVP uses reactive moderation (reports reviewed within 24 hours). *[Assumption: acceptable for beta; must reassess before public launch]*

### 10.3 Technical

11. **Swipe queue preloading strategy:** Preload 20 cards; fetch next 20 when 5 cards remain. *[Assumption -- validate during Phase 1 performance testing]*

12. **Copy trading latency SLA (500ms):** Dependent on broker API quality and infrastructure proximity. Must be tested with each broker integration before committing to retail-facing feature.

13. **Chat media storage retention:** Chat images retained for 12 months; text message history retained for lifetime of match. *[Assumption -- revisit at Phase 2 based on storage cost]*

14. **Offline behavior:** MVP uses standard React Native network handling with React Query retry logic. No offline-first architecture in Phase 1. Chat messages queued locally if sent without connectivity, delivered on reconnection. *[Assumption -- acceptable for MVP]*

---

## Document Revision History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | March 25, 2026 | Product Team | Initial draft |

## Next Steps

1. Circulate to technical lead, legal counsel, and business development for review by **April 4, 2026**
2. Resolve open questions **1, 3, 4, and 8** as blockers before Phase 1 development kickoff
3. Conduct **5 expert trader interviews** and **5 retail trader interviews** to validate persona assumptions and MVP feature prioritization
4. Commission legal review of financial advice disclaimer language and geographic restriction list
5. Begin Figma design sprints for core flows (swipe engine, expert profile, onboarding) in parallel with legal review
