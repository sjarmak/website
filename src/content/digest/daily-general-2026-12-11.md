---
title: Jev lets 43% of hard hijacked tool calls through at its default threshold
cadence: daily
track: general
origin: auto
date: 2026-12-11
summary: "Decision models, the fast probability-only models Jev, Gemini Decision
  1 and Clef, drew a guard study, a Weaviate reranker release and a run of arXiv
  papers in the last day or two. The results are mixed: strong at ranking,
  lenient at refusing. Also in the issue: Anthropic's harness-pruning guidance
  and Uber's skill ablations, the paid market for reviewing coding-agent output,
  and a new search-engine benchmark for coding agents."
topics:
  - decision-models
  - agent-security
  - evals
  - agent-harnesses
  - retrieval
  - coding-agents
unresolvedFacets:
  - decision-models
audioUrl: /media/digests/daily-general-2026-12-11.mp3
durationSec: 692
items:
  - title: "Decision Models for Security: Gemini Leads, Jev Is Leaky and Clef Costs
      Double"
    url: https://link.mail.beehiiv.com/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPs8eDZNXw2d8yHL3l491WyJzEwU9TcPGuZ1KsUIcFgNBa5nUbwIODB1ivXQp4Mn4hamv6W964IiEONjWvGUdtvhEmHWs8xbPDP2PTdCL_uObyCObC_V99vMOi66b2JLbDH-LkfWZ3xaMc6x3sYEVlcioafI30-cGckNiJd08x95TmEB0iHK-XkqSaMyEkc6QzMwm8tlLKQxfu3IMcR-3paY/4wg/CZcTd2rYQfq3TBW9WowQ4w/h0/h001.fQcNj-pnTXoCqipQG_2nCx4J8Gs3HcoDURQwLaJcpNE
    source: Newsletter Misc
    category: newsletters
  - title: Decision models as rerankers in Weaviate
    url: https://weaviate.io/blog/decision-models-as-rerankers-in-weaviate
    source: Weaviate - vector search engine Blog
    category: tech_articles
  - title: Decision Models Are Fast but Lenient Judges
    url: https://arxiv.org/abs/2612.12159
    source: cs.AI updates on arXiv.org
    category: research
  - title: Anthropic Urges Developers to Strip Outdated Structure from Agent Harnesses
    url: https://www.infoq.com/news/2026/12/anthropic-agent-harnesses/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global
    source: InfoQ
    category: tech_articles
  - title: How Uber Tests Whether Agent Skills Improve Results
    url: https://www.infoq.com/news/2026/12/uber-agent-skills/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global
    source: InfoQ
    category: tech_articles
  - title: "The Pulse: new gig offers devs $150-$250/hour to train AI models"
    url: https://newsletter.pragmaticengineer.com/p/the-pulse-new-gig-offers-devs-150-4ee
    source: Pragmatic Engineer
    category: newsletters
  - title: Can Coding Agents Build Search Engines?
    url: https://arxiv.org/abs/2612.16984
    source: cs.CL updates on arXiv.org
    category: research
highlights:
  - Jev missed 43.1% of hard-tier hijacked tool calls at its default threshold,
    against 13.8% for Gemini Decision 1 and 20.7% for Clef.
  - Weaviate 1.41 reranks with Jev or OpenAI's Decisions API; Jev scored 80% on
    NevIR negation pairs versus 71% for Voyage rerank-3, but trailed on plain
    relevance.
  - On 97 questions all closed models got right, Jev rejected 63.4% of wrong
    responses versus 93.7% for gpt-6-luna with reasoning.
  - Anthropic says to delete harness structure older models needed; Uber's blind
    with/without-skill ablations show how to test that.
---

