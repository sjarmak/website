---
title: "How we grade unfinished work changes which agent wins: November 16 to
  December 15 catch-up"
cadence: monthly
track: specialized
origin: auto
date: 2026-12-15
summary: The same coding-agent runs produced opposite winners when evaluators
  graded the code left at cutoff instead of counting only passing submissions.
  This November 16 through December 15, 2026 catch-up follows that distinction
  into review queues, delegated work, and analytics agents that need to preserve
  business meaning through retrieval and execution.
topics:
  - agentic-coding
  - evals
  - multi-agent-orchestration
  - agent-reliability
  - semantic-governance
  - information-retrieval
audioUrl: /media/digests/specialized-catchup-2026-11-16-to-2026-12-15.mp3
durationSec: 1865
items:
  - title: "Same Runs, Different Winner: Step-Limit Leaderboards Can Pick the Wrong
      Coding Agent"
    url: https://arxiv.org/abs/2612.06816
    source: cs.SE updates on arXiv.org
    category: research
  - title: AI coding agents are changing the economics of code review
    url: https://coderabbit.ai/blog/ai-coding-agents-are-changing-the-economics-of-code-review
    source: CodeRabbit Blog
    category: tech_articles
  - title: "Diffs Are Cheap, Show Me the Trajectory: An Empirical Study of
      Trajectory-Informed Code Review"
    url: https://arxiv.org/abs/2611.31316
    source: cs.SE updates on arXiv.org
    category: research
  - title: "Vision-as-a-Tool: Visual Harness for Multimodal Agentic Coding"
    url: https://arxiv.org/abs/2611.17797
    source: cs.AI updates on arXiv.org
    category: research
  - title: "The Evaluation Substrate Matters: Benchmarking Multi-Agent Serving
      Substrates"
    url: https://arxiv.org/abs/2611.28671
    source: cs.MA updates on arXiv.org
    category: research
  - title: "Cancellation Is Not Reclamation: Cleanup Ownership and Resource
      Accounting in Software-Agent Evaluation"
    url: https://arxiv.org/abs/2612.04803
    source: cs.MA updates on arXiv.org
    category: research
  - title: "Architectural Verifiability in Agent-to-Agent Systems: Design and
      Evaluation of FORMA"
    url: https://arxiv.org/abs/2612.11837
    source: cs.SE updates on arXiv.org
    category: research
  - title: Adaptive-Elbow Graph Traversal for Schema Retrieval in Text-to-SQL
    url: https://arxiv.org/abs/2611.20979
    source: cs.IR updates on arXiv.org
    category: research
  - title: "Living Context Graphs: Continual Semantic Learning for Enterprise Data
      Reasoning"
    url: https://arxiv.org/abs/2611.20976
    source: cs.AI updates on arXiv.org
    category: research
  - title: "Know Your Context Bank: Repairing Inconsistency and Measuring
      Generalization in Context-Aware Text-to-SQL"
    url: https://arxiv.org/abs/2611.26775
    source: cs.CL updates on arXiv.org
    category: research
  - title: "AskWise: Execution-Guided Clarification of Intent and Data in Text-to-SQL"
    url: https://arxiv.org/abs/2611.27474
    source: cs.DB updates on arXiv.org
    category: research
  - title: "SpreadRAG: Evidence Spread as a Difficulty Axis for Multi-Evidence
      Retrieval"
    url: https://arxiv.org/abs/2612.14861
    source: cs.IR updates on arXiv.org
    category: research
  - title: Recursive Dense Retrieval
    url: https://arxiv.org/abs/2612.18472
    source: cs.IR updates on arXiv.org
    category: research
highlights:
  - A real 30-step cutoff on 150 held-out coding tasks yielded opposite rankings
    for passing submissions and passing code left at cutoff.
  - A multi-agent latency ranking reversed under key-value cache pressure in one
    controlled test, and load reduced the share of usable deliveries in several
    workloads.
  - Living Context Graphs reports a 22.6-point held-out accuracy gain from
    learning on BIRD; removing its graph mostly changed serving cost and
    latency.
---

