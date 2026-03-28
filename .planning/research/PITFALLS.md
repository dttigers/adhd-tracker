# Pitfalls Research

**Domain:** ADHD self-tracking / personal insight mobile app
**Researched:** 2026-03-28
**Confidence:** MEDIUM-HIGH (multiple sources corroborating; domain-specific research verified with academic and clinical sources)

---

## Critical Pitfalls

These mistakes cause rewrites, user abandonment, or fundamental trust failures.

---

### Pitfall 1: Friction Kills Logging Before Patterns Can Form

**What goes wrong:**
Users intend to log consistently, but if the capture flow requires more than 2-3 taps, they skip it "just this once" — and then permanently. With ADHD specifically, time blindness and task initiation difficulties mean any friction is amplified. The entry never happens, data stays sparse, and pattern recognition has nothing to analyze. The app becomes unused within two weeks.

**Why it happens:**
Developers build forms that reflect what they want to know, not what users are willing to type in the moment. Required fields, multi-step flows, category pickers, and structured tags all feel reasonable in design reviews but create real abandonment in field use.

**How to avoid:**
- Default logging flow must be: open app → one text field → submit. Everything else is optional enrichment.
- One-tap quick entries (emoji, preset contexts, energy levels) for when typing is too much.
- "Finish later" drafts so incomplete entries get saved, not lost.
- Always prototype the logging flow with a real timer. If capture takes more than 15 seconds, cut it.

**Warning signs:**
- Design review produces a form with more than three required fields.
- "Required" vs. "optional" debate happens in planning (always default to optional).
- Logging flow has navigation steps (back button, next button).

**Phase to address:**
Core logging infrastructure phase — the capture flow must be designed and tested for frictionlessness before any other features are built on top of it.

---

### Pitfall 2: Shame Spirals from Missed Logging Streaks

**What goes wrong:**
Any feature that tracks consistency — streaks, streak counters, "days since last entry" displays, broken-chain visuals — directly triggers the ADHD shame spiral. ADHD users already live in a chronic state of "I failed again." When an app visually confirms that failure (streak broken, no entries this week), the psychological response is not motivation — it's avoidance. The user stops opening the app to escape the guilt. This is not a metaphor; it is a documented clinical pattern.

**Why it happens:**
Streak mechanics work for neurotypical gamification. They create loss aversion and engagement. Developers copy this pattern without considering that ADHD users have disproportionately high shame sensitivity (rejection sensitive dysphoria) and that the stakes feel much higher.

**How to avoid:**
- Do not build streaks. Do not show "X days since last log." Do not show a gap in a calendar grid.
- If showing history, show what was logged, not what wasn't.
- Celebrate any engagement without implying failure for absence.
- If patterns must show time, use "you've logged N times total" rather than "you missed 4 days."

**Warning signs:**
- Any calendar heatmap that shows "empty" states prominently.
- Notification copy that says "You haven't logged today" or references a broken streak.
- Feature request to add "streaks" from a non-ADHD perspective.

**Phase to address:**
Engagement and notifications phase — write explicit anti-shame design rules before implementing any retention feature. Apply them to notification copy review.

---

### Pitfall 3: LLM Hallucinated Patterns Presented as Insights

**What goes wrong:**
The AI layer produces plausible-sounding pattern summaries ("You seem more focused on mornings after good sleep") that are not actually supported by the user's data. At small data volume (first 2-4 weeks), statistical significance is nonexistent. The LLM fills this void with confident-sounding inferences drawn from training data about ADHD in general, not from the user's actual logs. The user trusts these insights, builds self-narratives around them, and potentially makes decisions (medication timing, work scheduling) based on fictional patterns.

**Why it happens:**
LLMs are optimized to produce helpful, confident responses. They do not know when to say "there isn't enough data yet." Developers integrate LLM summarization without adding data-quality gates or uncertainty signals.

**How to avoid:**
- Gate AI pattern synthesis behind a minimum data threshold (e.g., 20+ entries, 2+ weeks).
- When LLM generates insights, require it to cite specific entries (dates, logged content) that support the claim.
- Display uncertainty explicitly: "Possible pattern, based on 8 entries — log more to confirm."
- Treat AI outputs as hypotheses, not findings: "You might want to notice whether..." not "You tend to..."
- Local-first architecture so raw data and LLM calls are auditable.

