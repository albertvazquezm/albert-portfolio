---
title: Maintaining AI Agents in Production with Eval-Driven Development
description: How I use evaluation-driven development, binary evals and production feedback to maintain a legal document drafting agent and catch regressions.
publishedAt: 2026-12-23
socialImage:
  path: /images/articles/maintaining-ai-agents-social.jpg
  alt: Maintaining AI Agents in Production with Eval-Driven Development by Albert Vazquez Mendez, with an evaluation workflow and before-and-after results.
  width: 1200
  height: 630
---

Getting an AI agent into production is only the beginning. As customers start using it, every piece of feedback can lead to a new instruction, a new capability or a change to an existing one. Over time, it becomes increasingly difficult to know how those changes affect the agent as a whole.

This is something I experienced while working on an agent for drafting legal documents. I started using **Evaluation-Driven Development** to make its behavior easier to maintain and improve over the long term.

## 1. Putting an agent into production

The agent takes a user's request and any attached documents and produces a legal document. Let's use a **prenuptial agreement** between José and María as an example, with an attached document containing details of a vehicle.

I built the workflow with **LangGraph**. It consists of four steps. It **gathers the requirements**, performs **legal research**, creates a **document outline** and then **generates each section in sequence**.

<figure class="article-diagram" tabindex="0" aria-label="Legal document drafting workflow">

![A user asks for a prenuptial agreement between José and María and attaches a Word document with vehicle details. The agent gathers requirements, queries a legal vector database, uses an LLM to outline the sections and calls an LLM separately for each section in sequence, reusing cached context from previous sections until the document is complete.](./eval-driven-agent-workflow.svg)

</figure>

The outline specifies what each section should contain based on the legal research. When generating section four, for instance, the agent receives the first three sections as part of its context, taking advantage of **prompt caching** to reuse the previously processed context.

## 2. When complexity starts growing

Once the agent was in production, we started receiving **feedback from customers and legal experts**. Some requests revealed gaps in the agent's capabilities. Others exposed limitations of the underlying model.

Take the prenuptial agreement as an example. The agent generates the expected sections and includes the information from the attachment. During a review, we discover that **the contract contains an incorrect date**. It should be dated today, and the model has no reliable source for the current date.

As feedback like this accumulated, we gradually added **context, instructions, exceptions and tools** to support more situations. Some tools were only relevant for particular requests, so their instructions and availability could be injected conditionally.

<figure class="article-diagram" tabindex="0" aria-label="Growing agent complexity">

![Production feedback leads to an increasingly detailed prompt containing context, rules, exceptions, use cases and conditional tool instructions, along with a growing set of tools used by the agent.](./eval-driven-agent-complexity.svg)

</figure>

At some point, adding a new instruction could fix one problem and introduce another in an entirely different case. We would discover that something that used to work had stopped working, even when the change seemed unrelated.

Prompts are flexible instructions, and their effects on the model can be difficult to predict. I needed a way to **measure the impact of a change across the use cases the agent already supported**.

## 3. Establishing an evaluation baseline

The first step was to **build an evaluation dataset** covering the basic functional requirements of the application. This gave me a way to assess the current state of the agent before continuing to evolve it.

I designed each evaluation around a user request, its attachments and a list of requirements the resulting document should satisfy. Each requirement produces a **binary result (Pass or Fail)**, similar in spirit to an assertion in a unit test.

<figure class="article-diagram" tabindex="0" aria-label="Example dataset entry for a prenuptial agreement">

![An example evaluation contains a request to generate a prenuptial agreement between José and María, an attached 05_vehicle.docx file, and five expected requirements covering both parties, separate property, management of joint assets, existing debts, and the vehicle including its registration number.](./eval-driven-dataset.svg)

</figure>

For this approach, I focused on **concrete requirements**. A criterion such as including a particular asset and its registration number has a clear expected outcome. Evaluating writing quality, style or tone could be useful in other situations and would require different criteria.

I use **LLM-as-a-judge** to evaluate the generated document. The evaluator I implemented receives the response from the agent and the expected requirements, and returns a pass or fail for each one.

<figure class="article-diagram" tabindex="0" aria-label="LLM judge evaluation workflow">

![The query and attachments are passed to the agent. Its generated document is passed to the LLM judge together with the expected requirements. The judge returns a binary result for each requirement.](./eval-driven-judge-workflow.svg)

</figure>

I use **Langfuse** to manage the evaluation datasets and run the evaluations with my custom LLM judge.

## 4. Evaluation-Driven Development in practice

From that point on, whenever we receive feedback, find a bug or introduce a new use case, **we update the evaluations before changing the agent**.

Returning to the prenuptial agreement with the incorrect date, we **add a new requirement** to its dataset entry. The contract date must match today's date. The evaluation uses the actual date at the time of execution as its expected value. We run the evaluation against the current agent and reproduce the failure.

Only then do we make the change to the agent. We **inject the current date into the prompt at runtime**, giving the model an accurate date when drafting the document. Finally, we **run the entire evaluation dataset** to verify the new requirement and check for regressions in the existing ones.

<figure class="article-diagram" tabindex="0" aria-label="Evaluation-driven development example and regression results">

![Feedback about an incorrect contract date leads to a new requirement that the date must match the current date. Before updating the agent, all five existing criteria pass, while the date criterion fails. After injecting the current date into the prompt, all six criteria pass. The full evaluation dataset is rerun before releasing the change.](./eval-driven-development-steps.svg)

</figure>

The new requirement is now part of the evaluation dataset. Any subsequent change to the agent will be evaluated against it too. We can follow the same process when adding tools, changing models or supporting new document types.

## 5. A living specification of the agent

With each new requirement and production issue, the dataset grows. Over time, it becomes a **living specification of the agent's expected behavior**.

<figure class="article-diagram" tabindex="0" aria-label="Evolution of the agent and its evaluation dataset">

![Across successive versions, the agent evolves while its evaluation dataset accumulates requirements A through E. Each release is checked against the requirements defined so far.](./eval-driven-requirement-evolution.svg)

</figure>

This is what I find most valuable about Evaluation-Driven Development. Any new behavior we need to support can be documented as an explicit requirement, and every bug we encounter can become a regression evaluation.

As the agent evolves, the dataset becomes our **source of truth for its expected behavior**. Having that reference makes it much easier to understand the impact of a change and keep improving the agent over time.
