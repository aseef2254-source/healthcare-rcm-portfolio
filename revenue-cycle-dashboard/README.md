# Behavioral Health AR Dashboard

## Objective

Provide leadership with a clear view of accounts receivable aging, collection risk, payer performance, and daily follow-up priorities.

## Synthetic KPI Targets

| KPI | Example Target |
|---|---:|
| Gross AR days | 38 or less |
| Claims under 30 days | 55% or higher |
| Clean claim rate | 95% or higher |
| Accounts in 91+ day bucket | Less than 15% |
| First-pass resolution | 80% or higher |

## Dashboard Views

### Executive Summary

- Gross and net accounts receivable
- AR days
- Aging percentages
- Net collection rate
- Variance from prior month

### Payer Performance

- AR balance by payer
- Average reimbursement lag
- Denial rate
- Appeal success rate
- Outstanding claim volume

### Aging Work Queue

- 0-30 days
- 31-60 days
- 61-90 days
- 91-120 days
- 121+ days
- Assigned owner
- Next follow-up date

## Recommended Workflow

1. Refresh claim and payment data on a scheduled basis.
2. Calculate aging based on claim submission or final adjudication date.
3. Segment accounts by payer, denial status, and expected recovery.
4. Assign priority and owner for each work queue.
5. Review daily performance against established targets.

## Reporting Logic

- 91+ day balances receive weekly leadership review.
- Denied claims move to a separate denial work queue.
- No-surprise-billing and authorization exceptions receive immediate escalation.
- Zero-balance accounts remain visible until final reconciliation.

## Outcome

The dashboard creates accountability for follow-up while helping leaders identify whether cash-flow issues are caused by payer delays, denial trends, or weak internal workflows.
