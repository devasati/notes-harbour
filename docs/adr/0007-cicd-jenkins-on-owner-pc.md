# 0007. CI/CD: Jenkins in Docker on the owner's PC, with the PC as the Windows agent

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner

## Context

Jenkins is the CI/CD tool (ADR-0001). It needs a controller (the Jenkins server) and an agent that can build the Windows desktop installer and later sign it. Costs must stay low while the product is pre-launch.

## Decision

- **Controller:** Jenkins LTS (JDK 21) in **Docker on the owner's PC**, reachable at **http://localhost:8099** (ports 8080–8082 belong to the prototype and are avoided).
- **Configuration as code:** a custom image with a pinned **plugin list** and **Jenkins Configuration as Code (JCasC)** — admin user, security settings, the agent node and the pipeline job are all defined in `infra/jenkins/`. No manual setup wizard.
- **Agent:** the owner's **Windows PC** runs the Jenkins agent (`windows-pc`, label `windows`), connecting over **WebSocket** (no extra port). All pipeline stages run there (Node, Python, later Rust and the Tauri bundler and signing tools are native Windows tools).
- **Pipeline as code:** a declarative `Jenkinsfile` in the repo root; each roadmap step adds its stages.
- **Source:** Jenkins pulls from the private GitHub repo with a **fine-grained, read-only token** stored only in Jenkins credentials.
- **Secrets:** admin password and tokens live in git-ignored files or Jenkins credentials — never in the repository.

## Alternatives considered

| Option                                     | Why not chosen (for now)                                          |
| ------------------------------------------ | ----------------------------------------------------------------- |
| Jenkins on a small cloud VM + PC agent     | Always on, but ₹500–1,500/month before there is anything to ship. |
| Fully in the cloud with a Windows VM agent | Highest cost (Windows VMs).                                       |
| GitHub Actions                             | Owner chose Jenkins (ADR-0001).                                   |

## Consequences

- **Free**, quick to set up, and the same Windows environment as development.
- **Builds run only while the PC is on and Docker is running**; a push while the PC is off is built on the next start (polling/webhook catch-up).
- Signing certificates (Step 9) will be used from the Windows agent; protecting them is part of that step's design.
- **Revisit** (new ADR) when: releases need to be built while the PC is off, more people contribute, or the PC becomes a bottleneck → move the controller to a cloud VM, keep or replace the Windows agent.
- Runbook: `docs/runbooks/jenkins.md`.
