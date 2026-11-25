# SPEC.md

# Königsforst – Website Specification

## 0. Project Overview

**Project:** Website about the Königsforst  
**Type:** Informational website / student project  
**Institution:** KISD – Köln International School of Design  
**Existing website:** https://mburschgens.github.io/Webseite/

### Purpose

The website provides visitors with an accessible and visually engaging overview of the Königsforst. It helps people discover places, plan routes, find activities and prepare for a visit.

The website should bring relevant visitor information together in one place instead of requiring visitors to search across different websites or social media platforms.

The existing GitHub Pages project is the technical foundation. Its current content and structure may be revised to match this specification.

### Design Direction

The visual direction is based on the user's supplied prototype and reference images.

The website should feel like an editorial guide to the forest: image-led, lively, inviting and easy to explore. It should combine large photographs, clear typography, concise information and interactive elements.

The design should not feel like a generic tourism website or a purely functional directory. Visual storytelling and an enjoyable browsing experience are important.

The supplied prototype is the primary reference for layout and visual hierarchy. Empty image areas and placeholders may remain where photographs or other content will be added later.

---

## 1. Gap Statement

Visitors to the Königsforst have different reasons for visiting: some want to go for a walk, others are interested in nature, family activities or particular destinations.

However, finding relevant information for planning a visit can be difficult. Information about routes, attractions, activities, nature and practical visitor details is spread across different sources or is not always easy to find.

Visitors need a central and easy-to-understand overview that helps them answer questions such as:

- Where can I go in the forest?
- Which routes are available and how long are they?
- What can I discover along the way?
- What activities or events are coming up?
- What should I know before visiting?

**Website implication:**

The website should make the Königsforst easier to explore and help visitors plan their visit. Important information should be organized into clearly recognizable sections and be accessible without requiring visitors to use social media.

Information that has not been verified must not be presented as fact. Unconfirmed details should remain clearly marked as such.

---

## 2. Main Situations / User Needs

### Situation 1 – A mother visiting with her 10-year-old daughter

A mother is exploring the Königsforst with her 10-year-old daughter. They want to take an easy, family-friendly walk and discover interesting things along the way. The child gets bored if they walk for too long without a destination.

**User quote:**

"Also es wäre schon praktisch gewesen, wenn ich gewusst hätte wie weit wir bis zum Matschloch noch gehen... Sie hat schnell keine Lust mehr wenn wir die ganze Zeit nur am gehen sind... dann hätte ich auch einen anderen Eingang oder so genommen. Außerdem gibt es Kaulquappen, als meine Tochter extra wegen denen dahin wollte waren leider alle schon weg."

**Needs:**
- Route length, estimated duration and difficulty.
- Information about starting points and forest entrances.
- Family-friendly destinations and things to discover.
- Information about distances between destinations where available.
- Seasonal information about nature observations.
- Places to take a break or have a picnic.

### Situation 2 – A returning visitor interested in nature and family activities

A man who used to live near the forest has moved away. When visiting a friend nearby, they go for a long walk through the Königsforst. He knows some of the paths from earlier visits and is interested in the forest's flora and fauna. He also remembers visiting the forest with his family and would like to discover more opportunities for children and families.

**Needs:**
- Information about local plants and animals.
- Interesting destinations and places in the forest.
- An overview of activities and guided tours.
- Useful information for both experienced visitors and people who are less familiar with the forest.

### General User Needs

The website should support different types of visitors, including:
- Walkers and hikers.
- Cyclists and horse riders.
- Families with children.
- Nature-interested visitors.
- People visiting the forest for the first time.
- Returning visitors looking for new destinations or activities.

---

## 3. Information Architecture

The website has five main areas. The navigation is consistent across all pages.

### Global Navigation

- Forest logo / homepage link.
- Language switch: EN | DE.
- Routen.
- Aktivitäten.
- Sehenswertes.
- Hinweise.

The navigation should remain visible while browsing the website.

### 3.1 Homepage

**Purpose:** Give visitors an immediate impression of the Königsforst and introduce the main things they can discover.

**Planned sections:**

