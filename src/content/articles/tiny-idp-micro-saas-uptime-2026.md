---
title: How TinyIDP processed 132k documents with 99.91% uptime, almost unattended, in 2026
description: How I ran an AI document processing micro-SaaS on Google Cloud, processing 132,982 documents with just 2–3 hours of maintenance per month.
publishedAt: 2026-12-22
socialImage:
  path: /images/articles/tiny-idp-2026-social.jpg
  alt: Albert Vazquez Mendez using his phone beside his laptop outdoors, with the caption Handling Tiny IDP production issues at the zoo.
  width: 1200
  height: 630
---

## Why I started Tiny IDP in 2023

Back in 2023, I was looking for an API to extract information from identity documents. I found several OCR solutions, but they often made mistakes with things like addresses, names and document numbers. I needed a solution that understood the structure of each document.

That's how I started Tiny IDP. The first AI model I used was **GPT-4 Turbo**. I combined AI-based extraction with deterministic validation logic. For example, I used the **Machine Readable Zone (MRZ)** found on many identity documents to validate some of the information extracted by the model.

I decided to **focus on a very specific problem** and built an API around it. Three years later, I still maintain the product myself, and some of my customers have been using it for years.

## Tiny IDP 2026 in numbers

<dl class="article-metrics">
  <div class="article-metric">
    <dt>Documents processed</dt>
    <dd>132,982</dd>
  </div>
  <div class="article-metric">
    <dt>Active paying customers</dt>
    <dd>~20</dd>
  </div>
  <div class="article-metric">
    <dt>Estimated annual uptime</dt>
    <dd>99.91%</dd>
  </div>
  <div class="article-metric">
    <dt>Maintenance per month</dt>
    <dd>2–3 hours</dd>
  </div>
</dl>

Tiny IDP is a small product that I maintain on my own. One of my main goals has always been to spend as little time as possible on daily operations. I want to be able to **go for weeks without touching the application** and still know that my customers can use the API.

## How I keep the API running unattended

These are the things that help me keep the API online, in order of importance.

### 1. Health checks and automatic recovery

I built the Tiny IDP API with **Bun and TypeScript** and run it on **Google Cloud Run**. It is a managed container platform with autoscaling based on incoming requests. This means I spend very little time managing servers.

One problem I had in the past was that an instance could **lose its connection to the database while still responding to HTTP requests**. I needed a way to detect this and recover automatically.

I added a **database read query to the health endpoint** used by the Cloud Run liveness probe. The probe runs **every 60 seconds**. After two consecutive failures, the container instance is restarted and I receive an email alert.

This has helped me recover from connection issues without having to restart the application manually.

<figure class="article-diagram" tabindex="0" aria-label="Cloud Run liveness probe diagram">

![Cloud Run calls the API health endpoint every 60 seconds. The health endpoint queries the database. After two consecutive failures, Cloud Run restarts the instance and I receive an email alert.](./tiny-idp-architecture.svg)

</figure>

### 2. Fallback models

The API also depends on the availability and performance of the AI models it uses for document extraction. Even when the application is healthy, a model can stop responding or its inference latency can increase significantly.

For this reason, I always have **fallback models ready to take over**. If the primary model times out or its latency exceeds an acceptable threshold, the extraction can be processed using a fallback model instead.

Once activated, the fallback model stays active for **at least 3 minutes**. New requests go directly to the fallback during this window, avoiding repeated attempts against a slow or unavailable primary model.

This automatic failover gives the primary model time to recover and helps prevent degraded latency across multiple customer requests.

<figure class="article-diagram" tabindex="0" aria-label="Model failover diagram">

![The extraction checks whether a fallback model is active. If the primary model does not respond successfully within the latency limit, the fallback activates for at least 3 minutes. Subsequent requests go directly to the fallback during that window.](./tiny-idp-fallback-models.svg)

</figure>

### 3. Monitoring and email alerts

I collect application-level metrics to detect problems that can happen while the API is still online. I built an alerting system inside the application that **sends me emails when a metric crosses its alert threshold**.

For example, if the API receives **no requests for a long period during the day**, I get an alert. I also monitor **AI model inference latency** to detect when document processing is taking longer than usual.

These alerts allow me to investigate potential problems before my customers report them.

<figure class="article-diagram" tabindex="0" aria-label="Monitoring and email alerts diagram">

![API traffic and AI model latency are monitored. A long period without requests during the day or unusually slow model responses triggers an email alert.](./tiny-idp-monitoring.svg)

</figure>

### 4. Automating payments

Tiny IDP uses a credit-based billing system. I use **Stripe to manage payments and invoices**, and I built an automatic top-up feature so customers can keep using the API when their balance is low.

Each customer can choose how much to top up and the balance at which the payment should be triggered. **Every request checks the credit balance** and triggers a top-up attempt if the balance is below that threshold. After **10 failed attempts**, the system sends an email so the payment issue can be fixed before the service is interrupted.

I also added a limit of **one successful top-up every 12 hours** to reduce the risk of repeated charges. Automating the billing process has saved me a lot of time and helps customers avoid running out of credits unexpectedly.

<figure class="article-diagram" tabindex="0" aria-label="Automatic top-up and payment alerts diagram">

![Each API request checks the customer's credit balance. A balance below the threshold triggers a Stripe top-up attempt. Successful top-ups add credits. Failed attempts are counted, and an email is sent after 10 failures to avoid interrupting the service.](./tiny-idp-payments.svg)

</figure>

### 5. Being available when something goes wrong

I bring my laptop with me even when I go on vacation. I also have **notifications for important emails enabled in Gmail**, so I can react quickly if something goes wrong.

Most of the time the system recovers by itself, but if it needs my help, I can simply open my laptop and check what's happening.

<figure class="article-photo">

![Me working on Tiny IDP outdoors during the summer, with my laptop and phone.](./handling-production-issues-at-the-zoo.png)

<figcaption>Handling production issues at the zoo.</figcaption>
</figure>

After three years of running Tiny IDP, I've learned that maintaining a product involves a lot of small decisions. Today, most of my maintenance time goes into updating AI models, reviewing metrics and helping customers when they have a specific problem. Being able to process **132,982 documents in a year with only a few hours of maintenance each month** is one of the things I'm most happy about with this project.
