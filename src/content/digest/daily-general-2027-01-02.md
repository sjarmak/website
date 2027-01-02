---
title: Grok 5 matches Gemini 4 Neon as new releases test deployment choices
cadence: daily
track: general
origin: auto
date: 2027-01-02
summary: Grok 5 leads the last day or two of coverage with a 25-point
  Intelligence Index jump, while River-1-Base and Qwen's image and audio
  releases present different hosting choices. Claude fingerprinting allegations
  remain unresolved; ATIF v2.0, Youtu-VL-GUI, and TestMu Embody put agent traces
  and visible-interface testing in focus.
topics:
  - model-releases
  - agent-tooling
  - computer-use
  - evaluation
  - observability
  - privacy
unresolvedFacets:
  - observability
  - privacy
items:
  - title: Grok 5 matches Neon on the Intelligence Index; River releases a 2.66T
      base model
    url: https://simonwillison.net/2026/Dec/31/grok-5-river-1/
    source: Simon Willison's Weblog
    category: tech_articles
  - title: Qwen-Image-3.5 and Qwen-Audio-4 arrive without accompanying open weights
    url: https://latent.space/p/ainews-alibaba-ships-the-3-image-model-and-the-1-tts-model-qwen-image-3-5-and-qwen-audio-4-but-no-lo/
    source: Latent Space
    category: tech_articles
  - title: Claude community alleges replacement fingerprinting; transmission
      evidence remains unsettled
    url: https://www.reddit.com/r/Anthropic/comments/1yxbzbi/they_just_replaced_the_spyware_with_another/
    source: "Hacker News: Front Page"
    category: community
  - title: ATIF v2.0 adds streaming events and linked subagent histories
    url: https://www.infoq.com/news/2026/12/google-harbor-atif-v20/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global
    source: InfoQ
    category: tech_articles
  - title: Youtu-VL-GUI reports screenshot-only desktop results across three
      operating systems
    url: https://arxiv.org/abs/2612.48633
    source: cs.CL updates on arXiv.org
    category: research
  - title: TestMu Embody offers agents hosted mobile-device and desktop access
    url: https://www.infoq.com/news/2026/12/testmu-ai-embody/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global
    source: InfoQ
    category: tech_articles
highlights:
  - Grok 5 scores 60 on the Intelligence Index, up 25 points; access remains
    request-gated beta.
  - River-1-Base has 52.8B active parameters but 5.32 TB of stored weights,
    while Qwen's new releases remain hosted offerings.
  - ATIF v2.0's integrations remain incomplete; GUI-only research and hosted
    device access sharpen agent-testing requirements.
---