**Warning signs:**
- LLM insights display immediately after first entry.
- Insight copy uses declarative language ("You are", "You always") rather than tentative language ("It looks like", "You might").
- No minimum data volume check before insight generation runs.

**Phase to address:**
AI insight layer phase — define and enforce data-quality gates before the LLM integration is built. Establish the language register (tentative, not declarative) as a design rule before writing any insight copy.

---

### Pitfall 4: Over-Engineering the Tracking Schema Upfront

**What goes wrong:**
The data model is built to capture everything the developer can think of: mood, energy, focus, medication time, sleep quality, exercise, diet, social context, work context, weather, time of day. The logging form sprawls. Users try to fill it in once, feel overwhelmed, and never open the app again. The schema then locks in complexity that makes the app harder to maintain and harder to rearchitect when you discover which 3 fields users actually care about.

**Why it happens:**
ADHD tracking is intellectually interesting. There are many plausible variables. The developer (often hyperfocusing) builds the comprehensive system they wished existed. This is especially common when the developer is themselves ADHD or newly diagnosed and in the research phase.

**How to avoid:**
- Start with one free-text field and a timestamp. That is the MVP data model.
- Add structured fields only when user behavior demonstrates demand (users are typing the same things repeatedly in free text).
- Keep structured fields optional enrichment, never required fields.
- Design the schema to be extensible, not comprehensive upfront.

**Warning signs:**
- Data model planning session produces more than 5 fields before any user has logged a single entry.
- Arguments about which fields are "essential" happening in early phases.
- Schema discussions driven by "what would be useful for analysis" rather than "what users will actually type."

**Phase to address:**
Data model and schema phase (early) — explicitly decide what is deferred. Write down the fields you are NOT including and why.

---

### Pitfall 5: Notification Design That Trains Users to Ignore the App

**What goes wrong:**
Logging reminders are sent at regular intervals (9am, 1pm, 5pm daily). Within a week, ADHD brains auto-dismiss them as noise. The notifications become invisible. Worse, if they appear when the user is mid-task, they create interruption stress. The user starts to resent the app and eventually disables notifications or deletes it.

**Why it happens:**
Developers think reminders will solve the "users forget to log" problem. Regular scheduled notifications seem like the obvious solution. The actual behavior of ADHD users under notification overload is not considered.

**How to avoid:**
- No scheduled notifications in v1. The first version should get by on organic usage.
- If notifications are added, they must be opt-in, user-scheduled, and easily dismissible without guilt.
- Never send "you haven't logged today" notifications — these trigger shame spirals (see Pitfall 2).
- If reminders are valuable, let users choose exactly when and how (not preset defaults they have to opt out of).

**Warning signs:**
- Default notification schedule planned in early roadmap.
- Notification content includes any language about absence ("you missed", "haven't logged", "only X days").
- Notification frequency > 1/day being considered.

**Phase to address:**
Engagement and notifications phase — default to no scheduled notifications. If user testing shows organic logging drops off without reminders, add opt-in reminder design as a follow-up.

---

### Pitfall 6: Sensitive Mental Health Data Without Proper Security

**What goes wrong:**
The app stores deeply personal mental health data — emotional states, medication notes, crisis moments, relationship context. If this data is stored insecurely (cleartext, third-party analytics SDKs with data access, unencrypted cloud sync), a breach or data sale exposes the most sensitive information the user has ever written. Mental health data sells for $1,000+ per record. Many mental health apps have been found to share user data with advertisers.

**Why it happens:**
Developers focus on features. Security is treated as an afterthought. Third-party SDKs (analytics, crash reporting, ads) are included without auditing their data access scope. Cloud sync is implemented without encryption at rest.

**How to avoid:**
- Design as local-first: data lives on device by default. Cloud sync is opt-in.
- No third-party analytics SDKs that access journal content.
- If cloud storage is used, encrypt at rest before upload (user-controlled encryption keys preferred for v2).
- Explicit privacy policy that is honest about what data leaves the device and when.
- Review every dependency for data exfiltration risk before including it.

**Warning signs:**
- Firebase Analytics or similar SDKs included without auditing what data they can access.
- Cloud sync implemented as the default with no local-only option.
- Privacy policy written after the architecture is decided.

**Phase to address:**
Infrastructure and data architecture phase (early) — make the local-first vs. cloud decision before writing any data layer code. Security architecture is not a retrofittable feature.

---

### Pitfall 7: Building for ADHD in General Instead of "Newly Diagnosed, Self-Discovery Mode"

