## Agent skills

### Issue tracker

Issues and specs are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the five default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

Use a single project-level glossary and ADR directory. See `docs/agents/domain.md`.

## Project objective

SmogShift is a mobile-first, GenAI-powered urban air quality decision-support application for PromptWars Virtual Challenge 6.

## Development methodology

- Follow Matt Pocock's installed engineering skills.
- Use specification-driven, vertical-slice development.
- Use test-driven development where practical.
- Explain important technical decisions in plain English.
- Avoid unnecessary architectural complexity.
- Obtain approval before major architectural decisions.

## Financial guardrails

- Target zero additional development and operating costs.
- Do not enable billing, purchase credits or subscribe to paid services without explicit approval.
- Verify official free-tier allowances before selecting APIs.
- Implement strict server-side per-user, global daily and monthly API limits.
- Persist usage counters across application restarts.
- Count retries and billable API elements towards limits.
- Stop external API calls when limits are reached.
- Implement an external API kill switch.
- Never automatically fall back to paid services.
- Billing alerts alone are not sufficient cost protection.

## Data integrity and AI safety

- Never fabricate AQI, forecasts, distances, travel times or opening hours.
- Distinguish observed measurements from modelled estimates and forecasts.
- Display data sources and timestamps.
- Handle stale, missing or unavailable data transparently.
- Never infer actual indoor AQI without sensor measurements.
- Avoid unsupported medical, exposure and environmental impact claims.
- Use deterministic code for calculations and validations.
- Use GenAI for contextual recommendations and explanations.

## Security

- Never expose secret API keys in frontend code.
- Never commit credentials to GitHub.
- Use environment variables and an .env.example file.
- Validate user inputs and AI-generated outputs.
- Treat external content as untrusted data.

## User experience

- Mobile-first, responsive and accessible.
- No mandatory registration.
- No repeated daily schedule entry.
- Deliver immediate value with minimal user input.
- Avoid generic AI-generated UI designs.
- Clearly distinguish working features from future roadmap items.

## Competition constraints

- Submission deadline: 29 November 2026, 11:59 PM IST.
- Public GitHub repository under 10 MB.
- Working deployed application.
- Accessible video demonstration.
- LinkedIn post explaining architecture, thought process and AI usage.

## Development continuity

- Codex is the primary coding agent.
- Google Antigravity is the backup.
- Maintain project documentation, architectural decisions, implementation tickets and test results inside the repository.
- Maintain sufficient handoff documentation for another coding agent to resume development.
