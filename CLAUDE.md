# CLAUDE.md - Feature Impact Simulator

## Project Overview
AI-powered tool for PMs to simulate feature impact on key metrics.

## Tech Stack (Latest Versions - March 2026)
- Next.js 16.2 (Turbopack, App Router)
- React 19.2
- shadcn/ui CLI v4 (radix-ui unified package)
- Tailwind CSS 4
- Gemini 2.5 Flash-Lite API (free tier) - swappable to OpenAI
- Recharts for visualizations
- localStorage for persistence

## AI Provider Config
Currently using: GEMINI (gemini-2.5-flash-lite)
To swap to OpenAI: Change lib/ai-provider.ts and env variable

## Data Schemas
See lib/types.ts for all interfaces

## Behavioral Rules
1. Always show confidence levels with predictions
2. Always list assumptions
3. Always identify risks
4. Save simulations to localStorage
5. Support feature comparison

## Key Files
- lib/ai-provider.ts - AI provider abstraction (swap Gemini/OpenAI here)
- lib/types.ts - TypeScript interfaces
- lib/prompts.ts - AI prompt templates
- lib/storage.ts - localStorage utilities
- app/api/simulate/route.ts - API endpoint

## Next.js 16 Notes
- Turbopack is default bundler (no --turbo flag needed)
- Uses new radix-ui unified package
- middleware.ts deprecated → use proxy.ts for middleware
- React 19.2 features available
