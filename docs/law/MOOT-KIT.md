# A kit for arbitration moot teams

For students preparing for an international commercial arbitration moot, and for their coaches. It uses the library's arbitration and bilingual skills to practise the work around the argument: organising the record, finding what is missing, drilling questions.

## First: your competition's rules

Every moot has rules on outside help, and many now have rules on generative AI. Some forbid its use in written submissions; some require disclosure; they change from year to year. **Read your competition's current rules before you use any of this, and ask the organisers if they are unclear.** Nothing here is a statement of what any competition permits. If in doubt, use the kit only for practice that produces nothing you submit.

## What the kit is for, and what it is not

| Use | Why |
|---|---|
| Building a chronology of the record | It is checking work: you can verify every line against the problem |
| A list of gaps and ambiguities in the facts | It shows what to ask in a clarification round |
| Practice questions a tribunal might ask | It drills delivery; the answers are yours |
| A glossary of the problem's defined terms, in two languages | It keeps a bilingual team consistent |

| Not for | Why |
|---|---|
| Finding cases, awards or commentary | A model invents authority. These skills are written to cite nothing they were not given. Research in the library and the databases your school provides |
| Writing the memorandum | It is your work that is assessed, and most rules say so |
| Stating what any set of arbitration rules requires | The skills do not state rules. Read the rules themselves |

## Skills to try

| Skill | Give it | Ask for |
|---|---|---|
| `law-delay-chronology` | The problem's statement of facts and exhibits | A dated chronology with the exhibit for each entry |
| `law-arbitration-clause-check` | The arbitration clause from the problem | What the clause says and what it leaves open |
| `law-procedural-timetable-builder` | The procedural orders in the problem | The steps and dates as the orders word them |
| `law-witness-interview-guide` | A witness statement | Questions that test the statement against the exhibits |
| `law-matter-glossary` | The problem | The defined terms, each with where it is defined |
| `law-bilingual-clause-aligner` | A clause in two languages, if your problem has one | Every difference between the versions |

## A practice session, ninety minutes

1. **Twenty minutes, no model.** Each student writes the five dates that matter most and the three facts they wish they had.
2. **Twenty minutes.** Run `law-delay-chronology` on the problem. Check ten entries against the record. Count the errors: there will be some. Compare its list with yours.
3. **Twenty minutes.** Ask a model, with `law-witness-interview-guide`, for questions a tribunal might put on one issue. Each student answers two aloud, standing, timed.
4. **Thirty minutes.** The coach picks the two weakest answers and the team rebuilds them from the record.

Try the pattern first on the library's invented matter, [Kestrel Ridge](../../examples/matters/kestrel-ridge/README.md), which has a dispute clause, a dispute board and correspondence, and published outputs to compare against.

## For coaches

The most useful exercise is the second step: students who have counted a model's errors in a chronology stop trusting fluent text. That habit is worth more than anything the model writes.

Nobody on the project has coached a moot team with this kit. If you try it, an issue describing what worked would improve it.
