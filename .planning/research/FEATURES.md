# Feature Research

**Domain:** ADHD self-tracking / personal insight app (mobile-first, AI-enhanced journaling)
**Researched:** 2026-03-28
**Confidence:** MEDIUM — sourced from competitor analysis, academic studies, and current app ecosystem reviews; no primary user research conducted

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Quick-capture moment logging | ADHD brains have short working memory windows; capture must happen in seconds or the thought is gone | LOW | Text input at minimum; voice is a strong upgrade |
| Mood / emotional state logging | Every competitor in this space includes it; users correlate mood to productivity and symptoms | LOW | Emoji/scale inputs reduce friction; freetext is secondary |
| Contextual tagging (what, where, who) | Pattern recognition requires context dimensions; raw text alone yields weak patterns | MEDIUM | Predefined tag categories with custom option; avoid blank-slate open fields |
| Timeline / history view | Users need to see past entries chronologically; missing this makes the app feel write-only | LOW | Reverse-chronological scroll is the baseline; filtering is a v1.x add |
| Daily / end-of-day reflection prompt | Anchored review moments build the data corpus; without prompts many users log nothing on low-energy days | LOW | Push notification + pre-structured short prompt (3–5 questions max) |
| Search past entries | ADHD users forget they logged things; retrieval is half the value | LOW | Full-text search; tag filter is a v1.x upgrade |
| Data persistence and sync | Single-device loss = trust destruction for a personal history app | MEDIUM | Cloud sync required; offline-first with background sync preferred |
| Privacy / local-first or encrypted storage | Health and emotional data is sensitive; users in this space are privacy-aware | MEDIUM | At minimum: biometric or PIN lock; ideally: end-to-end encryption or on-device processing |
| Flexible entry cadence (no punishment for gaps) | ADHD users skip days unpredictably; apps that shame gaps get abandoned (retention data: avg 2.4 sessions) | LOW | No streaks that break, no "you missed X days" guilt triggers; just pick up where you left off |
| Mobile-first capture UX | Phone is the primary device; desktop-first UX creates friction that kills the habit | LOW | Native mobile or PWA optimized for one-thumb capture |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valued.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| AI/LLM narrative pattern synthesis | Surfaces non-obvious connections across entries that a user cannot see manually ("You tend to feel overwhelmed on days after less than 6 hours of sleep AND a back-to-back meeting block") | HIGH | Core differentiator for this product; most competitors offer charts, not narrative insight |
| Statistical trend analysis layer | Complements LLM; gives users confidence the patterns are real, not hallucinated — shows frequency, correlation, significance | HIGH | Requires sufficient data volume; only useful after ~2–4 weeks of logging; should be paired with "not enough data yet" state |
| "Living document" insight summary | A persistent, auto-updating profile of how the user works — not just a log, but a synthesized self-knowledge artifact | HIGH | Distinct from journaling apps; this is the personal insight layer that accumulates over time |
| Structured ADHD-specific prompt categories | Prompts tuned to ADHD dimensions: executive function, emotional regulation, hyperfocus, rejection sensitivity, time perception | LOW | Evidence-based from CBT/ACT research; low build cost, high perceived value to newly diagnosed users |
| Energy + context correlation prompts | Morning and end-of-day prompts that capture energy level, focus quality, and blockers alongside mood — creates richer data for pattern analysis | LOW | Distinct from generic mood trackers; framed around ADHD-specific experience dimensions |
| Moment capture with emotion + situation context | Three-field capture: what happened / what I felt / context (where, what I was doing) — tuned for ADHD insight, not just venting | LOW | Key differentiator from generic journaling; structure creates analyzable data |
| "How I work" summary card | Human-readable synthesis: "You do your best deep work in the mornings, get dysregulated after difficult social interactions, and hyperfocus most on creative tasks" | HIGH | The payoff feature — requires LLM + sufficient data; creates genuine value from the accumulated log |
| Gentle re-engagement after gaps | Smart nudge when user has been absent that acknowledges the gap without shame and offers a 60-second re-entry prompt | LOW | Directly addresses the "miss a day → abandon" dropout pattern; no streak mechanics |
| Psychoeducation layer | Brief in-context ADHD explainers tied to patterns ("You've logged rejection sensitivity 4x this week — here's what RSD looks like") | MEDIUM | Valuable for newly diagnosed users; sourced from evidence-based ADHD literature |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Streak counters for logging | Feels motivating; borrowed from habit apps | Punishes the exact inconsistency that ADHD causes; reinforces shame cycle; proven driver of app abandonment in mental health apps | Celebrate log milestones (first 10, first 30) without punishing gaps; show "total logged moments" not "days in a row" |
| Task manager / to-do lists | ADHD users want everything in one place | Task management is a deep and distinct UX problem; adding it turns a self-insight tool into a half-baked productivity app; users will compare it to dedicated tools and find it lacking | Stay in the insight/reflection lane; integrate with existing task tools (e.g., export insights, not manage tasks) |
| Full habit tracking system | Natural companion to mood tracking | Complex habit systems require the executive function ADHD disrupts; they become another source of failure; multiple competitors already do this better | Offer simple daily check-in questions that surface habit-related patterns without requiring habit management |
| Social / accountability features | Community is motivating for some ADHD users | Sharing personal emotional and symptom data creates privacy risk and shame exposure; this is a self-discovery tool, not a social one for v1 | Leave social features to v2+ when trust and privacy architecture are mature |
| Detailed symptom severity scoring (clinical scales) | Feels rigorous and evidence-based | Creates friction (5+ fields per entry); turns a personal insight tool into a clinical assessment; users disengage quickly; journal apps with heavy intake forms have high early abandonment | Use simple proxies: mood emoji, energy slider, focus quality (good/ok/hard); derive signal without clinical overhead |
| Real-time notifications / check-in interruptions throughout day | Seems like it would increase data richness | Frequent interruptions are acutely disruptive to ADHD focus states; users disable notifications, then disengage from the app entirely | Two anchored prompts per day (morning optional, end-of-day primary); make both skippable with zero friction |
| Gamification with failure states (XP loss, level regression) | Dopamine-driven motivation is real for ADHD | Failure states in mental health contexts reinforce the deficit narrative; the criticism from ADHD research is that these mechanics "enforce the disease model" | Positive-only rewards: earn insight unlocks, earn summary cards; never penalize |
| Wearable / biometric auto-import as primary data source | Passive data collection reduces entry burden | Biometric data without qualitative context produces correlation noise; users become confused by charts they can't explain | Wearables as enrichment layer only (v2+); qualitative journaling must be the primary signal source |

