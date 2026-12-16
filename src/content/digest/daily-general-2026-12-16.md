---
title: OpenAI’s Skydive Takes Voice Instructions While Operating a Mac
cadence: daily
track: general
origin: auto
date: 2026-12-16
summary: OpenAI’s Skydive takes live instructions while it operates a Mac, and
  DeepMind releases Gemini Decision 2. GitHub Copilot adds an Azure Repos
  preview and retires five models across most surfaces, while EffiAPI measures
  the runtime and memory costs that passing tests miss.
topics:
  - computer-use
  - model-releases
  - agent-tooling
  - benchmarks
  - vector-search
unresolvedFacets:
  - vector-search
audioUrl: /media/digests/daily-general-2026-12-16.mp3
durationSec: 650
items:
  - title: Meet Skydive
    url: https://openai.com/index/meet-skydive
    source: OpenAI News
    category: tech_articles
  - title: "Gemini Decision 2: A frontier decision model"
    url: https://deepmind.google/blog/gemini-decision-2-a-frontier-decision-model/
    source: Google DeepMind Blog
    category: tech_articles
  - title: OpenAI math preprint claims a proof of Beal's conjecture
    url: https://github.com/openai/math/blob/main/preprints/Beals-conjecture-and-primes-of-order-three-December-14-2026/paper.pdf
    source: "Hacker News: Front Page"
    category: tech_articles
  - title: Azure DevOps Integration Arrives in the GitHub Copilot App
    url: https://www.infoq.com/news/2026/12/azure-devops-copilot/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global
    source: InfoQ
    category: tech_articles
  - title: GitHub Copilot models deprecated on December 14, 2026
    url: https://blog.github.com/changelog/2026-12-15-github-copilot-models-deprecated-on-december-14-2026/
    source: Changelogs – The GitHub Blog
    category: tech_articles
  - title: "Beyond Correctness: Benchmarking and Improving API-Level Efficiency in
      LLM-Generated Code"
    url: https://arxiv.org/abs/2612.19722
    source: cs.AI updates on arXiv.org
    category: research
  - title: Qdrant reports an HNSW build time of 16.2 seconds with PiPNN
    url: https://x.com/qdrant_engine/status/2132519675255013546
    source: Qdrant(@qdrant_engine)
    category: community
highlights:
  - Skydive accepts typed or spoken instructions while ChatGPT operates a Mac.
  - GitHub Copilot enters public preview for Azure Repos and confirms five model
    deprecations across most Copilot experiences.
  - On EffiAPI, 25.8% of functionally correct solutions ran significantly slower
    than their human-written references.
---

ChatGPT can take typed or spoken instructions while it operates a Mac. OpenAI calls the new tool [Skydive](https://openai.com/index/meet-skydive), and its launch drew nearly 570 comments in one Hacker News thread, alongside coverage from Latent Space, TechCrunch, and The AI Daily Brief. The useful test is what happens after the first instruction. If you say “use the other file” while the agent is working, does it change course before it writes anything? A product built around live guidance should disclose what it has already done, what it plans to do next, and which actions still need your approval.

Google DeepMind announced [Gemini Decision 2](https://deepmind.google/blog/gemini-decision-2-a-frontier-decision-model/), a new release in the model category we covered on December 11. The Hacker News discussion linked to the Artificial Analysis Decision Index, which gives teams a place to start comparing options. A reranking or gating service still needs a local threshold: measure how many good candidates you discard at the false-accept rate your application can tolerate, then time the full path from retrieval through the decision. An aggregate score can't tell you where that threshold belongs.

A [preprint in OpenAI's math repository](https://github.com/openai/math/blob/main/preprints/Beals-conjecture-and-primes-of-order-three-December-14-2026/paper.pdf) claims a proof of Beal's conjecture, which says that when two positive integer powers sum to a third and all three exponents exceed two, the three bases must share a prime factor. Two Hacker News threads point to the same PDF, and Latent Space picked up the claim. The next evidence to look for is independent scrutiny by number theorists. The available reporting doesn't establish how the proof work was divided between people and models.

Microsoft's [Azure DevOps integration for the GitHub Copilot app](https://www.infoq.com/news/2026/12/azure-devops-copilot/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global) is in public preview. InfoQ reports that sessions can create branches, edit and commit code, and open pull requests in Azure Repos. For teams that kept their repositories in Azure DevOps, the preview makes it possible to test the agent against their existing delivery path. Start with a repo that has realistic branch policies and check where the agent's identity appears, whose permissions it uses, and whether required checks still block a merge.

Existing Copilot users have a separate migration to make. [GitHub's December 15 changelog](https://blog.github.com/changelog/2026-12-15-github-copilot-models-deprecated-on-december-14-2026/) confirms that five models were deprecated across most Copilot experiences on December 14, including Claude Fable 5 and Gemini 4 Argon. Claude Haiku 4.5 remains available to individual annual subscribers; Kimi K3 has a separate December 18 cutoff. Business and Enterprise admins should check their model policies before updating pinned workflows. A suggested replacement helps only if the organization permits it and the workflow still behaves as expected.

The authors of [EffiAPI](https://arxiv.org/abs/2612.19722) built 2,436 runnable tasks around API choices and tested 17 models. Among functionally correct solutions, 25.8% ran significantly slower than their human-written references and 29.2% used significantly more peak traced Python memory. The benchmark holds the surrounding code fixed, so a failure can come down to one API call rather than the overall algorithm. If agent edits touch a hot path, keep a workload that can distinguish two correct implementations. A test that fits comfortably in memory won't catch the cost of copying a large input.

Qdrant reported that its experimental [PiPNN index builder](https://x.com/qdrant_engine/status/2132519675255013546) cut an HNSW build from 84.0 to 16.2 seconds on Cohere Wiki 1M. The path is in Qdrant 1.20.1; it swaps graph searches during construction for partitioning and matrix multiplication. Those are vendor build-time numbers, so compare recall and query latency at the same search settings before you trade one build path for another. The result to watch is whether faster rebuilds let teams refresh what their agents can retrieve more often without degrading what users actually get back.
