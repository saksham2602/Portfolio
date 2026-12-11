# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences, weighted equally:
- **Hiring:** recruiters and engineering managers filling AI-product and full-stack roles. They skim in seconds, want proof of shipped work, then open the resume or GitHub.
- **Freelance clients:** founders and small businesses looking for someone to build a product. They want to see what Saksham can make and how to reach Saksham.

## Product Purpose
Personal portfolio of Saksham Bhatia, a software developer (B.Tech CSE, Bennett University, 2022–2026). It shows the AI systems and products Saksham has shipped, and turns a visit into a resume download, a GitHub visit or an email. Success: a visitor understands within one viewport that Saksham builds production AI systems, and can act within one click.

## Positioning
Saksham ships AI inside a real production hiring platform, not demo projects: candidate sourcing with LLM-inferred skills, a RAG support agent that replaced a paid vendor, and AI interview proctoring, plus a full-stack range (Next.js, NestJS, Prisma, PostgreSQL).

## Operating Context
Visitors arrive from a resume link, LinkedIn or GitHub, on desktop and phone. The resume PDF lives at `public/` and is linked from the site.

## Capabilities and Constraints
- Stack: Vite + React 18 + TypeScript + Tailwind 3 + framer-motion; Lenis, GSAP available. Static site (deployed on Vercel at iamsaksham.vercel.app).
- Unberry work may be described in full (features and numbers as on the resume) but with no code, screenshots, internal URLs or client names.
- Must keep: profile photo (`public/profile-pic.jpg`), a light/dark theme toggle, and an intro loading screen, all redesigned in the new world.
- Must stay usable on low-end laptops and phones (the previous site added a CPU-safe mode for this reason).

## Evidence on Hand
Source of truth: `D:\Resume\SakshamResume_AI.html` (December 2026).
- **Unberry**, Software Developer, May 2026 – present: 730+ commits and 740+ merged PRs across 12 production repos; AI candidate sourcing (built in a one-day hackathon, 4,600+ lines across 37 files; LLM auto-sourcing, up to 200 candidates per background run); explainable matching (AI-inferred skills, match groups); AI support agent replacing Freshchat (NestJS + Prisma, 25 REST endpoints, Socket.IO, React 19 console, npm chat widget, tiered rules → RAG (pgvector) → LLM → human handoff, NVIDIA NIM / OpenAI swappable); AI interviewer and proctoring (Sarvam / Azure / GPT-4o-transcribe STT, answer-integrity detection, speaker detection, 360° room scans, trust score).
- **Ridipt Technologies**, Software Developer Intern, Oct 2025 – Apr 2026: Prakritify healthcare e-commerce, 8 features across 3 codebases, 98 secured API endpoints, 22 Prisma models.
- **Projects:** LinkedIn AI Content Automation Agent (LangGraph, GitHub + live link), JARVIS YouTube voice assistant, Green Thumb, Tarunya Shopify store (live), ConnectLive (WebRTC).
- Links: GitHub github.com/saksham2602, LeetCode, email bhatiasaksham26@gmail.com, phone on resume only.
- No testimonials, client logos or screenshots of Unberry products exist; do not fabricate them.

## Product Principles
1. Proof over adjectives: every claim is a shipped system with a number or a mechanism.
2. AI work leads; full-stack range supports it.
3. One click to act: resume, email, GitHub always reachable.
4. Fast on any device: motion is earned, never at the cost of a phone.
