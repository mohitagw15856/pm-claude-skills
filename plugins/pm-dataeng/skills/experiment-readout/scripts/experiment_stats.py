#!/usr/bin/env python3
"""Experiment planning sums for the experiment-readout skill: sample size and sample-ratio mismatch.

Two things people get wrong by eye. How many users a test needs before it can detect the
change you care about, and whether the split between arms is so far from the planned ratio
that the result cannot be trusted. Pure standard library (math only): no scipy, no network.

Usage
-----
  python3 experiment_stats.py sample-size --baseline 0.08 --mde 0.10 [--alpha 0.05] [--power 0.8] [--arms 2] [--daily 4000] [--json]
  python3 experiment_stats.py srm --observed 50440 49560 [--ratio 1 1] [--threshold 0.001] [--json]

  --baseline  the current conversion rate, as a fraction (0.08 is 8 percent)
  --mde       the smallest relative change worth detecting (0.10 is a 10 percent lift, 8.0 to 8.8 percent)
  --daily     eligible users per day across all arms, to turn the sample into a duration
  --observed  users actually assigned to each arm
  --ratio     the planned split, in the same order (default: equal)

Example
-------
  python3 experiment_stats.py sample-size --baseline 0.08 --mde 0.10 --daily 4000
  python3 experiment_stats.py srm --observed 50440 49560
"""
import argparse
import json
import math
import sys