The same coding-agent runs produced opposite winners at a 30-step limit. Counting only passing submissions put GPT-5.4-mini ahead by 22 and 32 percentage points across two harnesses. Grading the code left at cutoff instead put MiniMax-M3 ahead by 13 and 20 points. The [December 7 step-limit study](https://arxiv.org/abs/2612.06816) held the runs fixed. The team changed what counted as a result.

This specialized catch-up covers November 16 through December 15, 2026. The historical recovery added evidence for every date from November 17 through 25, and the selection uses publication dates rather than the dates records entered the cache. Dates below are from the source records and need not mark first release. Research results come from the authors’ abstracts; the CodeRabbit article is secondary reporting. The [December 4 retrospective](/digest/weekly-2026-12-04) and [December 15 daily](/digest/daily-2026-12-15) have their own source sets.

## A passing patch and a delivered patch answer different questions

The December 7 study preregistered a real 30-step cutoff on 150 held-out SWE-bench Verified tasks. All four intervals for the reported leads excluded zero at 95%. A post hoc exclusion of 93 tasks where MiniMax-M3 read outside copies of the code kept the direction of the flip. The authors’ snapshot-and-replay method matched real stopped runs in three of four model–harness combinations, at about a third more agent container time. Report both scores if your harness can recover the work. A passing artifact at cutoff could be useful to an engineer taking over a job; a workflow that needs an explicit handoff still has to account for the missing submission. Validate replay against actual cutoffs before substituting it for live runs.

The [December 2 CodeRabbit report](https://coderabbit.ai/blog/ai-coding-agents-are-changing-the-economics-of-code-review) puts a second boundary at merge. In a working paper covering 655 firms, Fiona Chen and James Stratton estimated 35.7% more PRs opened per worker and 1.99 more elapsed days from submission to merge twelve months after coding-agent adoption. The estimate for resolved Jira coding issues, up 13.7% per worker, had a confidence interval that included zero. CodeRabbit sells review tools; its account reports elapsed intervals, not reviewer labor, and offers no test of its own product. In the subset with an identifiable first human comment, the wait to that comment and the interval from comment to merge both lengthened. A team can track those separately to see whether long waits start before anyone picks up the change or build up in revision and validation.

[Luo and colleagues’ November 25 review study](https://arxiv.org/abs/2611.31316) tested one way to improve what arrives with a patch. Their dataset links 339 DeepSWE implementations across 113 tasks to agent trajectories and 882 synthetic reference comments. Adding the full trajectory raised mean reference recall from 23.03% to 25.87%, with improvements in four of six configurations. Four alternative ways of presenting or using traces improved mean recall by 4.05 to 7.32 points over diff-only review, with potential token and time costs. Recall against synthetic targets does not tell us how many extra comments were useful or how much human review time they saved. Archive the trace for diagnosis, but test a compact handoff that ties each behavioral claim to a check and the revision it ran on.

For visual work, the evidence may need to come from the rendered artifact. In [Vision-as-a-Tool, November 16](https://arxiv.org/abs/2611.17797), Yang and colleagues give text-only and vision-capable coding agents a callable multimodal model. They report improvements in visual fidelity and geometric accuracy on image-to-HTML, SVG and 3D generation, without effect sizes in the abstract. A screenshot can help assess clipping at a given viewport; keyboard focus still needs its own executed check. The paper tests visual generation, not review throughput or accessibility.

## Orchestration has to account for missing verdicts and lingering work

In the [November 24 MASSys study](https://arxiv.org/abs/2611.28671), a star workflow fell from first to fourth in mean-latency rank under key-value cache pressure while a chain went from fourth to first in one controlled diagnostic. Under load, several workload families also saw effective quality across submitted jobs fall more than quality among evaluated outputs. A topology comparison that drops timeouts can favor the workflow whose slowest tasks never reach the grader. Count usable deliveries per submitted job at a stated load before choosing how much parallelism to buy.

The [December 4 OpenSandbox study](https://arxiv.org/abs/2612.04803) finds a separate accounting problem after the job stops. All six creates cancelled after backend acceptance and before ID delivery retained Docker containers beyond 30 seconds. All twelve normal-destroy and known-ID controls showed absence at their first post-return check. Finite lifetimes led to expiry; manual lifetimes required administrative cleanup. These are controlled trials at a specific boundary, not a leak-rate estimate. End the caller’s latency clock when the call returns and keep counting resources until the backend confirms reclamation.

The [December 9 FORMA study](https://arxiv.org/abs/2612.11837) addresses the evidence a delegate owes its verifier. Across 582 declared worlds, private evidence and restricted self-assertions each supported verification in 13.9% of worlds. Disclosure, attestation and certification reached full coverage under the study’s trust and evidence assumptions. In applicable single-issuer cases, correctly bound dishonest evidence still produced 90.5% false acceptance. Live concordance ranged from 69.6% to 100% across configurations, with divergent sessions stopping before verification. Record missing verdicts separately from wrong verdicts. For a delegated check, a receipt from the runner can bind the result to the requested revision, but its value depends on who can issue it and what it attests to.

## Schema retrieval, semantics and clarification need separate checks

[Adaptive-Elbow Graph Traversal, November 17](https://arxiv.org/abs/2611.20979), compares a per-question cutoff for table retrieval with a fixed budget across candidate pools ranging from small BIRD schemas up to a merged 546-table Spider graph. The authors report roughly double the precision at matched recall on the larger pools, with foreign-key traversal helping recover join-critical bridge tables in a tight-budget, single-hop setting. That is a schema-retrieval result, not an execution result. A reachable join can still use the wrong grain or the wrong business relationship.

Also dated [November 17, Living Context Graphs](https://arxiv.org/abs/2611.20976) separates learning semantic context from serving it. Across three BIRD databases, 353 questions supplied learning history and 146 stayed held out. The authors report a 22.6-point held-out accuracy gain from learning (95% CI: 14.4 to 30.8 points), 12.3 points above five-shot retrieval from the same history. Removing the graph changed held-out accuracy by at most one question per database, but increased cost per query by 2.3 to 3.3 times and median latency by 1.8 to 3.4 times. The study tests transfer under a particular split, not whether an enterprise should let a successful query promote a business definition. I’d require an owner and a definition version before a lesson can change what the next user gets.

The [November 23 context-bank study](https://arxiv.org/abs/2611.26775) tests why that gate matters. Li and colleagues compare SQL decision by decision: individually acceptable examples can teach opposite conventions when the natural-language question leaves the choice implicit. In-context examples following one convention beat examples following the opposite one by 13.3 points; mixing the two did little better than omitting examples. On CAT-BIRD the bank’s benefit was largely gone once about three quarters of a question’s logic was new. Score convention conflicts and distance from the examples separately. An agent that can copy the approved query for a familiar metric may still lack a rule for a new grouping or time window.

[AskWise, November 23](https://arxiv.org/abs/2611.27474), tests when an unresolved choice deserves a question. Candidate interpretations can agree on today’s rows and disagree after a plausible data correction. The authors report that a controlled value swap separated reference queries in 424 of 1,206 eligible AmbiQT cases. On 155 sampled questions, pruning the same model candidates across both states improved recall of reference answer signatures by 8.71 and 10.00 points for the two tested models. Those are recall results on controlled states, not fewer production clarification turns. For a recurring revenue report, test two definitions on data where they diverge, then settle the choice with the metric owner before the number becomes a standing reference.

## Retrieval can fail when the evidence points in different directions

[SpreadRAG, December 10](https://arxiv.org/abs/2612.14861) holds evidence count apart from evidence spread, the angular separation captured by the smallest spherical cap enclosing the gold passage embeddings. Its 31,089 audited Wikipedia queries vary spread within each evidence count. Recall generally deteriorated as spread increased, particularly for single-vector dense retrieval. A question needing two distant passages can be harder to retrieve for than one needing several near neighbors. The benchmark does not quantify that effect on a repository or business glossary.

[Recursive Dense Retrieval, December 14](https://arxiv.org/abs/2612.18472), builds a tree of lookups using an instruction-conditioned encoder and evidence found so far. The authors report average gains of 5.8 Recall@5 points on multi-hop and 3.6 nDCG@10 points on single-hop over the strongest evaluated baselines. The abstract reports a four-level, branching-factor-three setup for its headline multi-hop results; it does not give a latency or cost comparison. The two papers are separate experiments. I’d use the spread diagnostic to decide where a budget-matched comparison of one lookup, focused follow-ups and recursive search is worth running, then score whether the agent got all the decisive evidence rather than just a related passage.

The next retrieval or harness upgrade should come with a harder test than a fresh average. Pick a class of requests whose decisive evidence the current system misses, preserve the competing interpretation or failed handoff, and see whether the new system resolves it within the same operating budget. If it does, check what the next person can verify from the result alone.
