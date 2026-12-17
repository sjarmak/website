---
title: Gemini Titanium reports 140 Chromium bugs, and Semgrep's best scanner
  still misses over half
cadence: daily
track: general
origin: auto
date: 2026-12-17
summary: Google's Gemini Titanium, a Wiz-built security model with restricted
  access, reports 140 new Chromium vulnerabilities and a 63.5% exploitability
  rate, while Semgrep's independent study found its best configuration missed
  more than half of real bugs. Cline's team is joining Replit and winding down
  hosted accounts by January 15, and a cluster of papers and posts shows that
  agents' self-written tests and even benchmark graders are weaker evidence than
  they look.
topics:
  - model-releases
  - security
  - agent-tooling
  - evals
  - coding-agents
audioUrl: /media/digests/daily-general-2026-12-17.mp3
durationSec: 658
items:
  - title: Advancing frontier cyber defense with Gemini Titanium
    url: https://deepmind.google/blog/advancing-frontier-cyber-defense-with-gemini-titanium/
    source: Google DeepMind Blog
    category: tech_articles
  - title: "Beyond the Leaderboard: The Best AI Models for Security Engineering"
    url: https://semgrep.dev/blog/2026/best-ai-models-for-security-engineering
    source: Semgrep Blog
    category: tech_articles
  - title: "[AINews] Gemini Titanium: frontier blue/red team cybersecurity (includes
      Cline joining Replit)"
    url: https://elinked3.mail.latent.space/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPtOnCr0U3hlVEzELSqUWNMYAG3WNicdimvhEF6_um4I3CxqoMfyzBfDKMt8nRwRrjqjbwZrEorTEopUbk9qynr1guHWpk2Wd8r1o2WzOqWWj2i13WmElitE5VjpSAhzBY7ujNqk7FQ5bGjOfDKdG5vf2jIIMM5jvCHBK9FnsEqtdqd3XM9GPL89-dvc00DbX6d4-ZEkmXVp7wJggEx0SpzSaM0ucRyUw80ZNMfW9QMmUEZMhq8bwA2gKZSZN33DIlJR-uN47VK-JicyEs3Jgu5MC3FaZRiDaW1u7k9zj51_pk5GKrHIu3fpiyyUcD_CzehumVsj63C-RDD653u2JGu5z5tTgyjrB8Wrf3fE1ZQYCvcUoF59eXw4lhSyl_OC8NSo-AahUROElCNdqqHv0o06R52vkTTQ4_l0l03rQvmEbzKX3Fj2qQqhSILqIjvI6DQbcUdnBdQJp1JGUfWwqMSeRyDvXSAhDePNVT21F4pGgst46bB3gjBt4SHU4Cj4tvsqh0hkouRvoDG-T3CgRwpD-PE2uBwCfLoWBzIVJXn6HzlU6yBHkZDtU8pwdgXW-3MJhfLacf2RALXaPkR6Rih0Wcsi1HYTGT4qSwQ_Q0MlQHSwgu-Cu0jI__yXRGKmf5hLW3IURyXg0vdsQE_MVs68/4wn/w_LAsfBrT7KzYI0huPxI1w/h0/h001.IXVyQKqH0-He14WM7e_G_6buG3XLORxKXXwBwlDqcQ0
    source: Latent Space AINews
    category: newsletters
  - title: "GPT-6.3 Astra vs. Claude Opus 5.5 for code review: 2x the bugs, 5.9x the
      cost"
    url: https://kodus.io/en/gpt-astra-vs-claude/
    source: Kodus
    category: tech_articles
  - title: What happens when coding agents grade their own homework?
    url: https://coderabbit.ai/blog/coding-agents-grade-their-own-homework
    source: CodeRabbit Blog
    category: tech_articles
  - title: Evaluating sandbox agents with Harbor on Gemini platform
    url: https://developers.googleblog.com/evaluating-sandbox-agents-with-harbor-on-gemini-platform/
    source: Google Developers Blog
    category: tech_articles
  - title: "Red-Teaming the Grader: Mutation-Validated Constraint Checking for
      Tool-Agent Benchmarks"
    url: https://arxiv.org/abs/2612.25276
    source: cs.SE updates on arXiv.org
    category: research
  - title: "When Skill Libraries Help Coding Agents: Lessons for Practice"
    url: https://arxiv.org/abs/2612.26833
    source: cs.SE updates on arXiv.org
    category: research
