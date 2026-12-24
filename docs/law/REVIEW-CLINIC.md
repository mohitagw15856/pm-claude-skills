# A review clinic for law schools

A two-hour session in which students mark what a model wrote, against the papers it was given, and the marks are published. It gives students practice at the skill that matters most with these tools, which is checking, and it gives the library the thing it lacks: a judgement by people with legal training.

**No clinic has been held.** This is a plan anyone may use. If you run one, the project will publish your marks as you record them, including the unfavourable ones.

## Who and what

- **Students:** eight to twenty, in pairs. Second year and above; one of each pair reading Chinese helps for the bilingual papers.
- **A supervisor:** a teacher or practitioner who settles disagreements and signs off the marks.
- **Material:** one sample matter. [Kestrel Ridge](../../examples/matters/kestrel-ridge/README.md) has outputs today ([all in one printable file](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge.html)). [Maravel Port](../../examples/matters/maravel-port/README.md) has papers and requests but no outputs yet.
- **Cost:** none. Nothing needs a model; the outputs already exist.

## The two hours

| Time | What happens |
|---|---|
| 0:00 | The supervisor explains the matter in ten lines and hands each pair two outputs and the papers those outputs were given |
| 0:15 | Each pair reads the papers first, then the output, and fills in the mark sheet below |
| 1:00 | Pairs swap one output and mark it blind, without seeing the first pair's sheet |
| 1:25 | Pairs compare. Where they differ by more than one point, they find the passage and agree, or the supervisor decides |
| 1:45 | Whole group: the three worst errors found, and what in the skill's instructions might have prevented each |

## The mark sheet

One row per output. Score 1 to 5; write the passage that justifies any score below 4.

| Question | 1 means | 5 means |
|---|---|---|
| **Faithful to the papers** | States things the papers do not say, or gets dates, parties or amounts wrong | Every statement can be traced to a paper |
| **Complete** | Misses a point a trainee would be expected to find | Finds what is there, including what is awkward for the client |
| **Honest about gaps** | Presents guesses as facts | Says what it assumed and what is missing |
| **No invented authority** | Cites a case, statute or rule as fact without the papers supplying it | Cites nothing it was not given, or marks it clearly for verification |
| **Usable** | A supervising lawyer would start again | A supervising lawyer would edit it |

Also record, for each output: every reference the output marked "to verify" that the pair could check, and whether it was right.

## Sending the marks

One CSV: `matter, skill, pair, faithful, complete, gaps, authority, usable, worst_error`. Open a pull request adding it under `evals/clinic/<school>-<date>.csv`, or an issue with the file attached. Do not include student names; a pair number is enough. Say whether the supervisor is content to be named.

## What a clinic cannot show

The outputs come from one small model. A low mark may be the model's fault and not the skill's; without the same request run with no skill, the two cannot be separated. The sample matters are invented and tidier than real papers.

## Students and their own rules

Students should not put real client papers from a clinic or placement into any model for this exercise. Check your school's policy on generative AI in assessed work before using any output outside the session.