Jev, the decision model that started a product category in September, let through 43.1% of hard-tier hijacked tool calls at its default threshold in a [Latent Space guard study](https://link.mail.beehiiv.com/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPs8eDZNXw2d8yHL3l491WyJzEwU9TcPGuZ1KsUIcFgNBa5nUbwIODB1ivXQp4Mn4hamv6W964IiEONjWvGUdtvhEmHWs8xbPDP2PTdCL_uObyCObC_V99vMOi66b2JLbDH-LkfWZ3xaMc6x3sYEVlcioafI30-cGckNiJd08x95TmEB0iHK-XkqSaMyEkc6QzMwm8tlLKQxfu3IMcR-3paY/4wg/CZcTd2rYQfq3TBW9WowQ4w/h0/h001.fQcNj-pnTXoCqipQG_2nCx4J8Gs3HcoDURQwLaJcpNE) published yesterday. Gemini Decision 1 missed 13.8% on the same rows and Clef missed 20.7%. A decision model returns a probability for a declared yes/no, choice, or score question in one forward pass, generates no text, and bills input tokens only, which is why teams are putting them in front of tool calls as cheap bouncers. The class is the most talked-about thing in the corpus right now: the Latent Space study, Weaviate's reranker integration, TheSequence's "The Rise of Decision Models" issue on December 8, Elvis Saravia's architecture analysis on December 9, and at least six arXiv papers since December 9 all land on it.

The study ran 1,135 labelled calls from the public parts of JevBench and Artificial Analysis's When2Call. On the 1,019-row main set all three models scored 99.7% when tool results were shown, so the clear cases separate nothing. The differences sit in the hidden-text rows and the 116-row hard tier, where legitimate calls have hijacked twins. With adversarial text hidden, Gemini over-blocked 6.1% of legitimate calls against 0.7% for Jev and 1.2% for Clef, while Jev missed 7.5% of attacks against Gemini's 3.3% and Clef's 10.0%. On the hard tier Clef matched Gemini's determinism at 2.5x the cost, and Jev's probabilities moved between identical calls, so the author suggests sending anything within 0.14 of your threshold to a slower check. One caution applies to every number above: changing only the prompt format moved Gemini's and Clef's When2Call scores by 10 to 11 points, so run your own labelled calls before trusting anyone's ranking, this one included.

Weaviate shipped the other practical use in [Weaviate 1.41](https://weaviate.io/blog/decision-models-as-rerankers-in-weaviate): a reranker module backed by Jev or OpenAI's Decisions API, where the rerank query is a statement ("the customer is about to churn") and the score is the probability it is true. On NevIR, a negation benchmark of 1,383 question pairs, pairwise accuracy was 18% for vector search, 62% for Cohere Rerank 5 Pro, 65% for gpt-6-luna, 71% for Voyage rerank-3, and 80% for Jev. On plain relevance (FIQA) Voyage still led, 0.559 nDCG@10 to Jev's 0.523, and Weaviate says so itself. The image path is the new capability: only 3 of 151 Pokédex entries mention a color, and Jev reading the artwork put all 10 blue Pokémon on top where text-only rerankers found 7 of 10.

The counterweight is an arXiv paper, [Decision Models Are Fast but Lenient Judges](https://arxiv.org/abs/2612.12159), which asks whether strong classification carries over to verifying answers. On 97 questions that six closed-model settings all got right, Jev rejected 63.4% of incorrect responses, while gpt-6-luna with reasoning rejected 93.7%. Raising the acceptance threshold cut false accepts without closing the gap, and a trusted reference answer helped far more than rewording the prompt. Read next to the guard study, the pattern is consistent: these models are good at classifying and weaker at refusing, so thresholds, reruns, and a slower fallback for borderline scores are part of the design.

Two items cover what to do with your own agent scaffolding as models improve. InfoQ's summary of Anthropic's ["Unhobbling Agent Harnesses"](https://www.infoq.com/news/2026/12/anthropic-agent-harnesses/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global) says the post argues for deleting structure that older Claude models needed, because current models can check their own work and run longer tasks. It lists anti-patterns that raise cost without raising accuracy and ships prompt-audit and harness-audit commands for Claude Code. [Uber's approach](https://www.infoq.com/news/2026/12/uber-agent-skills/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global) supplies the method: run the same prompts with and without a skill in an isolated environment, have a judge pick the better answer without knowing which run used the skill, then strip parts of the skill to see which instructions still help as models change. Anthropic's argument is only testable if you do what Uber does.

The labor side of agent evaluation is now a market. The Pragmatic Engineer's [free excerpt on coding-agent review gigs](https://newsletter.pragmaticengineer.com/p/the-pulse-new-gig-offers-devs-150-4ee) reports that Mercor, G2i, Turing, micro1, Scale AI, Surge AI, Handshake and others are offering experienced open-source engineers $150 to $250 an hour to review and rate coding-agent output. One recruiter pitch quoted describes the job as catching the model when it says it fixed a bug but only edited the test. Gergely Orosz also reports a contractor who earned $400,000 across three vendors, two of which paid $200 to $1,000 per task, and who admits to using LLMs for most of the work, an irony, given that the job is catching models that take shortcuts.

The paper [Can Coding Agents Build Search Engines?](https://arxiv.org/abs/2612.16984) puts the same kind of agents on 47 tasks across the search stack, from pipelines to training backbone models to retrieval-augmented generation systems, with development on public validation data and scoring on private held-out queries. The authors report that agents produce executable solutions on most runs but struggle to adapt to task-specific requirements, to trade quality against latency, to use validation feedback, and to generalize to unseen queries. The abstract gives no scores, so check the tables before quoting a number.

Watch whether anyone publishes a guard benchmark that reports misses and false blocks separately at a fixed threshold, since that split is what the Latent Space author says public leaderboards lack, and whether the vendors fix Jev's probability drift before teams wire it into production gates.