def norm_cdf(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def norm_ppf(p):
    """Inverse normal CDF by bisection. Exact enough for planning, and has no dependencies."""
    lo, hi = -10.0, 10.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if norm_cdf(mid) < p:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def sample_size(baseline, mde, alpha=0.05, power=0.8, arms=2):
    """Users needed in each arm for a two-sided test of two proportions."""
    p1 = baseline
    p2 = baseline * (1 + mde)
    z_alpha = norm_ppf(1 - alpha / 2)
    z_beta = norm_ppf(power)
    pooled = (p1 + p2) / 2
    top = (z_alpha * math.sqrt(2 * pooled * (1 - pooled)) + z_beta * math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2
    per_arm = math.ceil(top / (p2 - p1) ** 2)
    return {"baseline": p1, "target_rate": round(p2, 6), "relative_mde": mde, "absolute_change": round(p2 - p1, 6),
            "alpha": alpha, "power": power, "arms": arms, "per_arm": per_arm, "total": per_arm * arms}


def chi_square_sf(x, df):
    """Upper tail of the chi-square distribution: the regularised upper incomplete gamma Q(df/2, x/2)."""
    if x <= 0:
        return 1.0
    a, half = df / 2.0, x / 2.0
    if half < a + 1:
        # Series for the lower part, then take the complement.
        term = total = 1.0 / a
        n = a
        for _ in range(1000):
            n += 1
            term *= half / n
            total += term
            if abs(term) < abs(total) * 1e-15:
                break
        return max(0.0, 1.0 - total * math.exp(-half + a * math.log(half) - math.lgamma(a)))
    # Continued fraction (Lentz) for the upper part.
    tiny = 1e-300
    b = half + 1 - a
    c = 1 / tiny
    d = 1 / b
    h = d
    for i in range(1, 1000):
        an = -i * (i - a)
        b += 2
        d = an * d + b
        d = tiny if abs(d) < tiny else d
        c = b + an / c
        c = tiny if abs(c) < tiny else c
        d = 1 / d
        delta = d * c
        h *= delta
        if abs(delta - 1) < 1e-15:
            break
    return min(1.0, math.exp(-half + a * math.log(half) - math.lgamma(a)) * h)


def srm(observed, ratio=None, threshold=0.001):
    """Chi-square goodness of fit of the observed split against the planned one."""
    ratio = ratio or [1] * len(observed)
    total = sum(observed)
    expected = [total * r / sum(ratio) for r in ratio]
    chi2 = sum((o - e) ** 2 / e for o, e in zip(observed, expected))
    p = chi_square_sf(chi2, len(observed) - 1)
    return {"observed": observed, "expected": [round(e, 1) for e in expected],
            "share": [round(o / total, 4) for o in observed], "chi_square": round(chi2, 4),
            "p_value": float(f"{p:.3g}"), "threshold": threshold, "mismatch": p < threshold}


def main(argv=None):
    parser = argparse.ArgumentParser(description="Sample size and sample-ratio mismatch for an A/B test. Standard library only.")
    sub = parser.add_subparsers(dest="command", required=True)
    s = sub.add_parser("sample-size", help="users needed per arm to detect a given change")
    s.add_argument("--baseline", type=float, required=True, help="current conversion rate as a fraction, e.g. 0.08")
    s.add_argument("--mde", type=float, required=True, help="smallest relative change worth detecting, e.g. 0.10")
    s.add_argument("--alpha", type=float, default=0.05, help="false positive rate, two-sided (default 0.05)")
    s.add_argument("--power", type=float, default=0.8, help="chance of detecting a real change of that size (default 0.8)")
    s.add_argument("--arms", type=int, default=2, help="number of arms including control (default 2)")
    s.add_argument("--daily", type=float, help="eligible users per day across all arms, to estimate duration")
    s.add_argument("--json", action="store_true")
    r = sub.add_parser("srm", help="check the split between arms against the planned ratio")
    r.add_argument("--observed", type=int, nargs="+", required=True, help="users assigned to each arm")
    r.add_argument("--ratio", type=float, nargs="+", help="planned split in the same order (default: equal)")
    r.add_argument("--threshold", type=float, default=0.001, help="p-value below which the split is treated as broken (default 0.001)")
    r.add_argument("--json", action="store_true")
    a = parser.parse_args(argv)

    if a.command == "sample-size":
        if not all(math.isfinite(v) for v in (a.baseline, a.mde, a.alpha, a.power)):
            parser.error("every figure must be a finite number")
        if not 0 < a.baseline < 1:
            parser.error("--baseline must be a fraction between 0 and 1, for example 0.08 for 8 percent")
        if a.mde == 0 or a.mde <= -1:
            parser.error("--mde must be a relative change other than 0 and above -1, for example 0.10 for a 10 percent lift")
        if a.baseline * (1 + a.mde) >= 1:
            parser.error("--baseline and --mde together give a target rate of 100 percent or more")
        if not 0 < a.alpha < 1 or not 0 < a.power < 1:
            parser.error("--alpha and --power must each be between 0 and 1")
        if a.arms < 2:
            parser.error("--arms must be at least 2")
        if a.daily is not None and (not math.isfinite(a.daily) or a.daily <= 0):
            parser.error("--daily must be greater than 0")
        out = sample_size(a.baseline, a.mde, a.alpha, a.power, a.arms)
        if a.daily:
            out["daily_users"] = a.daily
            out["days"] = math.ceil(out["total"] / a.daily)
        if a.json:
            print(json.dumps(out, indent=2))
            return 0
        print(f"Baseline {out['baseline']:.2%} to {out['target_rate']:.2%} (a {a.mde:+.0%} relative change)")
        print(f"Needed: {out['per_arm']:,} users per arm, {out['total']:,} in total across {a.arms} arms")
        print(f"         at alpha {a.alpha} two-sided and power {a.power}")
        if a.daily:
            weeks = math.ceil(out["days"] / 7)
            print(f"Duration: about {out['days']} days at {a.daily:,.0f} users a day. Run whole weeks: {weeks} week(s).")
        print("Decide this number before the test starts, and do not stop early because it looks good.")
        return 0

    if len(a.observed) < 2:
        parser.error("--observed needs the count for at least two arms")
    if any(o < 0 for o in a.observed) or sum(a.observed) == 0:
        parser.error("--observed counts must be 0 or more, and not all 0")
    if a.ratio is not None:
        if len(a.ratio) != len(a.observed):
            parser.error("--ratio needs one number for each arm in --observed")
        if any((not math.isfinite(x)) or x <= 0 for x in a.ratio):
            parser.error("--ratio numbers must be greater than 0")
    if not 0 < a.threshold < 1:
        parser.error("--threshold must be between 0 and 1")
    out = srm(a.observed, a.ratio, a.threshold)
    if a.json:
        print(json.dumps(out, indent=2))
        return 0
    print("Observed: " + ", ".join(f"{o:,} ({s:.2%})" for o, s in zip(out["observed"], out["share"])))
    print("Expected: " + ", ".join(f"{e:,.1f}" for e in out["expected"]))
    print(f"Chi-square {out['chi_square']}, p = {out['p_value']}")
    if out["mismatch"]:
        print(f"Sample-ratio mismatch (p below {a.threshold}). Do not read the result: find out why assignment or logging is uneven first.")
    else:
        print(f"No sample-ratio mismatch at the {a.threshold} threshold. The split is consistent with the plan.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
