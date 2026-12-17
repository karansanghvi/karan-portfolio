---
title: LeetRadar — ML-powered LeetCode interview prep
source: projects/leetradar.md
url: https://leetradar.netlify.app
---

## What LeetRadar is

LeetRadar (leetradar.netlify.app) is Karan Sanghvi's ML-powered LeetCode interview-prep tool. It predicts patterns, difficulty and company tags across 2,932 problems and 217 companies, recommends similar problems with semantic search, and uses Gemini to explain why each pattern fits a problem.

## LeetRadar's prediction models

LeetRadar uses multi-label logistic regression to predict problem patterns (0.840 macro AUC-ROC), a Random Forest for difficulty, and models for company tags across 2,932 problems and 217 companies. Along the way LeetRadar surfaced 171 mislabeled problems.

## LeetRadar's similar-problem search

LeetRadar recommends similar practice problems using all-MiniLM-L6-v2 embeddings and cosine similarity, achieving a 59.6% top-10 hit rate, 37x better than random.

## LeetRadar's Gemini explanations

LeetRadar integrates the Gemini 2.5 LLM API to explain why each pattern fits a problem, with prompt engineering, rate limiting, retry logic and caching.

## LeetRadar tech stack

LeetRadar is built with Python, scikit-learn, Sentence-Transformers, the Gemini API, Streamlit and React, deployed on Vercel. It is live at leetradar.netlify.app.

## Who built LeetRadar, and when

Karan Sanghvi built LeetRadar in spring 2026 as an ML project at Northeastern University Seattle, in a team of three.