**What goes wrong:**
Research on ADHD apps shows most tools are built for symptom management, medication adherence tracking, or productivity optimization. A user who is newly diagnosed and in self-discovery mode has a fundamentally different need: understanding themselves, building vocabulary for their experience, and finding patterns that help them make sense of their life. Building a task manager or habit tracker for this user is the wrong product. Building a clinical symptom checklist is alienating.

**Why it happens:**
"ADHD app" is a known category with known patterns. Developers copy existing ADHD tools without interrogating whether those tools serve the actual user in front of them.

**How to avoid:**
- Keep the user model explicit: newly diagnosed adult, in self-discovery mode, needs insight not management.
- Reject features that imply the user needs to be more productive, more compliant, or more "fixed."
- Prioritize features that build self-knowledge: pattern visibility, emotional vocabulary, contextual understanding.
- Avoid clinical or diagnostic framing ("symptom severity", "ADHD score") — the user is not self-diagnosing again; they are exploring.

**Warning signs:**
- Feature planning meeting produces "habit tracker," "task manager," or "medication reminder" as core features.
- UX language uses words like "compliance," "adherence," "symptom."
- Design assumptions treat the user as someone who needs to be reminded to do things (vs. someone who wants to understand themselves).

**Phase to address:**
Product definition and feature roadmap phase — write a user model document before any feature list. Every feature must pass the test: "Does this help a newly diagnosed person understand themselves better?"

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Unstructured free-text only (no data schema) | Fast to build, frictionless | Pattern analysis requires NLP pre-processing forever; can't query by field | MVP only — add structured optional fields in phase 2 |
| LLM insights without data-quality gates | Immediate "wow" factor for demos | Produces hallucinated insights on sparse data; erodes user trust permanently | Never — always gate behind minimum data thresholds |
| Third-party analytics SDK for quick instrumentation | Fast insight into user behavior | SDK may exfiltrate sensitive content; creates privacy debt | Never for content-accessing SDKs; OK for crash reporting only |
| Cloud-first data storage | Simpler backend, easier multi-device | Privacy exposure; user trust damage if breached; hard to retrofit local-first | Never for v1 — start local-first, add optional cloud sync later |
| Streak/consistency tracking for engagement | Familiar engagement pattern | Triggers shame spirals in ADHD users; causes abandonment | Never for this user population |
| Required structured fields in logging form | "Cleaner" data for analysis | Adds friction; users abandon the log entirely | Never — all enrichment fields must be optional |

---

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| LLM API (OpenAI, Anthropic, etc.) | Sending full journal history in every prompt | Chunk and summarize; use retrieval-augmented approach for pattern queries; watch token cost at scale |
| LLM API | Displaying raw LLM output as authoritative insight | Wrap with uncertainty language; require citations to specific entries; add data-quality gates |
| Push notifications (APNs/FCM) | Scheduling fixed daily reminders without user opt-in | Make notifications fully opt-in; user-scheduled; no defaults |
| Cloud storage (if added) | Storing plaintext mental health data | Encrypt at rest before upload; user controls whether sync is on |
| Local SQLite / device storage | No migration strategy for schema changes | Use a migration library (Drizzle, Expo SQLite migrations) from day one — retrofitting migrations is painful |

---

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Querying all entries for pattern analysis | Slow analytics tab; UI freezes on scroll | Paginate queries; precompute aggregate summaries; index by timestamp | ~500+ entries (weeks of daily use) |
| Running LLM pattern analysis synchronously on navigation | Long loading screens; timeouts | Move all LLM calls to background jobs; show cached results with "updating" state | Immediately — always async |
| Full-text search over unindexed free text | Search takes seconds | Add FTS5 index in SQLite from the start | ~200+ entries |
| Re-rendering entire entry list on each log | Jank and dropped frames | Virtualized list (FlashList for React Native) from day one | ~100+ entries |
| Storing LLM API key in app bundle | Security/cost risk | Server-side proxy for LLM calls; never bundle API keys in client | Day one — never acceptable |

