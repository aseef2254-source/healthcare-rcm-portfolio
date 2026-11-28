# Denial Root-Cause Analysis

## Objective

Create a repeatable process for identifying the financial impact and operational causes of claim denials in a behavioral health revenue cycle.

## Synthetic Dataset

The example dataset is designed to demonstrate analysis only. It contains no patient or organizational data.

[Download the synthetic denial dataset](./denial_sample.csv)

| Metric | Example Finding |
|---|---:|
| Total claims | 500 |
| Denied claims | 85 |
| Denial rate | 17% |
| Preventable denials | 62 |
| Potential recovery | $92,400 |

## Denial Categories

- Authorization not obtained
- Eligibility or coverage issue
- Missing or invalid documentation
- Timely filing
- Coding or modifier issue
- Duplicate claim
- Payer adjudication discrepancy

## Analysis Questions

- Which denial categories generate the highest adjusted revenue loss?
- Which payers have the highest preventable denial rates?
- At which stage should each denial be prevented?
- Which claims require appeal, corrected submission, or internal escalation?
- Can a denial category be assigned to a named process owner?

## Recommended Dashboard

- Denial volume and dollars by payer
- Denial rate by service line
- Monthly trend by root cause
- First-pass resolution rate
- Aging of unresolved denials
- Top 10 denial combinations

## Operational Actions

1. Add authorization verification to the pre-service checklist.
2. Automate eligibility exception alerts.
3. Require documentation-completeness review before claim submission.
4. Establish payer-specific timely-filing alerts.
5. Review recurring coding errors in monthly revenue integrity meetings.

## Expected Outcome

This framework helps leadership distinguish between recoverable denials and preventable revenue leakage, then assign corrective actions to the appropriate operational team.
