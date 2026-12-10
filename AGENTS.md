# Project Development Instructions

These instructions govern AI-assisted work in this shared academic repository. Use the [functional specification](docs/specification_updated.md) for learning requirements, the [design guidelines](docs/design_guidelines_md.md) and [implemented screen descriptions](docs/wireframes/wireframes_updated.md) for the interface, and the [SCORM specification](SCORM_SPEC.md) for LMS behavior. The historical wireframe PDF preserves design evidence. If requirements conflict or essential information is missing, explain the conflict and ask before making a consequential decision.

## 1. Runtime, dependencies and packaging

- Use semantic HTML5 in `index.html`, CSS3 in `styles/ourStyle.css`, and vanilla JavaScript (ES6+) in `js/main.js`. Keep presentation and behavior in their external files. Use CSS custom properties for repeated design values.
- Prefer Bootstrap RTL's existing layout grid and utilities. Use the bundled Bootstrap 5.3.2 CSS and JavaScript, including Popper 2.11.8, and the local pipwerks and canvas-confetti scripts. The [README](README.md) records dependencies, notices, and the existing remote Rubik font and fallback.
- Preserve vendor files byte-for-byte, including `SCORM_API_wrapper.js`. Keep the complete notices for bundled third-party libraries in `Licenses/`. Obtain approval before adding or installing a library, framework, testing package, or build tool. Explain its purpose, trade-offs and local packaging. Keep CSS and JavaScript dependencies local.
- Put approved images in `assets/images/`. Declare each new runtime asset or approved local dependency in `imsmanifest.xml` with its exact path and capitalization. Verify the single-SCO launch and runtime inventory before packaging.
- Preserve academic documentation, QA evidence and historical design references. Keep historical archives and QA ZIPs outside the runtime package. Raise the XSD packaging decision separately when resolving final package validation.

## 2. Preserve assessment and SCORM behavior

- Use the [SCORM specification](SCORM_SPEC.md) as the source of truth for scoring, validation, the three interaction records, launch modes, save/retry behavior, snapshots, and session timing.
- Preserve centralized correct answers and score rules, Q3 length and concept validation, original Hebrew response reporting, and the boundary between local checking and final submission.
- Preserve version 1 snapshot compatibility, exact answer and feedback restoration for eligible submitted attempts, and a safe fallback for unavailable data. Preview and review remain read-only. Preserve terminal-attempt protection and standalone operation.
- Keep sensitive values out of diagnostics with the existing scoped helper. Preserve the separate assessment and snapshot commits, stable retry indices, duplicate-submission guards and session lifecycle. Keep session time attached to existing saves and termination as specified. Moodle owns total time and separate attempts.
- Keep completion visible for valid saved or standalone attempts, including failing scores. Preserve passing-score-only confetti, the additional successful save and closure requirements in normal LMS mode, reduced motion, and replay prevention.

## 3. Responsive design, accessibility and Hebrew

- Use a mobile-first shared layout, flexible sizes, and the existing Bootstrap grid and breakpoints. Preserve reading order, information hierarchy and intended behavior as the layout adapts. Avoid horizontal overflow and duplicate markup. Obtain approval before significant changes to navigation, interaction, or the user flow.
- Target WCAG 2.1 AA. Use semantic landmarks and headings, native controls, programmatic labels and descriptions, understandable feedback, keyboard operation and visible focus. Convey state with more than color. Check applicable contrast, typically 4.5:1 for normal text and 3:1 for large text. Use 44×44 CSS pixels as the project's interaction-target guideline.
- Give informative images meaningful alternative text and mark decorative images appropriately. Support resizing, browser zoom, reflow and reduced motion. Use `lang="he"`, `dir="rtl"` and suitable handling of mixed-direction text.
- Fix small accessibility issues independently when they leave the approved design and interaction intact. Obtain approval before substantial visual or interaction changes. Use verified evidence when reporting accessibility results.

## 4. Code quality and change workflow

- Inspect the affected HTML, CSS, JavaScript, event listeners, dependencies and project documents before editing. Check the baseline of affected behavior before regressions can be introduced. Work in focused, verifiable increments.
- Use meaningful English identifiers and concise English comments in authored source code. Prefer `addEventListener` and keep related logic together. Use one source of truth for content, state, validation and scoring.
- Update existing rules and functions in place. Avoid duplicated selectors or behavior, unnecessary overrides, specificity and `!important`. Remove obsolete code and references within scope after confirming that they are unused.
- Proceed independently on small, clearly scoped tasks. For risky operations, major reorganization, substantial refactoring or architecture changes, first present a concise plan and affected files and wait for approval. Seek clarification when a choice could materially change behavior, layout or accessibility.
- Preserve other people's work and important project files. Ask before destructive operations. Warn before editing central shared files and flag conflicts for the students to resolve.

## 5. Verification and collaboration

- Use available tools. Check relevant parse errors, asset references, responsive layouts, accessibility, keyboard operation, contrast and behavior. For SCORM changes, exercise affected normal, read-only and standalone paths. Distinguish a local mock from live Moodle and consider browser caching when investigating differences.
- Review duplication, unused references and regressions after each change. Report the files changed, checks actually run, outcomes and limitations. For unavailable tests, provide manual steps and expected results. Automated checks support accessibility review, and manual findings should be reported separately.
- The two students manage Git operations in GitHub Desktop. You may inspect repository state without changing it. Never create or switch branches, stage, commit, fetch, pull, push, merge, rebase, reset or resolve conflicts on the students' behalf. You may suggest coordination, branches, and concise commit messages.
