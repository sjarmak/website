---
title: Cloudflare moves its post-quantum date to 2027 as Qwen4 lands and
  Anthropic shows its loss curve
cadence: daily
track: general
origin: auto
date: 2026-12-05
summary: Cloudflare pulled its post-quantum deadline from 2029 to 2027 after the
  NSA advisory and Anthropic's lattice papers, while arguing nothing is actually
  broken. Qwen4-35B-A3B arrived as an Apache 2.0 agentic-coding MoE, Anthropic
  published its pretraining-loss curve, and GitHub made Copilot server-to-server
  auth generally available.
topics:
  - post-quantum-cryptography
  - model-releases
  - open-weights
  - pretraining
  - agent-tooling
  - ai-mathematics
  - funding
unresolvedFacets:
  - post-quantum-cryptography
  - pretraining
  - ai-mathematics
  - funding
audioUrl: /media/digests/daily-general-2026-12-05.mp3
durationSec: 641
items:
  - title: Post-quantum cryptography is still safe
    url: https://blog.cloudflare.com/pq-is-still-safe/
    source: The Cloudflare Blog
    category: tech_articles
  - title: NSA advises immediate transition to post-quantum cryptography
    url: https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/
    source: NSA
    category: tech_articles
  - title: Qwen4-35B-A3B
    url: https://huggingface.co/Qwen/Qwen4-35B-A3B
    source: Hugging Face
    category: tech_articles
  - title: "[AINews] Anthropic joins OpenAI and MAI to shows its Pretraining Curve."
    url: https://link.mail.beehiiv.com/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPtOnCr0U3hlVEzELSqUWNMbURmwsahxq41L_dHnd3-SQr2WINzWrb_TrkyO894L9Y2f7GNKLSofy13RMvSIEn4SCZY_7GqOBpECrVorP2Fc2fCByTQ_Tu9J4N0akFCo6xF06oWhVPu2h6lNHwt53SuPYvEuARbH2ox6vKoalmRpYTpXne8E2muLmBzJyjOTkIcYnRzj_B1e5lCHAGH2hJA2rWJ8CyjxwUeLeqm6aoEo3HyIdGF5-88NPR-EIrY8bh_VmL6Nnjoos49nffSdCp53Qu1Ta4PF7LDeG4L4Np46E8NnCdpSUNE2H8avK1ZY_Bpe-zysjYa8fAMoB35iSfD-9mc4MCHufOanN-3i4WouDgTaiyzXlDS8XpJrmmiFOw10H7yvRDfshJIxooJ4jrNVYnQomli8UhI-v4SBFxXdBIdZBHA4x08wtYA1MK_0C-O1mTXuVE-vtpTZkWS2bDbYVHsmw8FHA7iNxV5QkZYogAPffp2pmGi90TLbjZWCdJqWkufZUzRf0FmeBiPPUBPdt5wBjUCyTab4bHFoCq0l8EQM8NABBAX6YSYhdfGskUU-fs63HXVG6HLBhrl4IE79RpGckfAKCXU8gNjea9Z78DCV6JZTlIIclrbKyBwwDpmWyde9LATpRkpqn0DvPbJRqsc2RqpgShYAJCmEmeKGRE64gHZoEgoOw_-_PDtVHDCRxS85MdiWXtagCevn4IuLj8-aEs12nowuJWBN5cIa8KJGKZ79_p0Ny3w67uCqA4Q/4wb/8hrJVpzLRF6mkQVd4k42Ow/h0/h001.Z_LwlGUu-IFWwAaPBW4ARuTZi8F4tRawe5Gw8hA2hA8
    source: Latent Space
    category: newsletters
  - title: AI mathematics does not rely on brute force
    url: https://seangoedecke.com/ai-mathematics-does-not-rely-on-brute-force/
    source: Sean Goedecke
    category: tech_articles
  - title: GitHub Copilot server-to-server authentication is now generally available
    url: https://blog.github.com/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/
    source: Changelogs – The GitHub Blog
    category: tech_articles
  - title: "Google sent me to collections: GCP's 20-min AI alert fired 10h late
      ($76K bill)"
    url: https://www.reddit.com/r/googlecloud/comments/1yazk1p/google_sent_me_to_collections_20min_vertex_ai/
    source: Reddit r/googlecloud
    category: community
  - title: 'OpenAI Is Struggling to Raise Capital: "Air has come out of the bubble"'
    url: https://futurism.com/artificial-intelligence/openai-financial-trouble
    source: Futurism
    category: tech_articles
highlights:
  - Cloudflare moved its full post-quantum date from 2029 to 2027, while arguing
    Anthropic's lattice papers describe a galactic algorithm that does not
    threaten ML-KEM or ML-DSA.
  - Qwen4-35B-A3B (Apache 2.0, 35B total, 3B active) scores 25 on the Artificial
    Analysis Intelligence Index at about $0.55 per task, with a 16-point
    Terminal-Bench 4.1 gain.
  - Anthropic published its pretraining-loss curve and cautioned that Sonnet 3.5
    to 3.7 rose from 130 to 140 on the Epoch Capabilities Index with
    near-identical loss.
  - GitHub made Copilot server-to-server authentication generally available,
    billing org-installed agents to the organization.
