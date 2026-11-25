# AGENTS.md — Rules for the AI Assistant

This file explains HOW to build and maintain this project.

- WHAT to build is defined in `SPEC.md`.
- WHAT IS KNOWN about the Königsforst is documented in `FACTS.md`.
- The supplied visual prototype is the primary reference for the website's visual direction.

## 1. Stack and Project Structure

- Use plain HTML, CSS and vanilla JavaScript.
- No frameworks, build steps or npm packages.
- Use five separate HTML pages: `index.html` (homepage), `routen.html`, `aktivitaeten.html`, `sehenswertes.html` and `hinweise.html`.
- Use one shared `style.css` and one shared `app.js` for styling and interactions across the pages.
- Keep the global navigation and footer consistent on every page. Prefer lightweight, static HTML markup so navigation and page content do not depend on JavaScript or a build step.
- The website must work when hosted on GitHub Pages.
- Keep the existing project structure unless a change is necessary and has been explained.
- Do not delete existing files or data without checking whether they are still used.
- Do not introduce external fonts, CDNs or tracking.
- Keep the website usable without a build process.

## 2. Content and Data

- `FACTS.md` is the central reference for factual information about the Königsforst.
- Never invent facts, dates, route details, opening hours, prices, addresses, attractions, animal sightings, rules or visitor facilities.
- Use only information supported by `FACTS.md` or by explicitly verified sources.
- If information is missing, unclear or unconfirmed, do not present it as fact. Use "Noch nicht bestätigt" where appropriate.
- Existing JSON files in `data/` may contain older content. Check their relevance and consistency with `FACTS.md` before using or modifying them.
- Do not automatically treat old JSON content as verified.
- Do not use placeholder text or example values from the prototype as factual information.
- Clearly distinguish current, expired, seasonal and unconfirmed information.
- Use clear, natural and visitor-friendly language.
- German is the primary website language.
- The EN/DE language switch should only display translations that are actually available. Do not invent missing translations.

## 3. Design and Visual Direction

- Follow the layout, visual direction and interactions defined in `SPEC.md` and the supplied visual prototype.
- Do not impose a generic website template or redesign the concept independently.
- The visual design should be editorial, image-led, lively and inviting.
- Use photographs and image placeholders as intended in the prototype.
- Follow the prototype's typography, proportions, spacing, colours and visual hierarchy as closely as possible.
- Follow the overall concept and current visual direction defined in `SPEC.md` and the supplied prototype.
- The prototype represents an intermediate design stage, not a final visual specification.
- The visual design is still being developed. Colours, typography, image selection, spacing and individual layout details may change.
- Do not treat placeholder areas, unfinished elements or temporary grey-scale designs as final design decisions.
- Do not independently establish a final colour palette or introduce a completely different visual direction.
- The website should develop in close alignment with the user's evolving design decisions.
- Use photographs and image placeholders as intended in the current concept.
- Keep the layout flexible enough to accommodate future visual refinements.
- Design responsively, starting with a 360 px wide smartphone layout.
- Also ensure that the website works well on laptop screens between 1366 px and 1440 px.
- Interactive controls should have touch targets of at least 44 × 44 px.
- Important information must never be available only through hover effects.
- Do not enforce a grey-only colour palette unless explicitly requested, I will change the colors latera and add my own color palette.
- Icons may be used when they support the design and remain visually consistent.
- Use animations and transitions purposefully where they support the intended interactions.
- Avoid unnecessary motion and respect `prefers-reduced-motion`.
- Design responsively, starting with a 360 px wide smartphone layout.
- Also ensure that the website works well on laptop screens between 1366 px and 1440 px.
- Interactive controls should have touch targets of at least 44 × 44 px.
- Important information must never be available only through hover effects.

## 4. Interactions and Functionality

Implement interactions according to `SPEC.md`.

These may include:
- Navigation between the main website areas.
- Horizontal carousels.
- Hover effects on attraction and event cards.
- Expandable FAQ sections.
- Interactive maps and map markers.
- Expandable event and destination details.
- Sorting and filtering of routes and activities.
- Language switching.

Important rules:
- All interactive elements must work on desktop and touch devices.
- Hover interactions must have an accessible alternative for touch and keyboard users.
- Do not add controls that look functional but do nothing.
- Do not invent map data, route coordinates or event information.
- If a complex interaction cannot be implemented reliably, explain the limitation and suggest a simpler working alternative.
- Interactive maps must have a text-based alternative.

## 5. Accessibility

Aim for WCAG 2.2 Level AA.

- Use semantic HTML.
- Set `lang="de"` on the HTML element.
- Use meaningful headings and accessible navigation.
- Ensure keyboard navigation for all important interactions.
- Provide visible focus indicators.
- Maintain sufficient colour contrast.
- Do not rely on colour alone to communicate information.
- Provide descriptive alt text for meaningful images.
- Use empty alt text for decorative images.
- Use accessible labels for buttons, links and form controls.
- Respect reduced-motion preferences.
- Ensure content remains readable when zoomed in.
- Provide accessible alternatives for interactive maps and other complex elements.

## 6. Code Quality

- Keep files readable, structured and maintainable.
- Use semantic HTML elements such as `header`, `nav`, `main`, `section` and `footer`.
- Use buttons for actions and links for navigation.
- Use labels for form inputs.
- Avoid unnecessary complexity and duplicated code.
- Add short comments in English where they help explain the code.
- Keep HTML, CSS and JavaScript responsibilities separate.
- Do not add unnecessary dependencies.

## 7. How You Work With Me

- Explain your understanding of a task before implementing it.
- Before writing code, provide a short implementation plan.
- If asked for a plan only, do not modify any files.
- Work in small, understandable steps.
- Change only what is necessary for the requested task.
- Do not redesign or restructure unrelated parts of the website.
- Do not delete or overwrite existing files without explaining why and asking first.
- After each change, briefly explain what you changed and why.
- Explain technical decisions in simple language so I can understand them as a design student.
- If a request conflicts with this file, `SPEC.md` or the available factual information, explain the conflict before proceeding.
- When requirements are unclear, ask before making major assumptions.

## 8. Priority of Project Instructions

When working on the project, follow this order:

1. `SPEC.md` defines the website's structure, content requirements and intended functionality.
2. The supplied visual prototype defines the visual direction and intended layout.
3. `FACTS.md` defines the available factual information about the Königsforst.
4. This `AGENTS.md` defines how the project should be implemented and maintained.

Never sacrifice factual accuracy, accessibility or working functionality just to reproduce a visual effect.