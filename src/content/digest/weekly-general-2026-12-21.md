---
title: Skydive brings live computer control into the agent workflow
cadence: weekly
track: general
origin: auto
date: 2026-12-21
summary: OpenAI’s Skydive leads a week of live computer use and voice launches,
  while new research separates fast responses from completed, authorized work.
  Model access, local inference engineering, secret scanning, and retrieval
  infrastructure round out the December 14–21 coverage.
topics:
  - computer-use
  - voice-agents
  - model-releases
  - local-inference
  - agent-tooling
  - agent-evaluation
  - retrieval
  - security
unresolvedFacets:
  - voice-agents
  - local-inference
audioUrl: /media/digests/weekly-general-2026-12-21.mp3
durationSec: 2931
items:
  - title: Meet Skydive
    url: https://openai.com/index/meet-skydive
    source: OpenAI News
    category: tech_articles
  - title: Gemini Live 1 and Gemini Live Duplex 1
    url: https://deepmind.google/blog/introducing-gemini-live-duplex-1-and-gemini-live-1/
    source: Google DeepMind Blog
    category: tech_articles
  - title: Gemini Helium in GitHub Copilot
    url: https://blog.github.com/changelog/2026-12-18-gemini-helium-in-github-copilot/
    source: Changelogs – The GitHub Blog
    category: tech_articles
  - title: Running Qwen4-35B-A3B on a 12 GB GPU with full coding quality
    url: https://blog.jetbrains.com/junie/2026/12/qwen4-35b-junie-local/
    source: JetBrains Company Blog
    category: tech_articles
  - title: "NVIDIA-Labs Open Computer Agent (NOCA): Secure, Scalable Computer Use"
    url: https://arxiv.org/abs/2612.29645
    source: cs.AI updates on arXiv.org
    category: research
  - title: "AICC Bench: Do Full-Duplex Assistants Search When Needed and Deliver
      Correct Answers in Time?"
    url: https://arxiv.org/abs/2612.30293
    source: cs.CL updates on arXiv.org
    category: research
  - title: How LangChain Runs Its Own AI Agents
    url: https://latent.space/p/langchain-agents
    source: "Latent Space: The AI Engineer Podcast"
    category: podcasts
  - title: "GitLab Secret Scanning: Redesigned for speed, accuracy, and coverage"
    url: https://about.gitlab.com/blog/gitlab-secret-scanning/
    source: GitLab Blog (GitLab Duo etc.)
    category: tech_articles
  - title: Bedrock adds Claude Sonnet 5.5 and Haiku 5.5 in-region support in London
    url: https://aws.amazon.com/about-aws/whats-new/2026/12/bedrock-claude-55-uk-london/
    source: AWS What's New (broad; includes Amazon Q)
    category: tech_articles
  - title: Run Gemma 4 faster on desktop with new LiteRT accelerators
    url: https://developers.googleblog.com/run-gemma-4-faster-on-desktop-with-new-litert-accelerators/
    source: Google Developers Blog
    category: tech_articles
  - title: Calling Gemini Enterprise agents with A2A
    url: https://developers.googleblog.com/beyond-the-chat-window-calling-gemini-enterprise-agents-with-a2a/
    source: Google Developers Blog
    category: tech_articles
  - title: PiPNN speeds HNSW index construction
    url: https://x.com/qdrant_engine/status/2132519675255013546
    source: Qdrant(@qdrant_engine)
    category: community
  - title: Weaviate 1.41 adds preview namespaces and decision-model reranking
    url: https://x.com/weaviate_io/status/2133191007197892898
    source: Weaviate • vector database(@weaviate_io)
    category: community
  - title: TheSequence reports Muse Glimmer 1.5 and the week's model launches
    url: https://thesequence.substack.com/p/the-sequence-radar-the-week-ai-stopped
    source: Newsletter Misc
    category: newsletters
highlights:
  - Skydive leads cross-source coverage of live computer use and voice
    interaction.
  - AICC Bench distinguishes time to speech from time to a correct answer; NOCA
    separates model proposals from execution authority.
  - Junie Local reports Qwen4 on 12 GB GPUs, with benchmark scope and
    local-runtime limitations kept explicit.
  - Helium billing eligibility and GitLab scanner confidence defaults matter
    before rollout.
