# Roadmap: the data analyst track

A fourth series of six scenarios about the moment a number leaves the analytics team. The player is a junior data analyst whose work feeds decisions: a board deck, a launch, a service cut. Each scenario plants a problem in the data and a part of it that's the player's own, and puts a deadline on the decision.

> Every company and person in these scenarios is fictional. The data problems are common ones, described in general terms.

**Status (December 2026):** all six scenarios are built and on the site; each scenario file is now the source of truth. From scenario 2 on, each opens with a text from the teammate in the one before.

## How this series differs

- **The screen is usually right; the question is whether it means what people think.** Evidence is query output, reconciliations, change histories and chart drafts. Several scenarios plant a number that is computed correctly from the wrong thing.
- **A right number, not just a doubt.** The expert path in each scenario ends with the player able to say what the correct figure (or honest range) is, not only that the first one was wrong. A held slide is the mixed ending.
- **The owner of the source is a teammate.** Each scenario has someone who owns the system of record (finance, the product database, the survey team). Bringing them in is the collaboration marker.
- **Cast and length** follow the other tracks: two or three people, about 10 minutes, one hub, a 35-second live call at the deadline, and an expert path with slack.

## The scenarios

| # | Scenario | Setting (fictional) | Fifth marker | Planted problem | Your part | The pressure | Status |
|---|---|---|---|---|---|---|---|
| 1 | **The number for the board** | Fenwick & Hale, a homeware retailer | Reconciling to source | Q3 revenue is up 18% on the dashboard and 9% in the finance ledger: orders with two promotion codes are counted twice | You added the promotions join six weeks ago without checking totals | The CFO's board deck goes at 9 am | Playable |
| 2 | **Churn went down** | A meal-kit subscription company | Stable definitions | Churn “fell” from 6% to 4% because cancellations during the free trial stopped counting midway through the quarter | You changed the definition at a product manager's request and didn't annotate the dashboard | Marketing announces the result at an all-hands at noon | Playable |
| 3 | **Significant at p = 0.04** | A travel booking site | Honest uncertainty | An A/B test was stopped the first day it crossed significance, on one of eleven metrics | You set up the alert that fires on the first significant result | The product lead wants to ship the new checkout to everyone today | Playable |
| 4 | **Just send me the file** | A regional energy supplier | Data minimisation | A partner agency wants a customer-level export, with names and addresses, sent to a personal email | Last month you sent them a file with more columns than they needed | A grant deadline at 5 pm depends on the analysis | Playable |
| 5 | **The model says Zone C** | A city bus operator | Correlation and cause | Your regression shows Zone C routes lose money, but Zone C also has the most riders with no car, and you dropped a variable to make the model converge | You dropped the variable and didn't mention it | The board votes on cutting Zone C services this afternoon | Playable |
| 6 | **Start the chart in March** | A charity's fundraising team | Honest presentation | A director wants the donations chart to start in March and the axis to start near the top, so a flat year looks like growth | Last year's annual report used a chart you made the same way | The annual report goes to print tomorrow | Playable |

The first four markers stay the same across the track: **Evidence**, **Speaking up** (including owning your part), **Decisions under pressure**, and **Collaboration**. The fifth is the one in the table.