Grok 5 scored 60 on the Artificial Analysis Intelligence Index, 25 points above Grok 4.7 and level with Gemini 4 Neon, according to [Simon Willison’s December 31 report](https://simonwillison.net/2026/Dec/31/grok-5-river-1/). That makes the request-gated beta the biggest model story entering January 2. Willison tried it in Grok Build; Latent Space also collected results from Artificial Analysis, SemiAnalysis, and Mercor, while the launch post drew 409 points and 298 comments in the captured Hacker News feed. Those are several evaluation organizations and editorial sources converging on one release, rather than one vendor chart circulating repeatedly.

The useful comparison is narrower than “best model.” [Latent Space’s Grok report](https://latent.space/p/ainews-grok-5/) says high and max effort both scored 60 on the Intelligence Index, with high costing $2.98 per benchmark task against $6.97 for max. Those are benchmark-run costs, not API token prices, and an aggregate tie does not establish equivalence on your workload. SpaceX describes a 1.8 trillion-parameter looped transformer trained on 100 trillion tokens using 220,000 GPUs in 11 days; treat the training account and internal engineering wins as company disclosures. Access remains a beta constraint, so this is a candidate for evaluation when available, not a reason to replace a working route today.

Willison’s same report covers River-1-Base, an open-weight release with 2.66 trillion total parameters, 52.8 billion active parameters, and a one-million-token context window. River says four people built it in roughly 60 days, consuming 1.38 million GB300 GPU-hours. The downloaded weights occupy 5.32 TB, and the license requires downstream models to carry River in their names. Sparse activation reduces computation per token; it does not make those stored weights disappear. This is a base-model artifact for teams with a post-training and serving plan, not an instruction-tuned assistant you can assume will replace a hosted coding model.

Alibaba’s deployment terms deserve as much attention as its scores. [Latent Space’s December 31 Qwen report](https://latent.space/p/ainews-alibaba-ships-the-3-image-model-and-the-1-tts-model-qwen-image-3-5-and-qwen-audio-4-but-no-lo/) describes Qwen-Image-3.5 and Qwen-Audio-4 without an accompanying open-weight release. Image 3.5 combines generation and multi-turn editing, with claimed support for ten reference images and native RGBA transparency. Reported output pricing is $0.012 for 1K and $0.024 for 2K images, with input-image charges separate. The rankings vary by test: the detailed report puts it tied third on Arena Image Edit, fifth on Artificial Analysis Image Editing, and eighth on that organization’s text-to-image test. A single “number three image model” label loses the distinction practitioners actually need.

For speech, that report places Qwen-Audio-4-TTS first in English on both Artificial Analysis Speech Arena leaderboards, while API access is limited to Aliyun. Voice preference rankings do not settle pronunciation on domain vocabulary, streaming behavior, or regional availability. Evaluate those before committing an application to the endpoint, and do not infer that a Qwen-branded release carries the local-hosting options of earlier family members.

The Claude Desktop privacy dispute remains a high-attention story with an evidence gap. A [December 31 community thread alleging replacement fingerprinting](https://www.reddit.com/r/Anthropic/comments/1yxbzbi/they_just_replaced_the_spyware_with_another/) drew 386 points and 97 comments in the captured Hacker News listing. Following the earlier Umber Finch removal, the new allegation concerns Glistening Summit and Sift. Latent Space’s account distinguishes code and local-storage observations from proof that a particular report was transmitted. The captured thread listing itself supplies no packet capture or vendor response. Calling the replacement claim established would outrun that evidence; dismissing the concern because it concerns fraud prevention would also skip the consent and collection questions. Teams need a version-specific account of what runs, what leaves the device, and which account policies apply.

Agent observability has a more concrete artifact to inspect. [InfoQ reports ATIF v2.0](https://www.infoq.com/news/2026/12/google-harbor-atif-v20/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global), Google and Harbor’s format for recording agent trajectories, with append-only event streaming, normalized tool calls, and linked subagent histories. Only three agents convert natively, OpenTelemetry mapping remains unfinished, and Harbor plans to default to v2.0 on April 1, 2027. A common envelope could reduce the work of comparing runs across harnesses, but export compatibility still needs a round-trip check. Preserve the original trace until you know the conversion retains tool results and parent-child relationships.

The [Youtu-VL-GUI paper update](https://arxiv.org/abs/2612.48633), surfaced January 1, makes the computer-use interface part of the evaluation contract. Its authors report GUI-only control through screenshots, mouse, and keyboard across macOS, Ubuntu, and Windows, with 75.0% on MacAgentBench, 89.6% on MacArena, 56.1% on OSWorld2.1, and 67.5% on Windows Agent Arena. These are author-reported results from the available abstract, not independent replications. The interesting constraint is the absence of shell and application-API shortcuts: compare it against agents with the same allowed actions, rather than ranking unlike systems by their headline percentages.

Testing infrastructure is moving toward that same visible surface. [TestMu Embody](https://www.infoq.com/news/2026/12/testmu-ai-embody/?utm_campaign=infoq_content&utm_source=infoq&utm_medium=feed&utm_term=global), announced in the December 31 InfoQ feed, gives agents hosted access to real iOS and Android devices, emulators, simulators, and macOS and Linux desktops. The captured report establishes the advertised surface, not reliability or economics. For a team whose coding agent cannot exercise the mobile flow it changes, that surface is worth checking against device-session isolation, reset behavior, and retained evidence. Watch whether these new model and device routes can produce comparable, replayable traces: that will determine how quickly a promising release becomes a defensible engineering choice.