---

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing journal entries without encryption on device | Physical device access exposes all mental health data | Use encrypted storage (Expo SecureStore or SQLCipher for SQLite) |
| Third-party SDK data access to journal content | SDK vendor harvests/sells emotional health data | Audit every SDK dependency; use crash-only SDKs that cannot access app data |
| LLM API key embedded in mobile app bundle | Key extraction = unlimited API costs charged to developer | Proxy all LLM calls through a server; never expose keys client-side |
| Cloud sync without encryption | Breach or insider access exposes diary-level personal data | Encrypt before upload; consider user-controlled keys for v2 |
| Logging user content to crash reporting tools (Sentry, etc.) | Sentry captures sensitive text in stack traces | Scrub PII/content from crash reports; never log entry text in error contexts |

---

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Calendar grid showing "empty" days prominently | Induces shame and avoidance; users stop opening the app | Show only what was logged; no empty-state guilt signaling |
| AI insight copy using declarative language ("You tend to...") | User treats hallucinated patterns as ground truth; builds false self-narratives | Use tentative language ("It looks like...", "You might want to notice...") with explicit entry citations |
| Long-form journaling as the primary capture model | High friction kills logging consistency; works for some users but not most | Default to quick capture (1 sentence, emoji, preset tags); long-form is optional enrichment |
| Progress toward "completeness" metric | Incomplete entries feel like failures | No completeness score; any log is a good log |
| Forcing category selection before logging | Adds cognitive load at the worst moment (when something just happened) | Log first, categorize later (or never) |
| Showing "you last logged X days ago" | Guilt and shame spiral trigger | Show last entry's content, not the time gap |
| Analysis dashboards with too many charts | Overwhelm; ADHD users stop reading dashboards that require cognitive effort to interpret | One insight at a time; lead with the single most interesting pattern; hide complexity behind progressive disclosure |

---

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Logging flow:** Entry saves successfully — but have you tested with shaky hands, one-handed, in under 15 seconds? Verify the capture flow is genuinely fast under realistic conditions (standing in a parking lot, between meetings).
- [ ] **AI insights:** LLM returns a response — but does it cite specific entries? Does it refuse to generate insights below the data threshold? Does it use tentative not declarative language?
- [ ] **Pattern analysis:** Charts render correctly — but are patterns statistically meaningful at the data volumes a user has after 1 week, 1 month, 3 months? Verify claims are supported by actual entry data.
- [ ] **Notifications:** Notifications are sent — but are they opt-in, user-scheduled, and free of guilt language? Have you audited every notification string for shame triggers?
- [ ] **Privacy:** Data is stored — but is it encrypted at rest? Have you audited every third-party SDK for data access scope? Is cloud sync opt-in with an explicit user decision?
- [ ] **Offline use:** App works with network — but can the user log without any network connection? Can they read past entries offline? Pattern analysis with cached results?
- [ ] **Entry editing:** User can delete entries — but can they edit? Can they add context to an old entry? Missing edit capability feels broken and creates data-quality frustration.

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Schema too complex, users not logging | LOW-MEDIUM | Hide optional fields behind "add more detail" disclosure; don't remove data, just reduce surface area |
| LLM trust erosion from bad insights | HIGH | Add visible data-quality gates retroactively; audit past insights for accuracy; add explicit "hypothesis, not fact" framing; may not recover user trust without app update + communication |
| Shame spiral from streak/calendar UI | MEDIUM | Remove the offending UI element; no user communication needed; monitor re-engagement after update |
| Notification fatigue causing dismissal habit | MEDIUM | Add per-notification-type opt-out; reduce frequency; may need to wait for users to clear the learned dismissal habit |
| Security breach of unencrypted data | VERY HIGH | Cannot undo; requires immediate disclosure, migration to encrypted storage, possible legal action; prevent this at all costs |
| Cloud-first architecture needing retrofit to local-first | HIGH | Data migration is hard; user trust damage from the transition; much easier to start local-first than retrofit |

---

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| High-friction logging | Core logging (Phase 1) | Time the capture flow end-to-end: must complete in under 15 seconds |
| Shame spirals from absence tracking | Core logging + Engagement design (Phase 1-2) | Audit every UI element and notification string for absence/failure signaling |
| LLM hallucinated patterns | AI insight layer (Phase 3+) | Gate insights behind data threshold; require entry citations in every AI output |
| Over-engineered schema | Data architecture (Phase 1) | Schema planning session must produce a "things we are NOT building" list |
| Notification training users to ignore | Engagement/notifications phase | Default is zero scheduled notifications; any addition is opt-in only |
| Sensitive data security | Infrastructure (Phase 1) | Encrypted storage from day one; SDK audit before any SDK is added |
| Wrong product for the user | Product definition (pre-Phase 1) | Write user model document: "newly diagnosed, self-discovery mode" — every feature must pass this test |