1. **Hero / Introduction**
   - Large forest photograph.
   - Title: "Königsforst".
   - Short introductory text.
   - A visually prominent overview of current notices or important information, if available.

2. **Photo Gallery**
   - A selection of photographs that communicate the atmosphere and character of the forest.
   - Image areas may remain empty until suitable photographs are added.

3. **Top Attractions**
   - A horizontal carousel featuring selected destinations.
   - Images with short information.
   - Hover interaction: the image flips or changes to reveal a short description.
   - Each item links to further information.

4. **Routes Preview**
   - Short introduction to walking, cycling and horse-riding routes.
   - Horizontal carousel with three categories:
     - Walking.
     - Cycling.
     - Horse riding.
   - Each card provides a short preview and links to the Routes page.

5. **Current Activities / Events**
   - Preview of up to three current or upcoming events.
   - Events appear as horizontally structured bars or stacked entries.
   - Hover interaction reveals additional information.
   - A link leads to the Activities page.

6. **Interesting Facts**
   - Carousel with overlapping or differently sized cards.
   - The front card is visually dominant; cards behind it appear smaller.
   - Content may include facts about the forest, nature and visitor rules.

7. **FAQ**
   - Frequently asked questions presented as expandable horizontal bars.
   - Visitors can open individual questions to read their answers.

8. **Footer**
   - Forest logo and website name.
   - Attribution: "Ein studentisches Projekt der KISD".
   - Links to the main website sections.
   - Further useful information and legal links where available.

### 3.2 Routen

**Purpose:** Help visitors find a suitable route through the Königsforst.

**Page structure:**

1. Page title and short introduction.
2. Large interactive map showing available routes.
3. A legend distinguishing:
   - Walking routes.
   - Cycling routes.
   - Horse-riding routes.
4. Route sections for each route type:
   - Walking.
   - Cycling.
   - Horse riding.

**Route sections:**

Each section contains a horizontal carousel of available routes.

Visitors should be able to sort or filter routes by relevant information, such as:
- Distance.
- Elevation gain.
- Difficulty.

**Route cards should contain, where available:**
- Photograph or route map.
- Route name.
- Distance.
- Estimated duration.
- Elevation gain and loss.
- Difficulty.
- Short description.
- Starting point or entrance.
- Download option, if a verified route file is available.

Route information must only be displayed when supported by the available data. Missing information should not be replaced with invented values.

### 3.3 Aktivitäten

**Purpose:** Provide an overview of activities, events and guided experiences in and around the Königsforst.

**Page structure:**

1. Title: "Alle Veranstaltungen".
2. Short introductory text.
3. A row of three photographs.
4. Search and filter area.
5. List of matching activities and events.

**Search and filter options may include:**
- Search by keyword.
- Date or calendar selection.
- Category.
- Season or time of year.

**Event results:**

Each result should show:
- Photograph.
- Date and time.
- Event title.
- Relevant facts.
- Short description.

Clicking an event opens a larger detail view or overlay in the centre of the screen. This view should provide more detailed information about the activity.

Only verified and current event information should be presented as upcoming events. Outdated or unconfirmed dates must not be shown as current.

### 3.4 Sehenswertes

**Purpose:** Help visitors discover interesting destinations and places in the Königsforst.

**Page structure:**

1. Title: "Entdecke die besten Wald-Ausflugsziele".
2. Short introductory text.
3. Interactive map in a relatively narrow layout.
4. Map expansion control.
5. Destination overview with category filters.
6. Destination cards or list.

**Map interaction:**
- Destinations are marked on the map.
- Selecting a marker opens an information panel with details about the destination.
- Visitors can expand and collapse the map.

**Possible destination categories:**
- Gipfel.
- Hütten.
- Gewässer.
- Denkmäler.
- Weitere Orte, where applicable.

**Destination entries should contain, where available:**
- Photograph.
- Name.
- Category.
- Short description.
- Relevant visitor information.
- Route or directions link.

Clicking a destination in the list opens a larger detail view with further information.

### 3.5 Hinweise

**Purpose:** Provide practical information that helps visitors prepare for their visit and behave responsibly in the forest.