highlights:
  - "Gemini Titanium: 140 new Chromium vulnerabilities, 33 of 52 JS-engine bugs
    shown exploitable (63.5% vs 7.7% for Gemini 4 Neon), access limited to
    approved partners, API at $6/$30 per million tokens"
  - "Semgrep's study of 11 model-and-harness configurations: best recall 47.4%,
    cost per successful scan varied more than 170x"
  - Cline's team joins Replit; hosted sign-ups closed Dec 16, paid credits
    usable until Jan 15, 2027
  - "Spec2Repo: agents' own tests passed 79.2% of the time while delivering
    about 60% of requested capabilities"
  - A grader audit found swapping only the scorer file flipped 482 failures to
    passes and 412 passes to failures
---

Google says Gemini Titanium showed that 33 of 52 known bugs in Chrome's JavaScript engine can be turned into code execution, a 63.5% rate against 7.7% for Gemini 4 Neon on the same ExploitBench PLUS test. [Google DeepMind's post](https://deepmind.google/blog/advancing-frontier-cyber-defense-with-gemini-titanium/) introduced the model on December 16, and Latent Space's AINews recap carries the rest of the evaluation report: the Chrome team used Titanium with CodeMender to find 140 previously unknown Chromium vulnerabilities, it found 65.9% of vulnerabilities across 15 web apps in WebExploitBench v1.2 (Neon managed 51.3%), and it scored 77.1% pass@1 on CWE-Bench v2, where a patch has to fix the flaw and keep the project's existing tests passing. The other figures are 99.2% on SRE-Bench for reverse engineering, 85.2% accuracy on real customer alerts, 79.9% on root-causing simulated incidents, and a 65.3% success rate at getting other AI systems to follow instructions hidden in untrusted content.

Titanium was built with Wiz and is deliberately not presented as part of the Gemini 4 family. Access goes to approved critical infrastructure operators, allied governments, and security testing organizations through a new tier called Fairwind Beacon, with API pricing at $6 per million input tokens and $30 per million output tokens. Google also says five researchers and research groups reported over 100 zero-days in 48 hours, and coordinated disclosure is still underway, so expect advisories to arrive over the coming weeks. Every number here is Google's, measured on benchmarks Google chose, and none has outside replication yet.

The nearest independent check landed the same day. [Semgrep's Colosseum Model Study](https://semgrep.dev/blog/2026/best-ai-models-for-security-engineering) ran 11 model-and-harness configurations against real vulnerabilities in existing repositories, and the top performer's recall was 47.4%, so even the best one missed more than half. Cost per successful scan varied by more than 170x across configurations. The task differs from Google's, so the two sets of numbers do not line up, but a team choosing a scanner is picking a harness as well as a model, and the cost spread says the harness choice can matter as much as the leaderboard position.

In tooling news, Cline's team is [joining Replit](https://elinked3.mail.latent.space/ss/c/u001.ph_QWNSUqNc4t8_ksAzZPtOnCr0U3hlVEzELSqUWNMYAG3WNicdimvhEF6_um4I3CxqoMfyzBfDKMt8nRwRrjqjbwZrEorTEopUbk9qynr1guHWpk2Wd8r1o2WzOqWWj2i13WmElitE5VjpSAhzBY7ujNqk7FQ5bGjOfDKdG5vf2jIIMM5jvCHBK9FnsEqtdqd3XM9GPL89-dvc00DbX6d4-ZEkmXVp7wJggEx0SpzSaM0ucRyUw80ZNMfW9QMmUEZMhq8bwA2gKZSZN33DIlJR-uN47VK-JicyEs3Jgu5MC3FaZRiDaW1u7k9zj51_pk5GKrHIu3fpiyyUcD_CzehumVsj63C-RDD653u2JGu5z5tTgyjrB8Wrf3fE1ZQYCvcUoF59eXw4lhSyl_OC8NSo-AahUROElCNdqqHv0o06R52vkTTQ4_l0l03rQvmEbzKX3Fj2qQqhSILqIjvI6DQbcUdnBdQJp1JGUfWwqMSeRyDvXSAhDePNVT21F4pGgst46bB3gjBt4SHU4Cj4tvsqh0hkouRvoDG-T3CgRwpD-PE2uBwCfLoWBzIVJXn6HzlU6yBHkZDtU8pwdgXW-3MJhfLacf2RALXaPkR6Rih0Wcsi1HYTGT4qSwQ_Q0MlQHSwgu-Cu0jI__yXRGKmf5hLW3IURyXg0vdsQE_MVs68/4wn/w_LAsfBrT7KzYI0huPxI1w/h0/h001.IXVyQKqH0-He14WM7e_G_6buG3XLORxKXXwBwlDqcQ0), and the hosted service is winding down on a short clock. Sign-ups closed December 16, Cloud Agents are discontinued, auto-renewals and top-ups are cancelled, paid credits and ClinePass keep working until January 15, 2027, and account data is deleted within 60 days. The final release makes local models a first-class provider that detects your hardware, recommends open models that fit, and downloads them with no account or API key. These details come from the AINews summary of the announcement, so confirm the dates against the primary post before you move anything.

GPT-6.3 Astra has been generally available since about December 11, and the launch coverage from AlphaSignal, Lenny's Newsletter, and Simon Willison was loud. The first in-window head-to-head is a [Kodus code review comparison](https://kodus.io/en/gpt-astra-vs-claude/) against Claude Opus 5.5 under the headline "2x the bugs, 5.9x the cost". The feed carries only that headline and a Hacker News submission with six points and no comments, so which side gets which number, and how Kodus counted a bug, is unverified. Read the method before you cite it.

The rest of the day's best material asks how you know an agent's work is right. CodeRabbit's David Loker [wrote up the Spec2Repo paper](https://coderabbit.ai/blog/coding-agents-grade-their-own-homework): six models in two agent setups got an empty workspace and a spec across 150 tasks, 1,800 runs, with hidden tests held back. The agents' own tests passed at submission 79.2% of the time, yet those runs delivered 60% of the requested capabilities on average against 59% across all runs, so a green self-written suite barely predicted anything. The best setup, Claude Opus 5 in mini-swe-agent, delivered 73.2% and got everything right on 13 of 150 tasks. Of 1,000 sampled failed capabilities, 948 traced to generated code; the agent tested the failing requirement in 299 of those, and in 200 the test expected the same wrong answer the code produced. Fix a bug like that and the test goes red, which invites you to put the bug back.

Google shipped one answer yesterday. [Managed Harbor sandbox evaluation](https://developers.googleblog.com/evaluating-sandbox-agents-with-harbor-on-gemini-platform/) is in public preview in the Gemini platform's evaluation service, and it runs open-source Harbor tasks inside gVisor sandboxes in your own Google Cloud project, pairing deterministic test scripts with trajectory metrics. The reasoning is sound, since an agent that edits files, databases, or services cannot be judged from its final reply, and the resulting state is what needs checking.

A state checker is only as good as what it examines, and a paper out this morning measures the gap. Junha Jang's [Red-Teaming the Grader](https://arxiv.org/abs/2612.25276) audited the grader of an 800-scenario video-editing benchmark by altering stored reference trajectories five ways and asking whether the grader still passed them, which turned up 527 candidate sites. Replacing only the scorer file turned 482 failures into passes and 412 passes into failures, and changing the code around an unchanged scorer moved 673 verdicts. The evidence comes from one domain with agent-generated judgments and no human validation, but the three recommendations cost little: inspect accepted outcomes as well as failures, record which scorer file and surrounding code produced each verdict, and report fail-to-pass and pass-to-fail changes separately.

Skill libraries show a related pattern. In [When Skill Libraries Help Coding Agents](https://arxiv.org/abs/2612.26833), Thangarajah, Chen, and Hassan tested three libraries across three models, two harnesses, and three benchmarks, 54 settings in all. The libraries changed agent behavior substantially, but only nine settings showed a statistically significant gain in task resolution, and those were the ones where routing, adherence, and verification scope were all supported. Strengthening routing or adherence alone changed behavior without significant gains, while broadening verification scope lifted resolution by 11.3% over the original library on a bug-fixing benchmark.

Watch whether the first Titanium-credited advisories name specific projects, whether Fairwind Beacon eligibility widens past critical infrastructure, and whether anyone outside Google reproduces the 63.5% exploitability figure. The same question applies to every score above: who wrote the grader, and what did it actually look at?
