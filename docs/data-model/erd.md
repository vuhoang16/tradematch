# TradeMatch — Entity Relationship Diagram

## PostgreSQL Schema (Primary Database)

```
┌──────────────────────────────────────────────────────────────┐
│                          users                               │
├──────────────────────────────────────────────────────────────┤
│ id               UUID        PK                              │
│ firebase_uid     VARCHAR(128) UNIQUE NOT NULL                │
│ role             ENUM('expert','retail','admin') NOT NULL    │
│ email            VARCHAR(255) UNIQUE NOT NULL                │
│ display_name     VARCHAR(100)                                │
│ profile_photo_url VARCHAR(500)                               │
│ country          VARCHAR(2)   (ISO 3166-1 alpha-2)          │
│ kyc_status       ENUM('unverified','pending','verified')     │
│                  DEFAULT 'unverified'                        │
│ is_active        BOOLEAN DEFAULT TRUE                        │
│ is_suspended     BOOLEAN DEFAULT FALSE                       │
│ created_at       TIMESTAMPTZ DEFAULT NOW()                   │
│ updated_at       TIMESTAMPTZ DEFAULT NOW()                   │
└──────────────────────────────────────────────────────────────┘
        │ 1
        │
        ├─────────────────────────────────────────────
        │ 1                                           │ 1
┌───────▼──────────────────────┐      ┌──────────────▼─────────────────────┐
│        expert_profiles       │      │        retail_profiles              │
├──────────────────────────────┤      ├────────────────────────────────────┤
│ id            UUID  PK       │      │ id              UUID  PK            │
│ user_id       UUID  FK(users)│      │ user_id         UUID  FK(users)     │
│ years_exp     SMALLINT       │      │ experience_level ENUM(...)          │
│ bio           VARCHAR(300)   │      │ bio             VARCHAR(200)        │
│ trading_style ENUM(...)      │      │ risk_tolerance  ENUM(...)           │
│ markets       TEXT[]         │      │ capital_range   ENUM(...)           │
│ timeframes    TEXT[]         │      │ markets_interest TEXT[]             │
│ total_return  DECIMAL(6,2)   │      │ primary_goal    ENUM(...)           │
│ max_drawdown  DECIMAL(6,2)   │      │ time_availability ENUM(...)         │
│ win_rate      DECIMAL(5,2)   │      │ created_at      TIMESTAMPTZ         │
│ avg_trade_dur VARCHAR(50)    │      │ updated_at      TIMESTAMPTZ         │
│ trade_count   INTEGER        │      └────────────────────────────────────┘
│ track_record_start DATE      │
│ broker_name   VARCHAR(100)   │
│ perf_verified BOOLEAN        │
│ social_twitter VARCHAR(100)  │
│ social_tv_url  VARCHAR(200)  │
│ subscription_tier ENUM(...)  │
│ stripe_account_id VARCHAR(64)│
│ is_live       BOOLEAN        │
│ created_at    TIMESTAMPTZ    │
│ updated_at    TIMESTAMPTZ    │
└──────────────────────────────┘
        │ 1
        │
        │ n
┌───────▼──────────────────────┐
│     expert_services          │
├──────────────────────────────┤
│ id            UUID  PK       │
│ expert_id     UUID  FK       │
│ service_type  ENUM('copy_trading','coaching','referral') │
│ title         VARCHAR(100)   │
│ description   VARCHAR(150)   │
│ price_cents   INTEGER        │
│ billing_period ENUM('monthly','one_time') │
│ trial_days    SMALLINT DEFAULT 0 │
│ is_active     BOOLEAN        │
│ stripe_price_id VARCHAR(64)  │
│ created_at    TIMESTAMPTZ    │
└──────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                          swipe_events                        │
├──────────────────────────────────────────────────────────────┤
│ id            UUID        PK                                 │
│ swiper_id     UUID        FK(users) -- retail trader         │
│ swiped_id     UUID        FK(users) -- expert                │
│ direction     ENUM('right','left','super')                   │
│ swiped_at     TIMESTAMPTZ DEFAULT NOW()                      │
│                                                              │
│ INDEX: (swiper_id, swiped_id) UNIQUE                        │
│ INDEX: (swiped_id, direction) -- for expert's interested queue│
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                           matches                            │
├──────────────────────────────────────────────────────────────┤
│ id            UUID        PK                                 │
│ expert_id     UUID        FK(users)                          │
│ retail_id     UUID        FK(users)                          │
│ status        ENUM('active','unmatched') DEFAULT 'active'    │
│ matched_at    TIMESTAMPTZ DEFAULT NOW()                      │
│ unmatched_at  TIMESTAMPTZ                                    │
│ unmatched_by  UUID        FK(users)                          │
│                                                              │
│ UNIQUE(expert_id, retail_id)                                 │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                       subscriptions                          │
├──────────────────────────────────────────────────────────────┤
│ id                  UUID        PK                           │
│ match_id            UUID        FK(matches)                  │
│ retail_user_id      UUID        FK(users)                    │
│ expert_service_id   UUID        FK(expert_services)          │
│ stripe_subscription_id VARCHAR(64) UNIQUE                    │
│ stripe_customer_id  VARCHAR(64)                              │
│ status              ENUM('trialing','active','past_due',     │
│                          'cancelled','paused')               │
│ current_period_start TIMESTAMPTZ                             │
│ current_period_end   TIMESTAMPTZ                             │
│ cancel_at_period_end BOOLEAN DEFAULT FALSE                   │
│ created_at          TIMESTAMPTZ DEFAULT NOW()                │
│ updated_at          TIMESTAMPTZ DEFAULT NOW()                │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                      payment_events                          │
├──────────────────────────────────────────────────────────────┤
│ id                  UUID        PK                           │
│ subscription_id     UUID        FK(subscriptions)            │
│ stripe_invoice_id   VARCHAR(64)                              │
│ amount_cents        INTEGER                                  │
│ platform_fee_cents  INTEGER     -- 20% of amount             │
│ expert_payout_cents INTEGER     -- 80% of amount             │
│ status              ENUM('succeeded','failed','refunded')    │
│ occurred_at         TIMESTAMPTZ                              │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                      expert_subscriptions                    │
│             (expert's TradeMatch platform billing)           │
├──────────────────────────────────────────────────────────────┤
│ id                  UUID        PK                           │
│ expert_id           UUID        FK(users)                    │
│ tier                ENUM('basic','pro','elite')              │
│ stripe_subscription_id VARCHAR(64) UNIQUE                    │
│ status              ENUM('active','past_due','cancelled')    │
│ billing_period      ENUM('monthly','annual')                 │
│ current_period_end  TIMESTAMPTZ                              │
│ created_at          TIMESTAMPTZ DEFAULT NOW()                │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                       broker_partners                        │
├──────────────────────────────────────────────────────────────┤
│ id              UUID        PK                               │
│ name            VARCHAR(100) NOT NULL                        │
│ logo_url        VARCHAR(500)                                 │
│ commission_model ENUM('cpa','rev_share','hybrid')            │
│ cpa_amount_cents INTEGER                                     │
│ rev_share_pct   DECIMAL(4,2)                                 │
│ cpa_trigger_event VARCHAR(50)                                │
│ min_deposit_cents INTEGER                                    │
│ webhook_secret  VARCHAR(128) -- for verifying broker webhooks│
│ is_active       BOOLEAN DEFAULT TRUE                         │
│ created_at      TIMESTAMPTZ DEFAULT NOW()                    │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                    affiliate_tracking_links                  │
├──────────────────────────────────────────────────────────────┤
│ id              UUID        PK                               │
│ expert_id       UUID        FK(users)                        │
│ broker_id       UUID        FK(broker_partners)              │
│ tracking_code   VARCHAR(32) UNIQUE NOT NULL                  │
│ full_url        VARCHAR(500)                                 │
│ is_active       BOOLEAN DEFAULT TRUE                         │
│ created_at      TIMESTAMPTZ DEFAULT NOW()                    │
│                                                              │
│ UNIQUE(expert_id, broker_id)                                 │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                    affiliate_events                          │
├──────────────────────────────────────────────────────────────┤
│ id              UUID        PK                               │
│ link_id         UUID        FK(affiliate_tracking_links)     │
│ retail_user_id  UUID        FK(users) NULLABLE               │
│ event_type      ENUM('click','registered','kyc_complete',    │
│                      'funded','first_trade')                 │
│ broker_account_id VARCHAR(100) -- broker's internal ref      │
│ deposit_cents   INTEGER                                      │
│ occurred_at     TIMESTAMPTZ DEFAULT NOW()                    │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                    affiliate_commissions                     │
├──────────────────────────────────────────────────────────────┤
│ id              UUID        PK                               │
│ expert_id       UUID        FK(users)                        │
│ broker_id       UUID        FK(broker_partners)              │
│ trigger_event_id UUID       FK(affiliate_events)             │
│ gross_cents     INTEGER     -- broker pays this to TradeMatch│
│ expert_pct      DECIMAL(4,2) DEFAULT 70.00                   │
│ expert_cents    INTEGER                                       │
│ platform_cents  INTEGER                                      │
│ status          ENUM('pending','confirmed','paid')           │
│ period_start    DATE                                         │
│ period_end      DATE                                         │
│ payout_date     DATE                                         │
│ stripe_transfer_id VARCHAR(64)                               │
│ created_at      TIMESTAMPTZ DEFAULT NOW()                    │
└──────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────┐
│                         reviews                              │
├──────────────────────────────────────────────────────────────┤
│ id              UUID        PK                               │
│ match_id        UUID        FK(matches)                      │
│ reviewer_id     UUID        FK(users) -- retail trader       │
│ expert_id       UUID        FK(users)                        │
│ rating          SMALLINT    CHECK (rating BETWEEN 1 AND 5)   │
│ comment         TEXT                                         │
│ is_visible      BOOLEAN DEFAULT TRUE                         │
│ created_at      TIMESTAMPTZ DEFAULT NOW()                    │
│                                                              │
│ UNIQUE(match_id) -- one review per match                     │
└──────────────────────────────────────────────────────────────┘
```