---

Cloudflare now says it will be fully post-quantum by 2027, two years ahead of the 2029 date it had published, after a few days in which the NSA, Anthropic's math group and a wave of rumor all landed on the same cryptography stack. The [Cloudflare post](https://blog.cloudflare.com/pq-is-still-safe/) carries a December 3 note moving the timeline up, on top of its original argument that nothing has actually broken. On November 30 Anthropic published four papers on lattice problems with Lean formalizations, describing quantum algorithms against Module-LWE and Module-SIS, the problems under ML-KEM and ML-DSA. Cloudflare's reading is that the hardware needed (billions of logical qubits, against thousands of physical ones today) does not exist, and that the runtime for deployed parameters is a galactic algorithm: the paper's estimate for attacking ML-DSA is 2^x with x above a thousand, against a 2^128 target for the smaller parameter set. The [NSA's advisory urging an immediate transition](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) drew 778 points and 507 comments on Hacker News, Latent Space's AINews ran it under "Highest Alert", and the AI Daily Brief reported on December 4 that the Financial Times found RSA-2048 had held up while companies moved faster anyway. An a16z Frontier episode with Anne Neuberger, Justin Thaler and Ian Miers makes the same point from the policy side: the results do not show AI breaking cryptography, but they change how fast preparation has to happen. If you ship anything with long-lived signatures or recorded traffic, the practical takeaway is that the migration schedule is now the variable, not the math, and 73% of human traffic to Cloudflare is already post-quantum encrypted.

The loudest model release of the day is [Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B), which drew 288 points on Hacker News and most of the day's open-weights chatter on Latent Space's recap and r/LocalLLaMA. It is Apache 2.0, a 35B-total, 3B-active multimodal MoE with a 1M-token native context, running Gated DeltaNet in 30 of 40 layers and Qwen Sparse Attention in the other 10. Artificial Analysis counts 57B parameters once the 20B n-gram embedding and the 2B MTP module are included, scores it 25 on its Intelligence Index (5 points above Qwen3.8-27B, Inkling 2 Mini and Nanbeige4.3-33B), and puts it at about $0.55 per task, roughly 6x cheaper than Qwen3.8-27B. Artificial Analysis reports a 16-point gain on Terminal-Bench 4.1 and a 4-point drop on HLE-Diamond, so the profile reads as agentic coding strength rather than across-the-board lift. Local numbers matter here: on a DGX Spark with llama.cpp at Q4_K_M it generated about 55 tok/s against 11.5 for Qwen3.8-27B, with peak RAM of 32.5 GB versus 20.2 GB, and one r/LocalLLaMA user reported 36 to 42 tok/s decode on an 8GB RTX 4070 laptop by keeping the Engram table on NVMe. The "Opus 4.8-level" claim circulating on X is an unverified opinion.