The detailed content and final layout of this page are not yet defined. The page may be developed further once the content has been reviewed.

Potential topics include:
- General forest rules.
- Wildlife: what to do when encountering animals.
- Plants and animals in the Königsforst.
- Seasonal conditions and visitor information.
- Getting there and parking.
- Dogs in the forest.
- Picnic areas and facilities.
- Accessibility and route suitability.
- Frequently asked questions.

These are potential topics, not confirmed page requirements. Their final inclusion depends on available and verified information.

### 3.6 Footer

The footer appears consistently across all pages.

It should include:
- Königsforst logo and website name.
- Student project attribution.
- Links to the main website areas.
- Useful visitor information.
- Contact or social media links, if available and relevant.
- Legal information, including imprint and privacy policy, where required.

Do not display fictional contact details or non-existent social media accounts.

---

## 4. Visitor Questions and Content Priorities

The following questions come from the initial visitor research. They should guide content decisions across the website.

The original priority order is retained as a reference for the importance of the questions. The website areas below refer to the new navigation structure.

| Priority | ID | Visitor question | Main website area |
|---:|---|---|---|
| 1 | Q02 | What should I do when I see a wild animal (e.g. a boar)? | Hinweise |
| 2 | Q12 | What plants can I find in the forest? | Hinweise |
| 3 | Q06 | How long is it bright enough in winter? | Hinweise |
| 4 | Q07 | Where can I take a break or have a picnic? | Sehenswertes / Hinweise |
| 5 | Q09 | What should I see with my child? How can I plan my visit? | Sehenswertes / Routen |
| 6 | Q10 | What should I know about visiting with a dog? | Hinweise |
| 7 | Q11 | What is the weather like in the forest (muddy, cold, windy)? | Hinweise |
| 8 | Q14 | How do I get there (car, parking, public transport, etc.)? | Hinweise |
| 9 | Q15 | Are there restaurants or toilets nearby? | Hinweise |
| 10 | Q03 | What activities can I do in the forest? | Aktivitäten |
| 11 | Q08 | What can I discover? What are interesting places / destinations? | Sehenswertes |
| 12 | Q13 | Where can I enter the forest? | Hinweise / Routen |
| 13 | Q16 | What are the general rules? | Hinweise |
| 14 | Q18 | What can I do in the forest? | Homepage / Aktivitäten |
| 15 | Q19 | What do I need to know before visiting? | Hinweise |
| 16 | Q01 | Are there any wild animals I should know about? | Hinweise |
| 17 | Q04 | Which paths are available? How difficult and long are they? | Routen |
| 18 | Q05 | Which cycling routes are available? | Routen |
| 19 | Q17 | Is the path suitable for someone with limited mobility? | Routen / Hinweise |

**Note:** Q01 and Q02 are related but distinct. Q01 introduces animals visitors may encounter; Q02 explains how to behave when encountering wildlife.

The questions should not necessarily appear as a numbered list on the website. They are a content-planning tool. Answers can be distributed across relevant pages and linked contextually.

---

## 5. Content and Data Requirements

`FACTS.md` is the central content and information source for the website.

It contains the collected material for topics such as:
- General information about the Königsforst.
- Routes.
- Attractions and destinations.
- Activities and events.
- Nature and wildlife.
- Practical visitor information.

### Data quality rules

1. Do not invent facts, dates, route details, opening hours, prices, addresses or facilities.
2. Use information from `FACTS.md` only where it supports the relevant content.
3. If information is missing or uncertain, mark it internally as "not confirmed yet" rather than presenting it as fact.
4. Distinguish between permanent information and seasonal or time-sensitive information.
5. Do not display expired events as upcoming events.
6. Seasonal nature observations, such as tadpoles, must not be presented as guaranteed year-round experiences.
7. Where possible, time-sensitive information should include a last-checked date.
8. Keep terminology consistent across navigation, maps, filters and route cards.
9. Do not use prototype placeholder values as factual content.
10. Do not turn example text or visual placeholders into real website information.

### Content presentation

