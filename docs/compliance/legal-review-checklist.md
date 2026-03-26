# TradeMatch — Legal Review Checklist

**Target completion:** April 4, 2026
**Status:** Pending — Awaiting legal counsel engagement

---

## BLOCKERS (Must resolve before Phase 1 development kickoff)

### Q1: Copy Trading and RIA Registration (US)

**Question:** Does automated copy trading (where an expert's trades are automatically replicated in a retail trader's broker account) constitute discretionary portfolio management under the Investment Advisers Act of 1940? If yes, what compliance infrastructure must TradeMatch or individual experts have in place before this feature is available to US users?

- **Assigned to:** Legal Counsel (SEC/CFTC specialist)
- **Deadline:** April 4, 2026
- **Impact if unresolved:** US market excluded from copy trading feature indefinitely; Phase 2 copy trading feature may require significant compliance architecture changes
- **Current assumption:** US retail traders excluded from MVP entirely; copy trading feature US-restricted until this is resolved
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved
- **Resolution notes:** ___________________________________________

---

### Q2: MiFID II Platform Authorization (EU)

**Question:** Does TradeMatch's facilitation of connections between expert traders and retail traders -- combined with processing payments for investment-related services -- require TradeMatch to seek MiFID II authorization in any EU member state?

- **Assigned to:** Legal Counsel (EU/FCA specialist)
- **Deadline:** April 4, 2026
- **Impact if unresolved:** Potential EU market exclusion or significant compliance overhead; affects broker partner discussions with EU-regulated brokers
- **Current assumption:** TradeMatch is a software marketplace platform, not an investment firm -- legal opinion needed to confirm this characterization is defensible
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved
- **Resolution notes:** ___________________________________________

---

### Q3: Apple App Store IAP Requirement for Expert Subscriptions

