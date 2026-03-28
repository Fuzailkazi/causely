# Causely — Feature Impact Simulator

**Make data-backed feature decisions in minutes, not meetings.**

Causely is an AI-powered decision engine for product managers. Describe a feature idea → get predicted impact on Activation, Retention, Revenue, and NPS → stress-test your assumptions → export a stakeholder-ready analysis.

![Next.js 16.2](https://img.shields.io/badge/Next.js-16.2-black?style=flat-square)
![React 19.2](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square)
![Gemini 2.5](https://img.shields.io/badge/Gemini-2.5-FF6F00?style=flat-square)

---

## The Problem

Every sprint, PMs waste hours justifying roadmap decisions:
- "What's the expected impact of this feature?"
- "Why should we build X instead of Y?"
- "What could go wrong?"

You end up making slides with gut-feel estimates, or skipping the analysis entirely.

## The Solution

Causely gives you an AI-generated impact analysis you can actually share with stakeholders. It's the difference between "I think this will help retention" and showing up with a structured analysis document.

---

## What It Does

| Step | What Happens |
|------|--------------|
| **1. Describe** | Chat-style input captures feature name, description, target users, current metrics |
| **2. Analyze** | AI predicts impact on 4 key metrics with confidence levels and reasoning |
| **3. Stress-test** | Toggle assumptions ON/OFF to see how predictions change under different scenarios |
| **4. Compare** | Run A/B comparison between two feature ideas with AI-generated verdict |
| **5. Decide** | Get a clear Ship / Test / Drop recommendation with next steps |
| **6. Export** | Copy as Markdown, download PDF, or share link — ready for PRDs and Slack |

---

## Key Features

### Core Analysis
- **Metric Predictions** — Activation, Retention, Revenue, NPS with % change and confidence
- **Overall Impact Score** — Single 0-100 score for quick prioritization
- **Assumptions & Risks** — What needs to be true, what could go wrong

### Advanced Capabilities
- **Interactive Assumption Engine** — Toggle assumptions off to see worst-case scenarios in real-time
- **Tradeoff Visualizer** — Side-by-side positive vs negative impacts
- **A/B Comparison Mode** — Compare two features with AI-generated winner and reasoning
- **Decision Engine** — Ship/Test/Drop recommendation with concrete next steps
- **RICE Score Calculator** — Auto-calculated prioritization score
- **Pre-mortem Analysis** — "It's 6 months from now and this failed — here's why"
- **Stakeholder Soundbites** — Ready-to-use talking points for CEO, Eng Lead, Design
- **Launch Checklist** — Pre-launch, launch day, and post-launch tasks

### Export Options
- **Copy Markdown** — Paste into Notion, Confluence, or PRDs
- **Download PDF** — Attach to documents or send in Slack
- **Share Link** — Public URL for collaboration

---

## Quick Start

```bash
# Install dependencies
npm install

# Add your Gemini API key to .env.local
echo "GEMINI_API_KEY=your-key-here" > .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and run your first simulation.

### Get a Free API Key
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click "Get API Key"
3. Copy and add to `.env.local`

Free tier: 30 requests/min, 1,500 requests/day — plenty for development and demos.

---

## Example Session

**Input:**
```
Feature: AI-powered onboarding checklist
Description: Personalized onboarding that adapts to user role and goals,
             with progress tracking and smart reminders.
Target: New users in their first 14 days
Metrics: 38% activation, 24% retention, $18 revenue, 32 NPS
```

**Output:**
- Impact Score: 72/100
- Activation: +24% (High confidence)
- Retention: +18% (High confidence)
- Revenue: +25% (Medium confidence)
- NPS: +15% (Medium confidence)
- Decision: **SHIP** — Ready for launch with 10% initial rollout
- 3 key assumptions to validate
- 2 risks to monitor
- Pre-launch, launch day, and week 1 checklist

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16.2 (App Router, Turbopack) |
| UI | React 19.2, Tailwind CSS 4, shadcn/ui |
| Animations | Framer Motion |
| AI | Google Gemini 2.5 Flash-Lite (swappable to OpenAI) |
| Charts | Recharts |
| Storage | localStorage (Supabase planned) |
| Deployment | Vercel |

---

## Project Structure

```
├── app/
│   ├── api/simulate/route.ts   # AI simulation endpoint
│   ├── api/compare/route.ts    # A/B comparison endpoint
│   └── page.tsx                # Main application
├── components/
│   ├── results/
│   │   ├── ResultsCard.tsx
│   │   ├── AssumptionEngine.tsx
│   │   ├── TradeoffVisualizer.tsx
│   │   └── DecisionEngine.tsx
│   └── comparison/
│       └── ComparisonView.tsx
├── lib/
│   ├── ai-provider.ts          # Gemini/OpenAI abstraction
│   ├── prompts.ts              # System prompts
│   └── types.ts                # TypeScript interfaces
```

---

## Switching to OpenAI

```typescript
// lib/ai-provider.ts
export const CURRENT_PROVIDER = 'openai'; // Change from 'gemini'
```

```env
OPENAI_API_KEY=your-openai-key
```

---

## Why This Exists

This is portfolio-grade work that demonstrates:

| Skill | How It's Demonstrated |
|-------|----------------------|
| **Product Thinking** | Solves a real PM pain point with clear user flow |
| **AI/LLM Integration** | Structured prompts, JSON output parsing, provider abstraction |
| **Frontend Engineering** | Next.js 16, React 19, state management, animations |
| **System Design** | Stateful flows, caching, history management, export pipeline |
| **UX Design** | Chat-based input, progressive disclosure, actionable outputs |

It proves you can go from a fuzzy idea to a data-backed narrative in one polished experience.

---

## Roadmap

- [x] Core simulation flow
- [x] Interactive Assumption Engine
- [x] Tradeoff Visualizer
- [x] A/B Comparison Mode
- [x] Decision Engine
- [x] Export (Markdown)
- [ ] PDF export
- [ ] Supabase auth + persistence
- [ ] Team workspaces
- [ ] Slack integration
- [ ] Reverse simulation (Goal → Features)

---

## Author

**Fuzail Kazi** — Founding PM at ArmorIQ

- Twitter: [@fuzailkazi_](https://twitter.com/fuzailkazi_)
- LinkedIn: [linkedin.com/in/fuzailkazi](https://linkedin.com/in/fuzailkazi)

---

<p align="center">
  <strong>Built for PMs who want to ship with confidence.</strong>
</p>