Anthropic also joined OpenAI and MAI in publishing a pretraining-loss curve. Per [Latent Space's December 4 AINews](https://link.mail.beehiiv.com/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPtOnCr0U3hlVEzELSqUWNMbURmwsahxq41L_dHnd3-SQr2WINzWrb_TrkyO894L9Y2f7GNKLSofy13RMvSIEn4SCZY_7GqOBpECrVorP2Fc2fCByTQ_Tu9J4N0akFCo6xF06oWhVPu2h6lNHwt53SuPYvEuARbH2ox6vKoalmRpYTpXne8E2muLmBzJyjOTkIcYnRzj_B1e5lCHAGH2hJA2rWJ8CyjxwUeLeqm6aoEo3HyIdGF5-88NPR-EIrY8bh_VmL6Nnjoos49nffSdCp53Qu1Ta4PF7LDeG4L4Np46E8NnCdpSUNE2H8avK1ZY_Bpe-zysjYa8fAMoB35iSfD-9mc4MCHufOanN-3i4WouDgTaiyzXlDS8XpJrmmiFOw10H7yvRDfshJIxooJ4jrNVYnQomli8UhI-v4SBFxXdBIdZBHA4x08wtYA1MK_0C-O1mTXuVE-vtpTZkWS2bDbYVHsmw8FHA7iNxV5QkZYogAPffp2pmGi90TLbjZWCdJqWkufZUzRf0FmeBiPPUBPdt5wBjUCyTab4bHFoCq0l8EQM8NABBAX6YSYhdfGskUU-fs63HXVG6HLBhrl4IE79RpGckfAKCXU8gNjea9Z78DCV6JZTlIIclrbKyBwwDpmWyde9LATpRkpqn0DvPbJRqsc2RqpgShYAJCmEmeKGRE64gHZoEgoOw_-_PDtVHDCRxS85MdiWXtagCevn4IuLj8-aEs12nowuJWBN5cIa8KJGKZ79_p0Ny3w67uCqA4Q/4wb/8hrJVpzLRF6mkQVd4k42Ow/h0/h001.Z_LwlGUu-IFWwAaPBW4ARuTZi8F4tRawe5Gw8hA2hA8), Jared Kaplan's chart runs from Claude 1 through three unreleased internal models, measured on Anthropic's own codebase, so it cannot share an axis with the OpenAI or MAI curves, which used OpenAI's test set with permission. The more useful detail is the caveat attached to it: Sonnet 3.5, 3.6 and 3.7 had nearly identical pretraining loss but moved from 130 to 133 to 140 on the Epoch Capabilities Index, because post-training improved while the base model stayed put. Anthropic also points out that a FLOP-count threshold would have missed most 2026 Claude models under the SB 53 bar. Loss is a pacing metric for the base model, and the capability gains you actually feel are increasingly made after it.

The funding news pulled in two directions. An earlier AINews issue from Latent Space is headlined [Cognition at $78B and Baseten at $30B](https://link.mail.beehiiv.com/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPtOnCr0U3hlVEzELSqUWNMZqTxL1DG9Li9A66IsU9RD-FeETnOjybBobLZ2Yoa9TS94UhhValXAB6Qq3u344XYpfln2A8WWbj4WyPyorSE-DvJg3AOmak1L97GmzeMkTny6wdxAoOqZcQxvo17da0Gvl4hdWKo_krUdnmHVBmn3NgKeoD1vhIVODx8TPH2ri39d_8qdEWQQMUVc0Hh0D_9C7NVE7SUDF0Jv1yy3HWyDXFnwGmli3vTa1dQHOPY1xTS_hG9XDo6ZycZs89OVmcKNGVKZ2dA_6siLNMpWiMcs64W24UorWTB3GJINz_nsAPIZ7q-9KVu66zBNK9ze_ZRr-kADFqrrCUOSks0Zix9Un0T-nfbDQqV_HrGKb4vJBt0l6pzzwxd83vBul5-H30DAcUZqE2EOb0Vc723aVAVAYEFXV4lqy5X2-7-tQITyVGpHT1TOhp1pkfxP0YAjwICJoFeD9vVjEOO5CstFYeUmTMpmTKZhEt3YdNzaHu8Dy0Qsh3brBz3vPTEPOD7w5Y_EPPpKFF_tHtk_Iy-zlZVLwGXqrjvT1RARUymYpUenKykHTj6JW8Tfdp9jpvLIrCp0sprLL8ang_8Vz9hVzEYJL9ZK-m8y48oXHNEmNWAt8Nkd3vtWVUDL95EFEx-l2zPE/4wa/mHqtU9mlQyKgc6BnHuu8VA/h0/h001.Y2RyVyp1Mlqnij2nQKMy6FRe7-zKv57gmevNUMGp35Q), while a Futurism piece on [OpenAI struggling to raise capital](https://futurism.com/artificial-intelligence/openai-financial-trouble), quoting "air has come out of the bubble", collected 294 points and 247 comments on Hacker News. I have only the headline and thread counts for both, so treat them as a measure of how the field is arguing rather than as reporting: coding-agent and inference companies are being priced aggressively while the biggest lab's financing is being questioned in public.

[Sean Goedecke's essay on AI mathematics](https://seangoedecke.com/ai-mathematics-does-not-rely-on-brute-force/) takes on the explanation that the flood of AI proofs is millions of guesses filtered through Lean. His evidence is about ordering. OpenAI's October release says the ETH disproof was found in natural language on October 16 and formalized on October 17; Kevin Buzzard reports OpenAI told him its May Unit Distance disproof was not formalized by OpenAI at all, with a separate group doing it a week later; and the subagent transcript Anthropic released for its Riemann Hypothesis lower-bound work contains no Lean code, only natural-language reasoning. He grants that AlphaProof and Harmonic's Aristotle do search formally, and that no model has yet produced a wholly new mathematical idea. The practical point is that Lean works as a late-stage checker, which is why a verified result is very unlikely to be wrong while the discovery process stays opaque.

On the tooling side, GitHub made [Copilot server-to-server authentication generally available](https://blog.github.com/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/) on December 3, six weeks after the October preview. Services and agents built on the Copilot SDK can use short-lived GitHub App installation tokens instead of a signed-in user's credentials; usage is billed to the installing organization, model policies and budgets still apply, app-attributed usage shows up in the AI usage CSV, and suspending or uninstalling the app cuts access. It is the unglamorous plumbing that lets a background agent run under an org identity, and it arrives in the same window as an AWS preview of controls for keeping agents in bounds and Devin's AWS Transform integration.

The cost side of unattended agents got its own cautionary thread: an r/googlecloud post titled [Google sent me to collections: GCP's 20-min AI alert fired 10h late ($76K bill)](https://www.reddit.com/r/googlecloud/comments/1yazk1p/google_sent_me_to_collections_20min_vertex_ai/) reached 317 points on Hacker News. The headline alone makes the operational point, that a budget alert is a notification and not a limit, and any agent with a cloud credential needs a hard cap enforced somewhere that does not depend on an alert arriving on time.

Watch whether other large operators follow Cloudflare to a 2027 post-quantum date, and whether anyone besides Anthropic's authors reproduces the lattice quantum algorithms at a scale that changes the 2^x estimates.
