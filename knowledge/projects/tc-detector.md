---
title: TC Detector — Technical Credit detection for Java microservices
source: projects/tc-detector.md
url: https://github.com/Vatsalya2003/Tc_Detector
---

## What TC Detector is

TC Detector is an open-source command-line tool that detects Technical Credit (beneficial architecture patterns) in Java microservice repositories. It combines rule-based detection with Claude verification.

## What TC Detector looks for

TC Detector scans Java source, YAML, OpenAPI, .proto and .avsc files for 12 Technical Credit patterns across 6 categories: observability, API stability, modularity, automation, abstraction and configurability. Examples include distributed tracing, versioned API contracts, circuit breakers, API gateways, externalized configuration and feature flags.

## How TC Detector works

TC Detector's detection rules are built on tree-sitter: they parse the source files and flag candidate patterns. A Claude stage then confirms or rejects each candidate and explains its benefit as structured JSON. Separately, PyDriller reads the repository's git history to add context such as file age, commits and contributors; PyDriller is not part of the detection rules.

## How TC Detector is evaluated

TC Detector is evaluated against hand-labelled ground truth on two pinned repositories, Spring PetClinic Microservices and a course Spring Boot system. The evaluation measures precision and recall per pattern and compares API cost across a rules prefilter versus sending everything to the model, a smaller versus a mid-size model, and caching.

## TC Detector tech stack

TC Detector is built with Python, the Claude API (Anthropic SDK), tree-sitter (detection rules), PyDriller (git history context), pytest and GitHub Actions.

## Karan Sanghvi's role on TC Detector

TC Detector was built by a team of four, and each member owned different pattern categories. Karan Sanghvi owned one category, abstraction and configuration (gateway and anti-corruption layer, externalized configuration and feature flags): he wrote the detection rules and the Claude prompt tuning for that category only. His three teammates owned the other categories and their rules. Beyond his category, Karan designed the ground-truth label format and labelling guidelines, pinned the target repositories to fixed commits for reproducibility, set up GitHub Actions CI, and was scrum master for Sprint 2.

## Who built TC Detector, and when

Karan Sanghvi built TC Detector with a team of four as a group research project at Northeastern University in November and December 2026. The results are feeding a workshop paper.
