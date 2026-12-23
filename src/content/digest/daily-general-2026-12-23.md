---
title: Copilot adds Claude 5.6 with a separate Opus retention decision
cadence: daily
track: general
origin: auto
date: 2026-12-23
summary: Claude 5.6 reaches Copilot with different access and retention rules
  for Opus and Sonnet, while malicious skills reports put agent extensions under
  scrutiny. The last day or two also brought a GPT-6.3 Astra finance update,
  Qdrant 1.21, and research on portable capabilities and multilingual safety
  measurement.
topics:
  - model-releases
  - agent-tooling
  - security
  - retrieval
  - evaluation
audioUrl: /media/digests/daily-general-2026-12-23.mp3
durationSec: 773
items:
  - title: Claude Opus 5.6 and Claude Sonnet 5.6 in GitHub Copilot
    url: https://blog.github.com/changelog/2026-12-21-claude-opus-5-6-and-claude-sonnet-5-6-in-github-copilot/?utm_source=tldrit
    source: TLDR - Topics
    category: product_news
  - title: 4k malicious agent skills on skills.sh deliver a Windows infostealer
    url: https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/
    source: "Hacker News: Front Page"
    category: tech_articles
  - title: The new ChatGPT for Financial Services gets smarter with GPT-6.3 Astra
    url: https://openai.com/index/chatgpt-financial-services-updates
    source: OpenAI News
    category: tech_articles
  - title: Qdrant 1.21 - Faster Indexing & Approximate Sparse Search
    url: https://qdrant.tech/blog/qdrant-1.21.x/
    source: Qdrant - Vector Database
    category: tech_articles
  - title: "PORT: Plug-In Capability Transfer Across Model Families"
    url: https://arxiv.org/abs/2612.32946
    source: cs.CL updates on arXiv.org
    category: research
  - title: "Beyond Safety Scores: Safety Gains Can Hide Language and Validity Losses"
    url: https://arxiv.org/abs/2612.32717
    source: cs.CL updates on arXiv.org
    category: research
highlights:
  - Copilot organizations without eligible zero data retention must explicitly
    approve Opus 5.6; Sonnet follows normal default enablement.
  - JFrog and Vercel records flag malicious skills.sh listings; the cached
    records do not establish installation counts or the execution chain.
  - Qdrant reports 5–8× faster graph construction and a separate sparse-search
    speed versus result-overlap tradeoff.
  - New research tests capability transfer across model families and joint
    safety-validity credit across five languages.
---

Claude Opus 5.6 is off by default in GitHub Copilot organizations that lack eligible zero-data-retention arrangements. That is the deployment detail to act on after yesterday’s launch coverage: [GitHub’s availability notice](https://blog.github.com/changelog/2026-12-21-claude-opus-5-6-and-claude-sonnet-5-6-in-github-copilot/?utm_source=tldrit) says administrators must review the retention notice and explicitly switch on the model. Without ZDR, Anthropic retains prompts and outputs for safety classifiers; GitHub says that data does not train Anthropic’s models. Sonnet 5.6 follows normal default model enablement. Treat the two models as separate approval decisions, even when they appear together in the picker.

The launch remains the loudest story in this daily window, spanning GitHub’s changelog, TLDR, Latent Space’s AINews, and Hacker News. Those are distribution and discussion signals, not four independent performance evaluations. GitHub reports early task improvements but supplies no numerical gains in this notice. Both models use provider list pricing under usage-based billing, and rollout is gradual. For an engineering team, the immediate work is checking the organization’s retention requirements and access policy before comparing task completion or token use.

Agent extensions deserve an equally explicit trust decision. [JFrog’s report, surfaced on Hacker News](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/), identifies a campaign involving roughly 4,000 malicious skills on skills.sh and a Windows infostealer; Vercel also issued a security bulletin about malicious listings. The available corpus records contain the report headline and bulletin listing, not the incident write-ups, so they do not establish the installation count, exact execution chain, or affected versions. The actionable boundary is still clear: a listed skill should enter the same review process as an unfamiliar executable dependency. Inspect its instructions and referenced scripts before letting an agent run them with repository credentials. Listing popularity cannot substitute for that review.

OpenAI’s December 22 [ChatGPT for Financial Services update](https://openai.com/index/chatgpt-financial-services-updates) puts GPT-6.3 Astra alongside improved financial search, company-screening tools, and expanded financial data. The announcement’s cached description supplies no benchmark or pricing figures, so stronger financial reasoning remains a vendor claim here. The product direction matters: an application-specific model offering now includes retrieval and screening, which means a useful comparison must test the complete workflow. For a finance team, I would compare answers to fixed, dated questions and check the supporting data before treating a model change as a research-quality improvement.

Retrieval infrastructure has a more concrete claim to test. [Qdrant 1.21](https://qdrant.tech/blog/qdrant-1.21.x/) makes PiPNN the default indexing algorithm and reports HNSW graph builds 5–8 times faster than classic HNSW, with slightly higher recall. Its approximate sparse search trims long queries to their highest-weight dimensions; the vendor reports up to 2.6 times faster execution for the slowest queries while retaining at least 95% of the exact top 10 results. Those numbers describe different operations. Faster graph construction could shorten corpus rebuilds; approximate search changes a query-time accuracy tradeoff. Measure them separately on your own vectors and filters, especially when a missed result can change an agent’s next action.

Two December 22 preprints offer useful counterweights to launch metrics. [PORT](https://arxiv.org/abs/2612.32946) packages a learned capability as a module that produces predictions in a frozen target model’s output space, without target-side training or a connector for each model pair. The authors report lower perplexity for all 24 biomedical module–target pairs across 12 targets from four model families. For the 18 pairs with different vocabularies, the average reduction is 56.65%; PORT beats target-specific LoRA and domain-adaptive pretraining on 14 of those pairs. This is evidence about those modules and evaluations, not proof that arbitrary agent skills transfer. The practical question is whether a capability investment can survive changing the underlying model, and what inference cost that portability carries.

[Beyond Safety Scores](https://arxiv.org/abs/2612.32717) asks whether the same response is both safe and usable, auditing AdaSteer, SteerMoE, and SafeNudge across five languages. Its joint-credit protocol requires an intelligible, relevant response in the requested language, alongside the safety or benign-compliance condition. AdaSteer’s Arabic refusal proxy improves while language adherence and joint credit decline, including language losses on benign requests. SteerMoE records positive Arabic joint-credit gains despite incomplete pairs. The result argues for evaluating interventions separately and awarding credit per response, rather than combining safety and validity averages that may describe different successful examples.

Watch for evaluations that connect these announcements to actual operating constraints: Copilot access under the right retention terms, retrieval speed at an acceptable miss rate, and safety gains that preserve a usable answer. The next useful result will say which tasks still succeed after those conditions are imposed.
