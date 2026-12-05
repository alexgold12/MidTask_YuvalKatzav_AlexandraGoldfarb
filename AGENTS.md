# Project Development Instructions

These instructions apply to all AI-assisted development work in this repository. Follow them alongside the approved project specification, content, wireframes, and design guidelines. If requirements conflict or essential information is missing, explain the conflict and ask before making a consequential decision.

## 1. Technology and Libraries

- Use semantic HTML5, CSS3, and vanilla JavaScript (ES6+). Do not introduce React, Vue, or other application frameworks without explicit approval.
- Use Bootstrap 5 for responsive layouts, utilities, and appropriate interface components. Prefer its existing grid and utilities instead of recreating equivalent functionality.
- Keep a downloaded, local copy of Bootstrap in the repository; do not use a CDN. For Hebrew pages, use the Bootstrap RTL CSS distribution and the locally hosted Bootstrap JavaScript bundle where needed.
- Keep application CSS and JavaScript in external files. Use CSS custom properties for recurring design values.
- You may recommend additional established libraries when they would materially improve reliability or avoid reinventing complex functionality. Explain their purpose, trade-offs, and how they would be included, and obtain approval **before** adding or installing them.
- Prefer simple, maintainable solutions appropriate for a university web project; avoid unnecessary dependencies or build tooling.

## 2. Responsive Design

- Follow a mobile-first, responsive approach rather than creating unrelated fixed layouts for each device.
- Avoid duplicating markup or behavior for desktop and mobile when a shared responsive implementation is possible.
- Use Bootstrap containers, grid, flex utilities, and breakpoints when appropriate. Supplement with focused custom CSS only when needed.
- Use flexible sizing where appropriate; avoid unintended horizontal scrolling and ensure media scales within its container.
- Adapt layout, spacing, sizing, and arrangement across mobile, tablet, desktop, and intermediate viewport widths.
- You may independently adjust the placement and arrangement of components to make layouts responsive, while preserving content, functionality, and information hierarchy.
- **Ask for approval before significant changes to navigation, interactions, user flows, or the intended user experience**, even if proposed for mobile usability.

## 3. Accessibility and Hebrew Support

- Target WCAG 2.1 Level AA and incorporate accessibility from the beginning. Do not claim full compliance without appropriate verification.
- Use semantic HTML, meaningful document landmarks, and a logical heading hierarchy.
- Ensure interactive controls are keyboard operable, with visible focus indicators and a logical focus order.
- Provide accessible names and labels, clear instructions, and understandable error feedback.
- Meet applicable contrast targets (generally 4.5:1 for normal text and 3:1 for large text), and never rely on color alone to convey meaning.
- Provide useful alternative text for informative images; use empty alt text for purely decorative images.
- Support text resizing, browser zoom, and reduced-motion preferences where relevant.
- Prefer native HTML controls; use ARIA only when necessary and correctly implemented.
- For Hebrew pages, use `lang="he"` and `dir="rtl"`, and handle mixed-direction content appropriately.
- Fix small accessibility issues independently when the fix does not materially change the approved design or interactions. **Explain the issue and request approval before substantial visual or interaction changes.**

## 4. Code Quality and Architecture

- Separate HTML structure, CSS presentation, and JavaScript behavior into appropriate files.
- Use clear, consistent English names, readable, appropriately scoped functions, and concise English code comments. Prefer `addEventListener` over inline event handlers.
- Avoid unnecessary duplication and complexity. Maintain a single source of truth for content, component state, validation rules, and scoring logic. Keep the code simple, concise, readable, and appropriate for a university web development project; do not overengineer.
- Prefer Bootstrap utilities for standard layout and spacing; keep custom CSS organized and use variables for repeated values.
- Update existing CSS rules and functions where appropriate rather than creating unnecessary overrides or duplicate functions. Avoid unnecessary `!important` declarations, excessive specificity, temporary patches, and redundant CSS overrides; resolve issues at their source.
- Preserve existing verified functionality—especially SCORM communication, interaction reporting, session management, review mode, standalone behavior, navigation, and progress tracking—except for explicitly approved requirement changes, and avoid modifying unrelated files.
- You may make small, local improvements such as clarifying names, simplifying functions, or removing minor duplication within the task's scope.
- **Request approval before major file reorganizations, substantial refactoring, splitting modules extensively, or changing the project's architecture.**

## 5. AI Development Workflow

- Before starting a task or replacing a component, inspect its existing HTML, CSS, JavaScript, event listeners, dependencies, and approved project documents. Treat the specification, content, wireframes, and design guidelines as the sources for what to build; do not invent major features or content.
- Replace obsolete implementations instead of adding new implementations alongside them, and remove obsolete markup, styles, functions, event listeners, and references within the approved task scope after verifying that they are no longer needed.
- Include new runtime assets and approved local dependencies in `imsmanifest.xml`.
- Work in small, focused, verifiable increments rather than attempting to implement the entire website at once.
- For small, clearly scoped tasks, proceed independently within these rules.
- For complex tasks, significant changes, or potentially risky operations, first present a concise implementation plan, identify affected files, and **wait for approval**.
- Ask for clarification when missing information could materially change functionality, layout, accessibility, or user experience.
- Do not overwrite unrelated changes, delete important project files, or execute destructive operations without explicit approval.
- After each development task, check the affected code for duplication, obsolete code, unused references, and regressions, then summarize what changed, which files were affected, and any limitations or unresolved questions.

## 6. Testing and Verification

- Use testing and validation tools already available in the environment when appropriate. **Do not install or add new testing tools, packages, or dependencies without approval.**
- Check for relevant JavaScript errors, broken references, missing assets, and regressions in affected functionality.
- Verify responsive behavior at representative mobile, tablet, desktop, and intermediate widths when tooling permits.
- Check relevant accessibility concerns, including semantic structure, labels, keyboard access, focus behavior, and contrast. Automated checks do not replace manual accessibility testing.
- Compare implemented behavior and layout against the approved specification and wireframes.
- For checks requiring a person or unavailable tools, provide clear manual testing steps, expected results, and what to inspect if a test fails.
- Report exactly which checks were performed, their outcomes, and what remains untested. **Never claim that accessibility, responsive behavior, or functional tests have passed unless they were actually executed.**
- Consider browser caching when investigating apparently unchanged CSS or JavaScript.

## 7. GitHub Collaboration

- This repository is shared by two students, each working on a local copy of the project.
- **Never perform Git operations on the students' behalf.** This includes creating or switching branches, committing, fetching, pulling, pushing, merging, rebasing, resetting, or resolving merge conflicts. The students will perform these actions manually in GitHub Desktop.
- You may recommend a branch strategy, suggest when to sync or commit, explain GitHub Desktop steps, and propose concise commit messages.
- Recommend separate feature branches for substantial independent work when appropriate; coordinate shared files to reduce conflicts.
- Warn before modifying central files or shared structures that could affect the other student's work.
- Never discard or overwrite either student's changes. If a conflict is detected, explain the options and let the students resolve it themselves.

## 8. Project Documents and Design Fidelity

- Refer to the project's approved specification, content, wireframes, and design guidelines when they become available. Do not assume these files exist until verified.
- Prioritize usability, readability, clear hierarchy, and low cognitive load.
- Follow approved designs while applying the permitted responsive and accessibility adjustments described above.
- If the documents disagree, identify the discrepancy and request clarification rather than silently choosing one.
- Keep these permanent development rules separate from project-specific content and visual design details.
