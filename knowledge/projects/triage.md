---
title: Triage — LLM cost autopilot
source: projects/triage.md
url: https://gettriage.dev
---

## What Triage is

Triage (gettriage.dev) is Karan Sanghvi's LLM cost autopilot: an OpenAI-compatible LLM router that sends each request to the cheapest model that can answer it well, keeping 99.3% of the strongest model's quality at 12.4% lower cost. Apps switch to Triage with two lines of code. It is Karan's main LLM project and his featured project.

## How the Triage router works

Triage's router is a logistic regression model on MiniLM embeddings that sends each prompt to the cheapest capable model. Karan Sanghvi trained it on 762 labeled prompts.

## Triage results

The router's classifier was trained on 762 labeled prompts. Triage kept 99.3% of the strongest model's quality at 12.4% lower cost. It also reached 57.4% cost savings at 92.4% quality.

## The Triage API service

Triage is an OpenAI-compatible FastAPI service with SSE streaming, retries, circuit breakers and multi-provider fallbacks, routing across providers including OpenAI and Anthropic. Karan Sanghvi moved Triage's embeddings to ONNX Runtime so the service fits in 512 MB of memory.

## The Triage dashboard

Triage has a React and TypeScript dashboard with AES-256-GCM-encrypted bring-your-own-key, so users can plug in their own provider API keys.

## Triage testing and deployment

Triage is deployed via Docker to Render and Vercel, with CI/CD on GitHub Actions, and has 2,500+ tests (pytest).

## Triage tech stack

Triage is built with Python, FastAPI, scikit-learn, ONNX Runtime, NumPy, MiniLM embeddings, React, TypeScript, Postgres, Docker, GitHub Actions, pytest, Render and Vercel.

## Who built Triage, and when

Karan Sanghvi built Triage solo, from scratch, over about three months in 2026. It is the project he is proudest of: most of his earlier work was web and mobile apps, and Triage pushed him deep into ML, AI and LLM concepts such as routing, evaluation and cost trade-offs.
