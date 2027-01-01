# Incident notes: payments API outage, Tuesday 10 March 2026

Made up for practice. No real company. Times in UTC.

- 09:02 Deploy of release 4.18 to the payments service starts (includes a database migration adding an index to the orders table).
- 09:06 Migration takes a lock on the orders table. Not expected: the same migration took 4 seconds on staging, where the table has 2 million rows. Production has 310 million.
- 09:07 Checkout error rate goes from 0.2% to 64%.
- 09:09 Alert fires in the payments channel. The on-call engineer is in a planning meeting with notifications muted.
- 09:21 Customer support reports a spike in "payment failed" contacts. Support lead phones the engineering manager.
- 09:24 On-call engineer acknowledges. Suspects the card processor and opens a ticket with them.
- 09:41 A second engineer notices the long-running migration in the database dashboard.
- 09:44 Decision to kill the migration. The runbook for this does not exist; found the command in an old chat thread.
- 09:47 Migration killed. Lock released.
- 09:49 Error rate back to 0.3%.
- 10:30 Index created again using the online method. Takes 38 minutes, no lock.

Impact: 42 minutes of degraded checkout. About 3,900 failed payments; 2,450 were retried successfully within the hour. Estimated lost orders: 1,100, about £47,000. 212 support contacts.

Things people said afterwards: staging data is far too small to catch this. The deploy checklist has no step for migrations on large tables. The alert went to a channel, not to a pager. This is the second lock-related incident since November.