**Question:** Do expert platform subscriptions (Basic $29/mo, Pro $79/mo, Elite $199/mo) trigger Apple App Store guideline 3.1.1, which requires in-app purchase (and Apple's 15-30% commission) for subscriptions that unlock in-app functionality when purchased within the app?

- **Assigned to:** Legal Counsel + App Store policy review (Apple Developer Relations)
- **Deadline:** March 31, 2026 (before App Store submission prep begins)
- **Impact if unresolved:** If IAP required, Apple takes 15-30% of expert subscription revenue, drastically reducing platform margin. May require redesigning expert subscription flow to web-only checkout.
- **Current plan:** Expert subscriptions purchased via web checkout (not in-app); app shows subscription status only. This mirrors how platforms like Spotify handle Apple IAP avoidance. Needs policy confirmation.
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved
- **Resolution notes:** ___________________________________________

---

### Q4: Geographic Restrictions for MVP Launch

**Question:** Beyond the US, which additional jurisdictions should be excluded from the MVP launch due to regulatory complexity (broker licensing requirements, investment services regulations, data sovereignty laws)?

- **Assigned to:** Legal Counsel
- **Deadline:** April 4, 2026
- **Impact if unresolved:** Cannot finalize app store geographic availability settings or terms of service before launch
- **Current assumption:** US excluded. Other jurisdictions to be confirmed by legal.
- **Candidate restrictions to evaluate:** Canada (provincial securities law), Australia (ASIC), Japan (FSA), China (restricted market)
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved
- **Resolution notes:** ___________________________________________

---

## HIGH PRIORITY (Should resolve before public launch)

### Q5: Expert Verification Depth for MVP

**Question:** Is the MVP verification bar -- government ID KYC via Jumio/Onfido + one manually submitted account statement PDF -- sufficient to launch without material expert fraud risk that could damage platform credibility?

- **Assigned to:** Product Team + Legal Counsel
- **Deadline:** April 10, 2026
- **Current assumption:** Yes, with all performance data clearly labeled "Self-Reported" on expert profiles until Phase 2 broker API verification is available
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved
- **Resolution notes:** ___________________________________________

---

### Q6: Broker Partner MOU Timeline

**Question:** Which broker partners are in active discussions with TradeMatch? At least one Memorandum of Understanding (MOU) should be signed before Phase 1 launch to de-risk the Phase 2 copy trading and affiliate revenue timeline.

- **Assigned to:** Business Development
- **Deadline:** April 15, 2026
- **Impact if unresolved:** Phase 2 broker CPA revenue stream is delayed; affiliate referral feature has no partners to integrate
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved
- **Broker pipeline:**
  - Broker 1: _______________ Status: _______________
  - Broker 2: _______________ Status: _______________
  - Broker 3: _______________ Status: _______________
- **Resolution notes:** ___________________________________________

---

## MEDIUM PRIORITY (Resolve before Phase 2)

### Q7: CFTC Registration for Forex/Futures Experts

**Question:** Must expert traders offering signals or copy trading in commodity futures and forex markets register as CPOs (Commodity Pool Operators) or CTAs (Commodity Trading Advisors) with the CFTC?

- **Assigned to:** Legal Counsel
- **Deadline:** Before Phase 2 launch (Month 4)
- **Current mitigation:** Forex/futures experts self-certify compliance during onboarding
- **Status:** [ ] Open  [ ] In Review  [ ] Resolved

---

### Q8: Copy Trading Latency SLA (Phase 2)

**Question:** Is the 500ms copy trading signal relay latency target achievable given broker API response times? MetaTrader 4/5 Manager API latency must be tested with each broker integration before committing to retail-facing copy trading feature.

- **Assigned to:** Engineering Team
- **Deadline:** Phase 2 kickoff (Month 4)
- **Status:** [ ] Open  [ ] Testing  [ ] Resolved

---

### Q9: Retail Trader Capital Verification (Phase 2)

**Question:** Should retail traders optionally verify their claimed capital range by connecting a brokerage account (read-only balance confirmation)? This improves match quality but adds friction.

- **Assigned to:** Product Team
- **Deadline:** Phase 2 planning session (Month 3)
- **Current decision:** Deferred to Phase 2 as optional "Verified Capital" badge with incentive (priority in expert's interested queue)
- **Status:** [ ] Open  [ ] Decision Made  [ ] Implemented

---

### Q10: Chat Media Retention Policy

**Question:** How long should chat images (chart screenshots) be retained? Indefinite retention of binary media is expensive at scale.

- **Assigned to:** Engineering + Product
- **Current assumption:** Chat media (images) retained for 12 months. Text message history retained for lifetime of match.
- **Deadline:** Phase 2 planning (Month 3)
- **Status:** [ ] Open  [ ] Decision Made  [ ] Implemented

---

## ONGOING COMPLIANCE REQUIREMENTS

### Financial Advice Disclaimer Review
- [ ] Disclaimer language drafted and reviewed by legal counsel
- [ ] Disclaimer appears on every expert profile (implemented)
- [ ] Disclaimer appears on every subscription confirmation screen (implemented)
- [ ] Expert self-certification form reviewed by legal counsel

### GDPR Compliance
- [ ] Privacy policy drafted and reviewed
- [ ] Cookie policy and consent mechanism implemented
- [ ] Data Processing Agreements (DPAs) executed with all processors:
  - [ ] Stripe
  - [ ] Jumio / Onfido
  - [ ] Firebase / Google
  - [ ] MongoDB Atlas
  - [ ] AWS
- [ ] Right-to-erasure deletion flow tested
- [ ] Data portability export implemented
- [ ] "Do Not Sell" (CCPA) mechanism implemented

### Terms of Service
- [ ] ToS prohibits guaranteed return claims (implemented in community standards)
- [ ] ToS prohibits off-platform money transfer solicitation
- [ ] ToS limits TradeMatch liability for trading losses
- [ ] ToS includes expert independent contractor acknowledgment
- [ ] Expert self-certification of regulatory compliance captured

### Record Keeping
- [ ] All financial transaction records retained for 5 years (US BSA)
- [ ] Stripe transaction records automatically retained via Stripe Dashboard
- [ ] KYC verification results retained for required period (Jumio/Onfido)
- [ ] Suspicious activity monitoring process defined

---

**Document Owner:** Legal / Compliance Team
**Last Updated:** March 25, 2026
