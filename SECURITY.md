# Security Policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report privately through [GitHub Security Advisories](https://github.com/forumdata-collab/Swim3D/security/advisories/new).
We aim to acknowledge reports within 48 hours and to publish a fix (and advisory, where appropriate) as soon as possible.

## Scope

This repository is a static, client-side browser application (no backend, no accounts, no data collection).
Relevant reports include:

- script injection through embedded data or URL parameters
- unsafe handling of files loaded from the page
- dependencies (Three.js) with known vulnerabilities that affect this usage

## Supported versions

The `main` branch is the only supported version.