---

## Feature Dependencies

```
[Quick-capture moment logging]
    └──requires──> [Data persistence and sync]
    └──enables──> [Timeline / history view]
    └──enables──> [Search past entries]
    └──enables──> [Statistical trend analysis]
                      └──requires──> [Contextual tagging]
                      └──requires──> [Mood logging]
                      └──enables──> [AI/LLM narrative synthesis]
                                        └──enables──> ["How I work" summary card]
                                        └──enables──> ["Living document" insight summary]

[Daily reflection prompt]
    └──enhances──> [Moment logging corpus] (increases data volume for pattern analysis)
    └──requires──> [Push notification]

[Structured ADHD-specific prompts]
    └──enhances──> [Moment logging] (richer, more analyzable entries)
    └──enhances──> [Daily reflection prompt]

[Energy + context correlation prompts]
    └──requires──> [Daily reflection prompt]
    └──enhances──> [Statistical trend analysis]

[Psychoeducation layer]
    └──requires──> [AI/LLM narrative synthesis] (patterns must exist to attach explainers to)

[Gentle re-engagement]
    └──requires──> [Data persistence] (must know when user last logged)
    └──conflicts──> [Streak counters] (incompatible philosophies; don't build both)
```

### Dependency Notes

- **Trend analysis requires contextual tagging:** Unstructured freetext entries are hard to analyze statistically; tags and structured fields are the substrate for pattern detection. Logging without tagging produces low-quality data.
- **LLM synthesis requires data volume:** The AI layer is not useful until users have ~2–4 weeks of entries. The UX must handle the "not enough data yet" state gracefully (show what's coming, don't show empty charts).
- **Living document requires both layers:** The summary card is the output of LLM synthesis operating on a statistically validated data set. It cannot exist without both the data corpus and the analysis pipeline.
- **Gentle re-engagement conflicts with streaks:** These represent opposite philosophies. Choose one. This project should choose gentle re-engagement.

---

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] Quick-capture moment logging (text + emoji mood + 2–3 context tags) — core data collection loop
- [ ] Daily end-of-day reflection prompt with push notification — anchors habit, builds data corpus
- [ ] Timeline / history view — makes the app feel alive; confirms data is being saved
- [ ] Search past entries — enables retrieval, which is the other half of journaling value
- [ ] Privacy / PIN or biometric lock — emotional data requires this from day one; users won't trust without it
- [ ] Data sync / cloud persistence — losing personal history is unrecoverable trust damage
- [ ] Flexible entry cadence (no streak mechanics, no guilt) — foundational UX philosophy that must be in from the start
- [ ] Structured ADHD-specific prompt categories (executive function, emotional regulation, hyperfocus, RSD) — low cost, high signal for this specific audience

### Add After Validation (v1.x)

Features to add once core logging habit is established.

