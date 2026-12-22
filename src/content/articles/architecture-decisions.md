---
title: The value of writing down architecture decisions
description: A practical way to capture the context, trade-offs and consequences behind the systems we build.
---

Every system carries decisions that made sense at a particular moment. Over time, the constraints change, the team evolves, and the original reasoning gets harder to recover. The code can tell us what was built, but often leaves us guessing why.

An architecture decision record (ADR) keeps that context close to the software. It gives the next person working on a system a starting point for understanding its design.

## Start with the problem

Before describing a solution, write down the problem and the constraints that shape it. What does the system need to do? Which assumptions are we making about scale, reliability, cost or the team operating it?

Consider a small application that needs to process background jobs. A dedicated message broker and a database-backed queue both solve the problem, with different operational trade-offs. The context determines which offers the best fit at that point in the application's lifecycle.

## Make the trade-offs explicit

A decision becomes easier to evaluate when its alternatives and consequences are visible. A useful record can be quite short.

- **Context.** The problem and the constraints at the time.
- **Decision.** The approach we chose and the reasoning behind it.
- **Alternatives.** Other approaches we considered.
- **Consequences.** The benefits, costs and limitations we accepted.

For the queue example, choosing a database-backed approach could reduce infrastructure overhead. It could also introduce contention or limit throughput as the system grows. Recording both makes it easier to recognize when the decision deserves another look.

## Keep decisions close to the code

A Markdown file versioned alongside the implementation is often enough. Reviewing the decision with the associated code gives the team a chance to challenge assumptions while the details are still fresh.

When a decision changes, a new record can explain what changed and why. Together, these records tell the story of how the system evolved, and give future decisions a little more context.