---

## MongoDB Collections (Chat and Notifications)

### messages collection
```json
{
  "_id": "ObjectId",
  "match_id": "UUID (FK reference to PostgreSQL matches.id)",
  "sender_id": "UUID",
  "type": "text | image",
  "content": "string (text content or S3 URL for images)",
  "read_by": ["UUID"],
  "created_at": "ISODate",
  "expires_at": "ISODate (TTL index: media messages expire after 12 months)"
}
```

### notifications collection
```json
{
  "_id": "ObjectId",
  "user_id": "UUID",
  "type": "new_match | new_message | subscription_confirmed | kyc_update | ...",
  "title": "string",
  "body": "string",
  "deep_link": "string",
  "is_read": "boolean",
  "created_at": "ISODate",
  "expires_at": "ISODate (TTL index: 90 days)"
}
```

---

## Redis Key Patterns

| Key Pattern | Value | TTL | Purpose |
|---|---|---|---|
| `session:{user_id}` | JWT refresh token | 30 days | Session management |
| `jwt_blocklist:{jti}` | "1" | Until token expiry | Logout/revocation |
| `swipe_queue:{retail_id}` | JSON array of expert card data | 5 minutes | Preloaded card queue |
| `swipe_limit:{retail_id}:{date}` | count integer | Until midnight UTC | Daily swipe limit enforcement |
| `presence:{user_id}` | "online" | 30 seconds (refreshed on heartbeat) | Online status for chat |
| `rate_limit:{user_id}` | count integer | 1 minute | API rate limiting |
