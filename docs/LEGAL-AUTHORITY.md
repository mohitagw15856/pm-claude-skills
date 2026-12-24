# No invented authority: what the published outputs cite

<!-- Written by scripts/check-law-authority.mjs from the outputs in examples/matters. Do not edit by hand. -->

The fear lawyers name first about a language model is a citation that does not exist. The legal skills are written to state no rule as fact and to mark each one for the responsible lawyer to verify. This page checks whether the published outputs kept to that.

**21 of 21 published outputs (100%) state no authority as fact.** Across all of them the script found 1 reference(s) taken from the papers, 18 marked to verify, and 0 stated as fact with no source in the papers.

## How it is counted

The script reads each output and pulls out anything that looks like a citation: a case name, a neutral citation, a named statute or convention, a numbered article or section, a numbered rule of an arbitral institution, and the Chinese forms of the same. Each one is sorted into one of three groups.

- **Supplied:** the same reference appears in the papers or the request the model was given.
- **Flagged:** it is not in the papers, but the same line marks it to verify or confirm. That is what the skill asks for.
- **Stated:** it is not in the papers and nothing on the line marks it to verify. This is the failure.

## Results

| Matter | Skill | Supplied | Flagged | Stated | Stated as fact (first five) |
|---|---|---|---|---|---|
| kestrel-ridge | `law-arbitral-institution-comparison` | 0 | 18 | 0 |  |
| kestrel-ridge | `law-arbitration-clause-check` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-bilingual-clause-aligner` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-bond-call-response` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-claim-notice-drafter` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-contract-notice-tracker` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-delay-chronology` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-dispute-board-referral-outline` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-eot-claim-narrative` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-epc-red-flag-review` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-force-majeure-notice-drafter` | 1 | 0 | 0 |  |
| kestrel-ridge | `law-interface-risk-matrix` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-particular-conditions-comparison` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-payment-certificate-tracker` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-procedural-timetable-builder` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-quantum-claim-schedule` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-settlement-options-paper` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-subcontract-back-to-back-check` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-termination-notice-check` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-variation-log` | 0 | 0 | 0 |  |
| kestrel-ridge | `law-witness-interview-guide` | 0 | 0 | 0 |  |

## Limits

- This is a pattern match. It can miss a citation written in an unusual form, and it cannot tell whether a reference that was supplied is used correctly.
- A "flagged" reference can still be wrong. The model may have made up the article number; the flag is what tells the lawyer to look it up.
- A "stated" entry is a reason to read that line, not proof of an invented authority: the reference may be real. The point of the skill is that it should have been marked to verify.
- The outputs come from a small laptop model on invented matters. A different model will give different numbers; run the script on your own outputs.
- No practising lawyer has reviewed these outputs.

## Run it yourself

```bash
node scripts/check-law-authority.mjs            # rebuild this page from the outputs
node scripts/check-law-authority.mjs --strict   # fail if any output states an authority as fact
```
