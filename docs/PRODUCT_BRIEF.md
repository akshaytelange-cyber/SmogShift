# SmogShift

For the confirmed Mumbai prototype scope and refinements agreed after feasibility review, read [MVP_DECISIONS.md](MVP_DECISIONS.md) before writing specifications or implementing features. It records accepted decisions separately from provider assumptions requiring live testing.

Tagline: Better decisions. Cleaner surroundings.

## Problem statement

Build a GenAI-powered assistant that helps Indian families and communities navigate urban air pollution through low-emission daily routines, indoor air quality improvement and sustainable alternatives with explanations of their impact.

## Product vision

Existing air quality applications tell users how polluted their surroundings are. SmogShift helps users decide what to do about it.

## Product principles

- Deliver immediate value with minimal user input.
- Give users a compelling reason to return.
- Do not require users to maintain daily schedules.
- No mandatory registration.
- Prioritise practical actions over generic information.
- Target zero additional operating costs.

## Feature 1: Smart Outdoor Activity Planner

Help users decide where and when to perform outdoor activities.

- Detect the user's location with permission or allow manual location selection.
- Support walking, jogging, children's outdoor play, sports and family outings.
- Discover relevant nearby destinations.
- Display current AQI, distance, estimated travel time and opening and closing hours.
- Identify comparatively better time windows using hourly air quality forecasts where available.
- Compare destinations based on air quality, accessibility, travel effort and sustainability.
- Use GenAI to explain recommendations and trade-offs.
- Recommend indoor alternatives or postponement when appropriate.
- Redirect users to Google Maps for navigation instead of building a navigation engine.
- Never recommend a distant destination solely because its AQI is lower.
- Clearly communicate uncertainty and missing data.

## Feature 2: Smart Home Air Advisor

Provide contextual and practical indoor air quality recommendations.

Support the following household activities:

- Home ventilation.
- Cooking.
- Cleaning.
- Air purifier operation.
- General indoor pollution reduction.

Personalise recommendations based on outdoor air quality, selected activity, household sensitivities and available equipment.

Prioritise zero-cost and low-cost interventions.

Explain why each recommendation is useful.

Never claim to know actual indoor AQI without sensor measurements.

## Feature 3: Community Clean Air Assistant

Help residents and residential society administrators address local pollution sources.

Support the following initial scenarios:

- Construction dust.
- Open waste burning.
- Unnecessary vehicle idling.
- Dust from common-area cleaning.

For each scenario:

- Understand the user's circumstances.
- Recommend practical sustainable alternatives.
- Explain the environmental impact.
- Suggest actionable interventions.
- Generate an editable advisory that users can copy and share with society management.

Do not automatically send messages or submit complaints.

## Future roadmap — not part of the MVP

- Pollution-aware navigation.
- Personalised daily alerts.
- Smart daily routines.
- Advanced environmental impact tracking.

These may appear in a small Coming Soon section but must not be presented as working features.

## Success criteria

- All three core features are functional.
- Users receive actionable recommendations with minimal input.
- Real environmental data is used.
- Generative AI provides meaningful contextual recommendations.
- Sustainable alternatives and their impacts are explained.
- Strict API cost controls are enforced.
- The application is mobile-friendly and accessible.
- All mandatory PromptWars submission requirements are satisfied.

## Unresolved technical decisions

Status update: this is the original research checklist. The technology stack, deployment direction, persistent-limit store and conditional provider approach are now approved in MVP_DECISIONS.md; all three detailed UX journeys are approved in design/FEATURE_JOURNEYS.md. API_RESEARCH.md records account verification and remaining live integration gates. Only unresolved capabilities, policy details and implementation verification remain open; the list below does not reopen approved choices.

- External API selection and free-tier eligibility.
- Air quality data coverage and forecast availability.
- Places and travel-time data providers.
- Technology stack.
- Hosting provider.
- Persistent rate-limit storage.
- Detailed user interface design.

These decisions must be researched and approved before implementation.