---

## Sources

- Klarity Health: "Breaking The Chain: Why Streak Features Fail ADHD Users" (October 2025) — [https://www.helloklarity.com/post/breaking-the-chain-why-streak-features-fail-adhd-users-and-how-to-design-better-alternatives/](https://www.helloklarity.com/post/breaking-the-chain-why-streak-features-fail-adhd-users-and-how-to-design-better-alternatives/) [MEDIUM confidence — page title confirmed, full text not accessible]
- PMC: "Journaling with large language models: a novel UX paradigm for AI-driven personal health management" (2025) — [https://pmc.ncbi.nlm.nih.gov/articles/PMC12234568/](https://pmc.ncbi.nlm.nih.gov/articles/PMC12234568/) [HIGH confidence — full text verified]
- Frontiers in Public Health: "Applications for the management of ADHD: a systematic review" (2025) — [https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2025.1483923/full](https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2025.1483923/full) [HIGH confidence — full text verified]
- Frontiers in Digital Health: "Digital health technologies for adults with ADHD: a scoping review" (2026) — [https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1746732/full](https://www.frontiersin.org/journals/digital-health/articles/10.3389/fdgth.2026.1746732/full) [MEDIUM confidence — title verified, full text not fetched]
- Mad in America: "The Compliance Machine: How ADHD Habit-Tracking Apps Enforce the Disease Model" (March 2026) — [https://www.madinamerica.com/2026/03/the-compliance-machine-how-adhd-habit-tracking-apps-enforce-the-disease-model/](https://www.madinamerica.com/2026/03/the-compliance-machine-how-adhd-habit-tracking-apps-enforce-the-disease-model/) [LOW confidence — link found, page blocked 403]
- ADDitude Magazine: "Shame Cycle with ADHD: How I Avoid Spiraling" — [https://www.additudemag.com/shame-cycle-adhd-strategies/](https://www.additudemag.com/shame-cycle-adhd-strategies/) [MEDIUM confidence — corroborates shame spiral pattern from multiple clinical sources]
- Memtime: "ADHD & Time Tracking Challenges Investigated" — [https://www.memtime.com/blog/adhd-time-tracking-challenges](https://www.memtime.com/blog/adhd-time-tracking-challenges) [MEDIUM confidence — corroborates time blindness incompatibility with time tracking]
- PMC: "App fatigue in mHealth: Beyond improving apps, advance equity by meeting people where they are" (2025) — [https://pmc.ncbi.nlm.nih.gov/articles/PMC12637926/](https://pmc.ncbi.nlm.nih.gov/articles/PMC12637926/) [MEDIUM confidence — title verified]
- TechRepublic / BleepingComputer: "Android mental health apps with 14.7M installs filled with security flaws" — [https://www.bleepingcomputer.com/news/security/android-mental-health-apps-with-147m-installs-filled-with-security-flaws/amp/](https://www.bleepingcomputer.com/news/security/android-mental-health-apps-with-147m-installs-filled-with-security-flaws/amp/) [MEDIUM confidence — multiple sources corroborate finding]
- Nature Scientific Reports: "'My AI is Lying to Me': User-reported LLM hallucinations in AI mobile apps reviews" (2025) — [https://www.nature.com/articles/s41598-025-15416-8](https://www.nature.com/articles/s41598-025-15416-8) [HIGH confidence — peer reviewed]
- arXiv: "Confirmation Bias in Generative AI Chatbots" (2025) — [https://arxiv.org/pdf/2504.09343](https://arxiv.org/pdf/2504.09343) [MEDIUM confidence — title verified]
- Appbot: "App Push Notification Best Practices for 2026" — [https://appbot.co/blog/app-push-notifications-2026-best-practices/](https://appbot.co/blog/app-push-notifications-2026-best-practices/) [LOW confidence — industry blog, corroborates notification fatigue statistics]
- Quantified Self / PMC: "How Self-tracking and the Quantified Self Promote Health and Well-being" — [https://pmc.ncbi.nlm.nih.gov/articles/PMC8493454/](https://pmc.ncbi.nlm.nih.gov/articles/PMC8493454/) [HIGH confidence — peer reviewed, corroborates over-tracking burnout patterns]

---
*Pitfalls research for: ADHD self-tracking / personal insight mobile app*
*Researched: 2026-03-28*