---

OpenAI’s December 14 Skydive announcement drew 600 points and 569 comments in the captured Hacker News snapshot, with coverage from Latent Space, TechCrunch via TLDR, AI Supremacy, and Console. The product gives ChatGPT a live view of a Mac and lets people steer its work with typed or spoken instructions. That combination, computer control with a person still directing the task, is the strongest story in the December 14–21 coverage window.

## Computer use and voice move into the same workflow

[Skydive](https://openai.com/index/meet-skydive) makes the interaction loop the product: see the screen, act on it, accept guidance while working. The cached OpenAI announcement supplies that scope, but no detailed performance table. Latent Space’s headline reports a 10–26× speedup; without the underlying comparison in the available primary text, treat that as a reported claim rather than an established cross-product result. For practitioners, the first useful test is whether a correction stops the pending action before it changes the wrong thing.

Google followed on December 16 with [Gemini Live 1 and Gemini Live Duplex 1](https://deepmind.google/blog/introducing-gemini-live-duplex-1-and-gemini-live-1/). The launch also appeared on Hacker News and in weekly newsletter coverage, reinforcing the week’s focus on live interaction. The cached DeepMind item contains the announcement title without its technical body, so it cannot settle latency, pricing, or availability comparisons. Keep this launch on the evaluation list without treating the name “Duplex” as a benchmark result.

A useful counterweight arrived in [AICC Bench](https://arxiv.org/abs/2612.30293), a preprint covering 1,092 scripted English calls across web queries and six software products. Each of three tested full-duplex assistants skipped retrieval on more than a fifth of web questions whose prior results lacked the needed evidence. Only half of pooled correct answers arrived within five seconds of question end, although more than three quarters of late replies began by two seconds. Measure time to the useful answer, not just time to speech.

[NVIDIA-Labs Open Computer Agent, or NOCA](https://arxiv.org/abs/2612.29645), addresses the other half of that interaction loop: who can authorize an effect. Its research framework puts task state and execution authority outside the model, binds graphical actions to the observations used to choose them, and reconciles uncertain outcomes rather than replaying interrupted actions. The authors report 83.0% mean partial score and 44.4% full success on 108 OSWorld 2.1 tasks. Those are different measures; neither should lose its label when quoted. The architecture deserves attention independently of the leaderboard position.

## Model access changes what teams can actually try

[Gemini Helium reached GitHub Copilot](https://blog.github.com/changelog/2026-12-18-gemini-helium-in-github-copilot/) on December 18, with agentic coding among its intended uses. The operational detail is billing: it uses provider list pricing under usage-based billing, and annual subscriptions still using premium requests do not include it. Rollout is gradual. Business and Enterprise administrators should also check their model policy, because default model enablement can admit new models unless the global default or that model has been disabled.

For UK workloads, [Bedrock added London in-region inference for Claude Sonnet 5.5 and Haiku 5.5](https://aws.amazon.com/about-aws/whats-new/2026/12/bedrock-claude-55-uk-london/). This is an availability change, not a new model release. AWS says inference requests and data stay in the called Region. That can remove a routing constraint for regulated teams, although it does not establish that every tool, log sink, or external service in an agent workflow shares the same boundary.

The open-weight side also deserves a place in the weekly picture. [TheSequence’s December 20 roundup](https://thesequence.substack.com/p/the-sequence-radar-the-week-ai-stopped) reports Meta’s Muse Glimmer 1.5 as an Apache 2.0, 30B open-weight multimodal release with a 1M-token context window and a muse-inference runtime. This is newsletter reporting, not an independently checked model card or local measurement. A claimed context limit and a claim that a model runs on a consumer device leave an important question unanswered: at what memory use and response time when the context is actually full?

## Local inference gains come from the memory system

[JetBrains’ Junie Local preview](https://blog.jetbrains.com/junie/2026/12/qwen4-35b-junie-local/) is the week’s most substantive local-inference engineering report. It brings Qwen4-35B-A3B and Inkling-2-Mini to 12 GB NVIDIA cards, with cold 500K-token checks on an RTX 4090 constrained to smaller memory budgets. On an actual RTX 4070 SUPER, JetBrains reports up to 167 tokens per second decoding, with 162 tokens per second across its long-thinking coding prompts. The implementation combines expert caching, background backup of cold experts, sparse KV prefetching, and a smaller speculative draft footprint.

The evidence needs its qualifications intact. JetBrains compared 67 quantized builds on 50 Terminal-Bench 2.1 coding sessions and reports a 57/100 tie between Qwen4 on Strata and server FP8 on its private coding benchmark. Its Terminal-Bench runs use a local setup that the post explicitly says is not directly comparable with public cloud leaderboards. This supports trying the exact preview on your own tasks; it does not establish universal parity between quantized local models and hosted systems.

[Google’s LiteRT update for Gemma 4](https://developers.googleblog.com/run-gemma-4-faster-on-desktop-with-new-litert-accelerators/) takes a different route through the same hardware problem. It adds desktop support through NVIDIA TensorRT RTX, Apple Core AI, and OpenVINO, with desktop-grade models on Hugging Face and the Google AI Edge stack. The available cached summary contains no numerical hardware table, so there is no defensible speed ranking here. The practical change is a wider set of vendor-native execution paths to test.

## Agent infrastructure needs explicit boundaries and useful measurements

Google’s [Gemini Enterprise A2A guide](https://developers.googleblog.com/beyond-the-chat-window-calling-gemini-enterprise-agents-with-a2a/) describes invoking registered ADK, A2A, Dialogflow, and Workflow Builder chat agents from external applications and orchestrators without a separate A2A server. It covers a managed A2A 0.3.0 HTTP+JSON proxy, selection between A2A and streamAssist, and least-privilege IAM. Treat the integration as a callable service boundary: identity, permitted effects, and completion semantics still need an owner even when the hosting is managed.

In [Latent Space’s conversation with Harrison Chase and Julia Schottenstein](https://latent.space/p/langchain-agents), Open SWE has become Robin, LangChain’s internal generalist. Chase’s proposed distinction is human presence: someone at the keyboard can supply context and catch mistakes, while unattended jobs may need separate instructions and permissions. That is a useful way to choose between one agent and several specialists without pretending that agent count alone determines quality. The episode also asks whether tracing a writing agent’s research proves that anyone published its draft. It does not.

[GitLab Secret Scanning is generally available in GitLab 19.7](https://about.gitlab.com/blog/gitlab-secret-scanning/), for Ultimate customers across its hosted, self-managed, and dedicated offerings. GitLab reports 83% precision and 80% recall on its benchmark, versus 22% and 28% for its prior analyzer. The quality test used Medium confidence with generic detection, while the migration defaults to High confidence. Every finding receives Critical severity, and generic findings appear as new on the first run, so inspect merge approval policies before switching. Otherwise a scanner improvement can block a development queue for reasons unrelated to a newly introduced leak.

## Retrieval work targets construction cost and shared-cluster control

[Qdrant’s PiPNN announcement](https://x.com/qdrant_engine/status/2132519675255013546) reports HNSW construction falling from 84.0 to 16.2 seconds on cohere-wiki-1M, with 5–8× faster builds across three roughly million-vector datasets. It replaces construction-time graph searches with partitioning and cache-friendly matrix multiplication and is experimental in Qdrant 1.20.1. These are vendor-reported build results. They do not establish better query latency or recall at a fixed search budget, which should remain separate acceptance criteria.

[Weaviate 1.41](https://x.com/weaviate_io/status/2133191007197892898) adds preview namespaces with separate collections, users, and roles inside a shared cluster; API key expiration; and decision-model reranking against a stated condition. It also reports a 7× reduction in rescore reads at matched recall when comparing centered 1-bit RQ with plain 1-bit RQ. The comparison is about that disk-read workload, not a blanket 7× query speedup. Namespaces are the more consequential operational feature for teams consolidating customers onto shared infrastructure, provided their isolation properties survive application-level testing.

Watch the next round of reports for three concrete results: useful answers delivered before the caller gives up, interrupted actions whose effects are reconciled, and local models evaluated at the context lengths people intend to use. The week supplied enough new interfaces and execution paths; the next evidence should show which ones reduce the work left for the person operating them.