- Use concise, easy-to-scan text.
- Prefer clear headings and short descriptions.
- Avoid long blocks of text where a list or structured card would be clearer.
- Use photographs to create atmosphere and help visitors recognize places.
- Empty image placeholders are acceptable during development.

---

## 6. Visual and Interaction Requirements

The supplied prototype is the main visual reference.

### General layout

- Consistent navigation across all pages.
- Clear typographic hierarchy.
- Large and expressive photographs.
- Generous spacing between sections.
- A visually engaging editorial layout.
- Consistent card and section styling.
- Responsive behavior across desktop, tablet and mobile.

### Interactive elements

The following interactions are part of the intended design:

- Horizontal carousels.
- Hover effects on attraction cards.
- Hover effects on event entries.
- Expandable FAQ bars.
- Interactive maps and map markers.
- Expandable destination and event detail views.
- Sorting and filtering of routes and activities.
- Language switch.

Interactions must remain usable on touch devices. Hover must never be the only way to access important information.

Where an interactive feature cannot be implemented reliably with the available data or technology, provide a simpler usable alternative rather than a non-functional control.

---

## 7. Accessibility and Usability

Accessibility is an important design and implementation goal. The website should aim for WCAG 2.2 Level AA where practical.

Requirements:
- Semantic HTML and meaningful heading structure.
- Keyboard navigation for all important interactions.
- Clearly visible focus indicators.
- Appropriate alternative text for meaningful images.
- Empty alt text for decorative images.
- Sufficient text and interface contrast.
- Do not rely on colour alone to distinguish route types or communicate information.
- Responsive layouts and touch-friendly controls.
- Clear labels for buttons, links, maps and form controls.
- Understandable language and consistent terminology.
- Respect reduced-motion preferences.
- Do not convey essential information exclusively through animation or hover effects.
- Provide a text-based alternative to interactive maps, including relevant route and destination information.
- Ensure content remains readable when zoomed in.

---

## 8. Acceptance Criteria

The website is considered successful when the following criteria are met:

### AC01 – Clear orientation

Visitors can identify the website as an information and discovery guide for the Königsforst within a few seconds of opening the homepage.

### AC02 – Navigation

The five main areas – Homepage, Routen, Aktivitäten, Sehenswertes and Hinweise – are clearly accessible through the global navigation.

### AC03 – Homepage structure

The homepage follows the visual structure of the supplied prototype: forest introduction, photographs, featured destinations, route previews, activities or events, interesting facts, FAQ and footer.

### AC04 – Route information

Visitors can distinguish between walking, cycling and horse-riding routes. Route cards display relevant information such as distance, duration and difficulty wherever verified data is available.

### AC05 – Discovering destinations

Visitors can explore destinations through the Sehenswertes page, using the map and/or the destination list. Important information is also accessible without relying exclusively on the map.

### AC06 – Activities and events

Visitors can browse available activities and events. Event details are accessible through the corresponding entry. Expired or unconfirmed events are not presented as current.

### AC07 – Practical visitor information

The Hinweise page provides a clearly structured place for practical information, forest rules and frequently asked questions as verified content becomes available.

### AC08 – Responsive layout

At a viewport width of approximately 360 px, the website has no horizontal scrolling or clipped content. Navigation, cards, text and interactive controls remain usable.

### AC09 – Desktop layout

At viewport widths of approximately 1366–1440 px, the website uses the available space effectively and maintains a clear visual hierarchy.

### AC10 – Accessibility

Core content and interactions can be accessed using a keyboard. Focus indicators are visible, images have appropriate alternative text, and interactive features provide usable alternatives where necessary.

### AC11 – Content reliability

No unsupported facts, invented route details, fictional events or unverified visitor facilities are presented as confirmed information.

---

## 9. Out of Scope / Open Decisions

The following aspects are not fully defined yet and should not be invented during implementation:

- Final content and layout of the Hinweise page.
- Complete English translations.
- Final selection and editing of photographs.
- Exact map provider and technical implementation.
- Which routes can be displayed on the map with reliable geographic data.
- Which route files can be offered for download.
- Final content and answers for all FAQs.
- Whether all proposed filters and sorting options can be supported by the available data.

These decisions can be made during the design and development process.