- [ ] Statistical trend analysis (mood over time, energy patterns, context correlations) — trigger: users have 3+ weeks of data
- [ ] AI/LLM narrative pattern synthesis — trigger: statistical layer is working and data quality is validated
- [ ] Energy + context correlation check-ins (morning optional prompt) — trigger: end-of-day prompt has meaningful adoption
- [ ] Gentle re-engagement nudge after absence — trigger: user retention data shows gap dropout pattern
- [ ] Tag-based filtering on timeline — trigger: tag vocabulary has stabilized from usage patterns
- [ ] Psychoeducation layer tied to detected patterns — trigger: LLM synthesis is live

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] "Living document" / How I Work summary card — why defer: requires LLM synthesis + substantial data + significant design work; the insight layer must be trustworthy before surfacing a summary as authoritative
- [ ] Multi-user capability — why defer: adds auth complexity, privacy architecture, and sharing surface that v1 doesn't need
- [ ] Wearable / biometric enrichment — why defer: enrichment layer only valuable when qualitative base is strong
- [ ] Social / accountability features — why defer: privacy architecture and trust must be established first
- [ ] Export / share insights with therapist or doctor — why defer: HIPAA and data handling implications; valuable but complex

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Quick-capture moment logging | HIGH | LOW | P1 |
| Mood / emotional state logging | HIGH | LOW | P1 |
| Contextual tagging | HIGH | LOW | P1 |
| Daily end-of-day reflection prompt | HIGH | LOW | P1 |
| Timeline / history view | HIGH | LOW | P1 |
| Data persistence and sync | HIGH | MEDIUM | P1 |
| Privacy / PIN lock | HIGH | LOW | P1 |
| Search past entries | HIGH | LOW | P1 |
| Flexible cadence (no guilt) | HIGH | LOW | P1 |
| ADHD-specific prompt categories | MEDIUM | LOW | P1 |
| Statistical trend analysis | HIGH | HIGH | P2 |
| AI/LLM narrative synthesis | HIGH | HIGH | P2 |
| Energy + context morning check-in | MEDIUM | LOW | P2 |
| Gentle re-engagement nudge | HIGH | LOW | P2 |
| Tag filtering on timeline | MEDIUM | LOW | P2 |
| Psychoeducation pattern layer | MEDIUM | MEDIUM | P2 |
| "Living document" summary card | HIGH | HIGH | P3 |
| Multi-user / sharing | MEDIUM | HIGH | P3 |
| Wearable integration | LOW | HIGH | P3 |
| Social / accountability | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

---

## Competitor Feature Analysis

| Feature | Bearable / Daylio (symptom trackers) | Inflow (CBT-based ADHD app) | Reflection.app (AI journaling) | Our Approach |
|---------|--------------------------------------|------------------------------|-------------------------------|--------------|
| Mood logging | Yes — icon/scale input | Yes — embedded in program | Yes — via journal entries | Yes — emoji + energy slider |
| Contextual tagging | Yes — extensive symptom tags | Partial — structured exercises | No — freeform | Yes — lightweight, ADHD-tuned categories |
| Daily check-in / reflection | Basic | Structured curriculum | AI-prompted | End-of-day anchor prompt with ADHD-specific questions |
| Pattern visualization | Charts and correlations | Not primary focus | AI search across entries | Statistical layer + LLM narrative synthesis |
| AI/LLM analysis | No (as of research date) | No | Yes — surface themes across entries | Yes — core differentiator; narrative not just charts |
| "How I work" synthesis | No | No | Partial (annual review) | Yes — living document, auto-updated |
| Newly diagnosed support | No | Yes — curriculum-based | No | ADHD-specific prompts + optional psychoeducation |
| Gamification | Streaks (problematic) | Badges and progress | None | Milestone rewards only, no failure states |
| Privacy / encryption | Varies | App-based | Encrypted at rest | PIN/biometric + encrypted storage |
| Task management | No | Yes (study skills focus) | No | Deliberately excluded from v1 |

---

## Sources

- [Best ADHD Apps 2026 — GetInFlow](https://www.getinflow.io/post/best-apps-for-adhd) (MEDIUM confidence — marketing-adjacent but comprehensive list)
- [ADHD Apps: We tested 44 Apps — Saner.AI](https://blog.saner.ai/best-adhd-apps/) (MEDIUM confidence — competitor blog, but cross-referenced feature claims)
- [Bearable ADHD Symptom Tracker](https://bearable.app/adhd-symptom-tracker/) (MEDIUM confidence — official product page)
- [Lunatask ADHD Features](https://lunatask.app/adhd) (MEDIUM confidence — official product page)
- [Journaling for ADHD — Reflection.app](https://www.reflection.app/blog/the-ultimate-guide-to-journaling-for-adhd) (MEDIUM confidence — official blog, evidence-referenced)
- ["A one-stop shop": Real-world use of psychoeducational app for ADHD — PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11847728/) (HIGH confidence — peer-reviewed study, PubMed)
- [The Compliance Machine: ADHD habit-tracking app critique — Mad In America](https://www.madinamerica.com/2026/03/the-compliance-machine-how-adhd-habit-tracking-apps-enforce-the-disease-model/) (MEDIUM confidence — single critical perspective, useful counterpoint)
- [Best Mood Tracking Apps 2026 — LifeStance Health](https://lifestance.com/blog/best-mood-tracking-apps-therapists-top-choices-2026/) (MEDIUM confidence — therapist-recommended list)
- [Focus Apps for ADHD 2026 Analysis — Brain.fm](https://www.brain.fm/blog/focus-apps-for-adhd) (LOW confidence — vendor blog)
- [ADHD Productivity Apps Framework — 10000Hours](https://blog.make10000hours.com/post/adhd-productivity-apps) (LOW confidence — single blog post)

---
*Feature research for: ADHD self-tracking / personal insight app*
*Researched: 2026-03-28*
