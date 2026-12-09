/**
 * המרכז הישראלי לכלבי נחייה — יחידת למידה "מגדירים מטרה לאימון יומי"
 * קובץ התנהגות ראשי (Vanilla JavaScript ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
    initScormSession();
    initScrollProgress();
    initNavigation();
    initMiloTopics();
    initMiniActivity();
    initAssessment();
});

/**
 * עדכון מד ההתקדמות האופקי בסרגל העליון בהתאם לאחוז הגלילה בעמוד
 */
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    let ticking = false;

    function updateProgress() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

        progressBar.style.width = `${scrollPercent}%`;
        progressBar.setAttribute('aria-valuenow', Math.round(scrollPercent));
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
}

function initNavigation() {
    const header = document.getElementById('site-header');
    const menu = document.getElementById('navbarMainContent');
    const toggle = header.querySelector('.navbar-toggler');
    const navLinks = header.querySelectorAll('.navbar-nav .nav-link');
    const sections = [...document.querySelectorAll('main > section[id]')];
    const scrollingElement = document.scrollingElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const collapse = window.bootstrap?.Collapse.getOrCreateInstance(menu, { toggle: false });
    let pendingNavigation = null;

    function isMobileMenuOpen() {
        return toggle.getClientRects().length > 0 &&
            (menu.classList.contains('show') || menu.classList.contains('collapsing'));
    }

    function navigationInset() {
        const scrollPadding = parseFloat(getComputedStyle(scrollingElement).scrollPaddingTop) || 0;
        return Math.max(header.getBoundingClientRect().bottom, scrollPadding);
    }

    function highlightCurrentSection() {
        if (isMobileMenuOpen()) return;

        const visibleSections = sections.filter(section => section.getClientRects().length > 0);
        const inset = navigationInset();
        const { scrollTop, scrollHeight, clientHeight } = scrollingElement;
        // At the scroll limit, the last section may never reach the header.
        const atBottom = scrollTop > 0 && scrollHeight - clientHeight - scrollTop <= 1;
        const current = atBottom ? visibleSections.at(-1) :
            visibleSections.findLast(section => section.getBoundingClientRect().top <= inset + 1) ??
            visibleSections[0];

        navLinks.forEach(link => {
            const isCurrent = link.hash === `#${current?.id}`;
            link.classList.toggle('active', isCurrent);
            if (isCurrent) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function navigate({ target, hash }) {
        if (hash && window.location.hash !== hash) window.history.pushState(null, '', hash);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        window.scrollTo({
            top: window.scrollY + target.getBoundingClientRect().top - navigationInset(),
            behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });
    }

    document.addEventListener('click', event => {
        const link = event.target.closest('#site-header a[href^="#"], #hero-cta-btn, #assessment-summary-link');
        if (!link || event.defaultPrevented || event.button !== 0 ||
            event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        const target = document.getElementById(link.hash.slice(1));
        if (!target?.getClientRects().length) return;

        event.preventDefault();
        const navigation = { target, hash: link.id === 'hero-cta-btn' ? '' : link.hash };
        if (collapse && isMobileMenuOpen()) {
            // The expanded menu changes both the header height and the destination position.
            pendingNavigation = navigation;
            collapse.hide();
        } else {
            pendingNavigation = null;
            navigate(navigation);
        }
    });

    menu.addEventListener('shown.bs.collapse', () => {
        if (pendingNavigation) collapse.hide();
    });
    menu.addEventListener('hidden.bs.collapse', () => {
        if (pendingNavigation) {
            const navigation = pendingNavigation;
            pendingNavigation = null;
            navigate(navigation);
        }
        highlightCurrentSection();
    });
    window.addEventListener('scroll', highlightCurrentSection, { passive: true });
    window.addEventListener('resize', highlightCurrentSection, { passive: true });
    highlightCurrentSection();
}

/**
 * בחירה אינטראקטיבית של נושאים בכרטיס האימון של מילו (שלב 1)
 */
function initMiloTopics() {
    const topicButtons = document.querySelectorAll('.topic-choice-btn');
    const explanationPanel = document.getElementById('topic-explanation-panel');
    if (!topicButtons.length || !explanationPanel) return;

    const topicData = {
        '1': {
            title: 'הנושא שנבחר למפגש היום',
            content: 'מכיוון שזהו המפגש הראשון במסלול החדש, נרצה לבחון כיצד מילו מגיב לגירויים שעשויים להופיע לאורך הדרך. שאר הנושאים נשארים חלק מהתוכנית, אך אינם מוקד ההערכה של מפגש זה.'
        },
        '2': {
            title: 'הנושא לא נבחר למפגש היום',
            content: 'שמירה על רצף הליכה במסלול היא חלק חשוב מתוכנית האימון של מילו, אך במפגש היכרות ראשון בסביבה חדשה טבעי שיופיעו הסחות דעת. לכן עדיף לבודד תחילה את התגובה לגירויים סביבתיים.'
        },
        '3': {
            title: 'הנושא לא נבחר למפגש היום',
            content: 'תגובה לעצירות ולשינויים בדרך תיבחן לעומק במפגשים הבאים לאחר שמילו יכיר את תוואי המסלול החדש. מיקוד בנושא אחד מונע עומס על הכלב ועליך.'
        }
    };

    topicButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const topicKey = btn.getAttribute('data-topic');
            const data = topicData[topicKey];
            if (!data) return;

            // Update button pressed state (only one selected at a time)
            topicButtons.forEach(b => {
                const isCurrent = (b === btn);
                b.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
                b.classList.toggle('active', isCurrent);
            });

            // Update shared paw-pad feedback region safely
            explanationPanel.textContent = '';

            const titleEl = document.createElement('h3');
            titleEl.className = 'milo-paw-feedback-title mb-2';
            titleEl.textContent = data.title;

            const bodyEl = document.createElement('p');
            bodyEl.className = 'milo-paw-feedback-text mb-0';
            bodyEl.textContent = data.content;

            explanationPanel.appendChild(titleEl);
            explanationPanel.appendChild(bodyEl);
        });
    });
}

/**
 * Stage 2 target activity. Impact points are measured on the source PNG.
 */
function initMiniActivity() {
    const layout = document.querySelector('.target-layout');
    if (!layout) return;

    const options = [...layout.querySelectorAll('.target-option-card')];
    const stage = layout.querySelector('.target-stage');
    const target = stage.querySelector('.target-stage-img');
    const overlay = layout.querySelector('.target-arrow-overlay');
    const arrow = layout.querySelector('.target-arrow');
    const impactMark = layout.querySelector('.target-arrow-impact');
    const feedback = document.getElementById('target-feedback-panel');
    const feedbackTitle = feedback.querySelector('.target-feedback-label');
    const feedbackText = feedback.querySelector('.target-feedback-text');
    const sourceWidth = Number(target.getAttribute('width'));
    const sourceHeight = Number(target.getAttribute('height'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileLayout = window.matchMedia('(max-width: 767.98px)');
    const flightDuration = 600;
    let shot = null;
    let frameId = 0;

    const activityData = {
        'a': {
            label: 'החטאת מטרה — ניסוח עמוס',
            text: 'ניסיון לבחון יותר מדי נושאים בבת אחת מוביל לפיזור קשב, לתסכול ולתיעוד חסר.',
            impact: [327, 94]
        },
        'b': {
            label: 'פגיעה חלקית — ניסוח כללי',
            text: 'כאשר המטרה אינה מגדירה התנהגות נצפית, התיעוד נשאר סובייקטיבי ולא מאפשר לקבל החלטות המשך מקצועיות.',
            impact: [296, 137]
        },
        'c': {
            label: 'קליעה למטרה — ניסוח ממוקד',
            text: 'המטרה הוגדרה היטב, ולכן ניתן היה לתעד עובדות מדויקות המאפשרות להסיק מסקנות לאימון הבא.',
            impact: [202, 184]
        }
    };

    function placeArrow(progress) {
        // Read rendered geometry to keep the arrow aligned when the layout resizes.
        const bounds = overlay.getBoundingClientRect();
        const source = shot.control.getBoundingClientRect();
        const destination = target.getBoundingClientRect();
        const [impactX, impactY] = shot.data.impact;
        const startX = source.left + source.width / 2 - bounds.left;
        const startY = source.top + source.height / 2 - bounds.top;
        const endX = destination.left + impactX / sourceWidth * destination.width - bounds.left;
        const endY = destination.top + impactY / sourceHeight * destination.height - bounds.top;
        const dx = endX - startX;
        const dy = endY - startY;
        const rise = Math.min(46, Math.hypot(dx, dy) * 0.13);
        const x = startX + dx * progress;
        const y = startY + dy * progress - 4 * rise * progress * (1 - progress);
        const angle = Math.atan2(dy - 4 * rise * (1 - 2 * progress), dx) * 180 / Math.PI;
        arrow.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    }

    function showImpact() {
        shot.landed = true;
        feedback.setAttribute('data-visible', '');
        feedbackTitle.textContent = shot.data.label;
        feedbackText.textContent = shot.data.text;
        placeArrow(1);
        impactMark.classList.remove('d-none');

        if (mobileLayout.matches) {
            const { top, bottom } = stage.getBoundingClientRect();
            const headerBottom = document.getElementById('site-header')?.getBoundingClientRect().bottom ?? 0;
            if (top < headerBottom || bottom > window.innerHeight) {
                stage.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
            }
        }
    }

    function advanceShot(timestamp) {
        const elapsed = Math.max(0, Math.min(1, (timestamp - shot.startedAt) / flightDuration));
        if (elapsed >= 1 || reducedMotion.matches) {
            frameId = 0;
            showImpact();
            return;
        }
        const progress = elapsed * elapsed * (3 - 2 * elapsed);
        placeArrow(progress);
        frameId = requestAnimationFrame(advanceShot);
    }

    function updateLandedArrow() {
        if (shot?.landed) placeArrow(1);
    }

    options.forEach(option => {
        option.addEventListener('click', () => {
            cancelAnimationFrame(frameId);
            frameId = 0;
            const selected = shot?.option !== option;
            shot = null;
            options.forEach(card => card.setAttribute('aria-pressed', String(selected && card === option)));
            arrow.classList.add('d-none');
            impactMark.classList.add('d-none');
            feedback.removeAttribute('data-visible');
            feedbackTitle.textContent = '';
            feedbackText.textContent = '';
            if (!selected) return;

            shot = {
                option,
                control: option.querySelector('.target-option-arrow-circle'),
                data: activityData[option.dataset.goal],
                startedAt: performance.now(),
                landed: false
            };
            arrow.classList.remove('d-none');
            if (reducedMotion.matches) {
                showImpact();
                return;
            }
            placeArrow(0);
            frameId = requestAnimationFrame(advanceShot);
        });
    });

    const resizeObserver = new ResizeObserver(updateLandedArrow);
    resizeObserver.observe(layout);
    resizeObserver.observe(target);
    window.addEventListener('resize', updateLandedArrow, { passive: true });
    window.addEventListener('scroll', updateLandedArrow, { passive: true });
}

/**
 * טופס תרגול והערכה (שלב 4)
 * בדיקת 3 שאלות (שאלה 1 בחירה יחידה, שאלה 2 בחירה מרובה, שאלה 3 שאלה פתוחה)
 * השבתת כפתור בדיקה עד מענה מלא, אישור ניטרלי לשאלה 3, משובים צמודי שאלות ו-CTA מותנה
 */
function initAssessment() {
    const form = document.getElementById('assessment-form');
    if (!form) return;
    form.reset();

    const q1Fieldset = document.getElementById('q1-fieldset');
    const q1Error = document.getElementById('q1-error');
    const q1Feedback = document.getElementById('q1-feedback');

    const q2Fieldset = document.getElementById('q2-fieldset');
    const q2Error = document.getElementById('q2-error');
    const q2Feedback = document.getElementById('q2-feedback');

    const q3Textarea = document.getElementById('q3-open-answer');
    const q3CharCount = document.getElementById('q3-char-count');
    const q3RetainedCount = document.getElementById('q3-retained-count');
    const q3LimitMessage = document.getElementById('q3-limit-message');
    const q3ProgressAnnouncement = document.getElementById('q3-progress-announcement');
    const q3LenIndicator = document.getElementById('q3-len-indicator');
    const q3LengthState = document.getElementById('q3-length-state');
    const q3ConceptsIndicator = document.getElementById('q3-concepts-indicator');
    const q3ConceptsIndicatorText = document.getElementById('q3-concepts-indicator-text');
    const q3ConceptCount = document.getElementById('q3-concept-count');
    const q3ConceptPills = document.querySelectorAll('.q3-concept-pill');
    const q3Error = document.getElementById('q3-error');
    const q3Feedback = document.getElementById('q3-feedback');

    const validationAlert = document.getElementById('form-validation-alert');
    const submitBtn = document.getElementById('submit-assessment-btn');

    const summarySection = document.getElementById('section-summary');
    const navItemSummary = document.getElementById('nav-item-summary');
    const summaryLink = document.getElementById('assessment-summary-link');
    const finalLmsSubmitBtn = document.getElementById('final-lms-submit-btn');
    const standaloneCompletionMsg = document.getElementById('standalone-completion-message');
    const moodleM2SuccessMsg = document.getElementById('moodle-m2-success-message');
    const moodleSuccessTitle = document.getElementById('moodle-success-title');
    const moodleSuccessDetails = document.getElementById('moodle-success-details');
    const moodleSessionDetails = document.getElementById('moodle-session-details');
    const moodleErrorMsg = document.getElementById('moodle-submission-error-message');
    const retryReviewDataBtn = document.getElementById('retry-review-data-btn');
    const assessmentModeNotice = document.getElementById('assessment-mode-notice');
    const assessmentModeNoticeTitle = document.getElementById('assessment-mode-notice-title');
    const assessmentModeNoticeText = document.getElementById('assessment-mode-notice-text');

    // Track whether assessment has been checked and locked
    let isAssessmentSubmitted = false;
    let q3OverflowTimer = 0;
    let pendingReviewSave = null;

    // Approved feedback texts
    const feedbackTexts = {
        q1: {
            correct: 'נכון. המטרה מתארת התנהגות שאפשר לצפות בה ומידע שאפשר לתעד בסיום. היא גם קשורה לנושא שנבחר מתוך תוכנית האימון.',
            errA: 'זו כוונה כללית, אבל לא ברור איזו התנהגות תעיד שמילו מכיר את הסביבה.',
            errB: 'הניסוח מתייחס לתחושה כללית שקשה לבחון ישירות. מטרה מועילה מתמקדת במה שאפשר לראות ולתעד.'
        },
        q2: {
            correct: 'מצוין. בחרתם פרטים שמתארים את ההקשר, ההתנהגות וההתערבות שנדרשה.',
            distractorC: 'ההנאה שלכם אינה מספקת מידע ישיר לבחינת המטרה. התמקדו בעובדות הקשורות להתנהגות מילו בתנאים שנצפו.',
            partial: 'בחרתם פרטים רלוונטיים, אבל חסר מידע. צריך לדעת מה התרחש בסביבה, כיצד מילו הגיב ואם נדרשה התערבות.'
        }
    };

    const feedbackPresentation = {
        'feedback-success': { title: 'משוב: תשובה נכונה', iconPath: 'M3 8.5l3.5 3.5 6.5-7' },
        'feedback-partial': { title: 'משוב: תשובה נכונה חלקית', iconPath: 'M2 8.5l3.5 4 7.5-9M8 3.5l6 6.5' },
        'feedback-error': { title: 'משוב: התשובה אינה נכונה', iconPath: 'M4.25 4.25l7.5 7.5m0-7.5-7.5 7.5' }
    };

    function renderQuestionFeedback(panel, state, message) {
        const { title, iconPath } = feedbackPresentation[state];
        const heading = document.createElement('h3');
        heading.className = 'question-feedback-heading';

        const symbol = document.createElement('span');
        symbol.className = 'question-feedback-icon';
        symbol.setAttribute('aria-hidden', 'true');
        const svgNamespace = 'http://www.w3.org/2000/svg';
        const icon = document.createElementNS(svgNamespace, 'svg');
        icon.setAttribute('viewBox', '0 0 16 16');
        icon.setAttribute('width', '17');
        icon.setAttribute('height', '17');
        icon.setAttribute('fill', 'none');
        icon.setAttribute('stroke', 'currentColor');
        icon.setAttribute('stroke-width', '1.65');
        icon.setAttribute('stroke-linecap', 'round');
        icon.setAttribute('stroke-linejoin', 'round');
        icon.setAttribute('focusable', 'false');
        const path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('d', iconPath);
        icon.append(path);
        symbol.append(icon);
        heading.append(symbol, title);

        const body = document.createElement('p');
        body.className = 'question-feedback-message';
        body.textContent = message;

        panel.classList.remove('d-none', ...Object.keys(feedbackPresentation));
        panel.classList.add(state);
        panel.replaceChildren(heading, body);
    }

    function updateQ3Counter(announcements = [], count = q3Textarea.value.length, announce = true) {
        const limit = q3Textarea.maxLength;
        const attemptedOverflow = q3OverflowTimer !== 0;
        q3CharCount.textContent = `${attemptedOverflow ? limit + 1 : count}/${limit}`;
        q3CharCount.classList.toggle('is-over-limit', attemptedOverflow);

        const retainedCount = `ספירת תווים: ${count} מתוך ${limit}.`;
        if (q3RetainedCount.textContent !== retainedCount) q3RetainedCount.textContent = retainedCount;

        const status = attemptedOverflow ? 'לא ניתן להוסיף תווים מעבר למגבלה.' :
            count === limit ? 'הגעתם למגבלת 255 התווים.' : '';
        const limitChanged = q3LimitMessage.textContent !== status;
        if (limitChanged) {
            q3LimitMessage.textContent = status;
            if (status) announcements.push(status);
        }

        // Keep a single live region quiet when the retained count is the only change.
        if (announce && (announcements.length || limitChanged)) {
            const announcement = announcements.join(' ');
            if (q3ProgressAnnouncement.textContent !== announcement) {
                q3ProgressAnnouncement.textContent = announcement;
            }
        }
    }

    function resetQ3Overflow() {
        clearTimeout(q3OverflowTimer);
        q3OverflowTimer = 0;
        updateQ3Counter();
    }

    function checkQ3Insertion(text) {
        const { value, selectionStart, selectionEnd, maxLength } = q3Textarea;
        const insertedLength = text.replace(/\r\n?/g, '\n').length;
        const nextLength = value.length - (selectionEnd - selectionStart) + insertedLength;
        if (nextLength > maxLength) {
            clearTimeout(q3OverflowTimer);
            q3OverflowTimer = setTimeout(resetQ3Overflow, 1000);
            updateQ3Counter();
        } else if (q3OverflowTimer) {
            resetQ3Overflow();
        }
    }

    // Update the visual counter separately from validation of the retained answer.
    function updateQ3Indicators(announce = true) {
        if (!q3Textarea) return { isValid: false };

        const evaluation = evaluateQ3Response(q3Textarea.value);
        const announcements = [];
        if (q3LenIndicator.dataset.valid !== String(evaluation.isLengthValid)) {
            q3LenIndicator.dataset.valid = String(evaluation.isLengthValid);
            const icon = q3LenIndicator.querySelector('.q3-status-icon');
            icon.textContent = evaluation.isLengthValid ? '✓' : '○';
            const lengthState = evaluation.isLengthValid ? 'דרישת המינימום של 55 תווים הושלמה.' :
                'דרישת המינימום של 55 תווים טרם הושלמה.';
            q3LengthState.textContent = lengthState;
            announcements.push(lengthState);
        }
        if (q3ConceptsIndicator.dataset.valid !== String(evaluation.isConceptsValid)) {
            q3ConceptsIndicator.dataset.valid = String(evaluation.isConceptsValid);
            const icon = q3ConceptsIndicator.querySelector('.q3-status-icon');
            icon.textContent = evaluation.isConceptsValid ? '✓' : '○';
        }
        const matchedCount = evaluation.matchedGroups.length;
        const conceptCount = `זוהו ${matchedCount} מושגים מתוך ${q3ConceptPills.length}. נדרשים לפחות 2.`;
        if (q3ConceptCount.textContent !== conceptCount) {
            q3ConceptCount.textContent = conceptCount;
            q3ConceptsIndicatorText.textContent = `לפחות 2 מושגים מהרשימה (${matchedCount}/2)`;
        }
        q3ConceptPills.forEach(pill => {
            const matched = evaluation.matchedGroups.includes(pill.dataset.concept);
            if (pill.dataset.matched === String(matched)) return;

            pill.dataset.matched = String(matched);
            pill.querySelector('.q3-concept-status').textContent = matched ? '— זוהה.' : '— טרם זוהה.';
            const name = pill.querySelector('.q3-concept-name').textContent;
            announcements.push(matched ? `זוהה מושג: ${name}.` : `המושג ${name} כבר אינו מזוהה.`);
        });
        updateQ3Counter(announcements, evaluation.rawLength, announce);
        return evaluation;
    }

    // Enable check button only when Q1, Q2, and all Q3 validation rules pass
    function updateSubmitButtonState() {
        if (isAssessmentSubmitted) return;

        const hasQ1 = !!form.querySelector('input[name="question1"]:checked');
        const hasQ2 = form.querySelectorAll('input[name="question2"]:checked').length > 0;
        const q3Eval = updateQ3Indicators();

        const isReady = hasQ1 && hasQ2 && q3Eval.isValid;
        if (submitBtn) {
            submitBtn.disabled = !isReady;
            submitBtn.setAttribute('aria-disabled', isReady ? 'false' : 'true');
        }
    }

    // Hide the Summary and its links when a response changes before checking.
    function invalidateCompletion() {
        if (isAssessmentSubmitted) return;

        if (summarySection && !summarySection.classList.contains('d-none')) {
            // ניהול פוקוס: אם הפוקוס נמצא כרגע בתוך הסיכום, מועבר לפקד בטוח בטופס
            if (summarySection.contains(document.activeElement) || document.activeElement === summarySection) {
                if (submitBtn && !submitBtn.disabled) {
                    submitBtn.focus();
                } else if (q3Textarea) {
                    q3Textarea.focus();
                }
            }
            summarySection.classList.add('d-none');
        }
        if (navItemSummary) {
            navItemSummary.classList.add('d-none');
        }
        summaryLink?.classList.add('d-none');
    }

    // Lock checked or restored answers while keeping the open response readable.
    function lockAssessmentFields() {
        isAssessmentSubmitted = true;
        form.querySelectorAll('input[name="question1"], input[name="question2"]').forEach(input => {
            input.disabled = true;
            const label = input.closest('.choice-label');
            label?.classList.add('is-locked');
            label?.classList.toggle('is-selected', input.checked);
        });
        if (q3Textarea) q3Textarea.readOnly = true;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.setAttribute('aria-disabled', 'true');
            submitBtn.classList.add('d-none');
        }
        document.getElementById('submit-guidance-text')?.classList.add('d-none');
    }

    function showAssessmentFeedback(q1, q2) {
        if (q1Feedback) {
            if (q1 === 'c') {
                renderQuestionFeedback(q1Feedback, 'feedback-success', feedbackTexts.q1.correct);
            } else {
                const message = q1 === 'a' ? feedbackTexts.q1.errA : feedbackTexts.q1.errB;
                renderQuestionFeedback(q1Feedback, 'feedback-error', message);
            }
        }

        if (q2Feedback) {
            if (q2.includes('c')) {
                renderQuestionFeedback(q2Feedback, 'feedback-error', feedbackTexts.q2.distractorC);
            } else if (q2.includes('a') && q2.includes('b') && q2.includes('d') && q2.length === 3) {
                renderQuestionFeedback(q2Feedback, 'feedback-success', feedbackTexts.q2.correct);
            } else {
                renderQuestionFeedback(q2Feedback, 'feedback-partial', feedbackTexts.q2.partial);
            }
        }

        if (q3Feedback) {
            q3Feedback.querySelector('.question-feedback-message').textContent = 'תשובתך התקבלה בהצלחה.';
            q3Feedback.classList.remove('d-none');
        }
    }

    function revealAssessmentSummary() {
        summarySection?.classList.remove('d-none');
        summaryLink?.classList.remove('d-none');
        navItemSummary?.classList.remove('d-none');
        window.dispatchEvent(new Event('scroll'));
    }

    function applyReadOnlyAssessment(access) {
        const snapshot = access === 'submitted' ? readSubmittedAssessment(form, q3Textarea) : null;

        if (assessmentModeNotice && assessmentModeNoticeTitle && assessmentModeNoticeText) {
            if (access === 'preview') {
                assessmentModeNoticeTitle.textContent = 'מצב תצוגה מקדימה – צפייה בלבד';
                assessmentModeNoticeText.textContent = 'במצב זה ניתן לצפות בתוכני היחידה ובשאלות ההערכה בלבד. כדי לענות על השאלות, לקבל משוב ולהגיש את הלומדה, יש להיכנס במצב למידה רגיל.';
            } else {
                assessmentModeNoticeTitle.textContent = 'מצב סקירה – צפייה בלבד';
                if (snapshot) {
                    assessmentModeNoticeText.textContent = 'ניתן לעיין בתשובות שהוגשו ובמשוב. לא ניתן לערוך או להגיש שוב.';
                } else if (access === 'submitted') {
                    assessmentModeNoticeText.textContent = 'התשובות שהוגשו בעבר אינן זמינות לעיון.';
                } else {
                    assessmentModeNoticeText.textContent = 'אפשר לעיין בתוכני הלמידה ובשאלות. המבדק סגור למענה ולהגשה.';
                }
            }
            assessmentModeNotice.classList.remove('d-none');
        }

        if (snapshot) {
            form.querySelectorAll('input[name="question1"]').forEach(input => {
                input.checked = input.value === snapshot.q1;
            });
            form.querySelectorAll('input[name="question2"]').forEach(input => {
                input.checked = snapshot.q2.includes(input.value);
            });
            q3Textarea.value = snapshot.q3;
        }
        lockAssessmentFields();
        if (finalLmsSubmitBtn) {
            finalLmsSubmitBtn.disabled = true;
            finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
            finalLmsSubmitBtn.classList.add('d-none');
        }

        if (!snapshot) {
            if (q3Textarea) q3Textarea.disabled = true;
            return;
        }

        const descriptions = q3Textarea.getAttribute('aria-describedby');
        q3Textarea.setAttribute('aria-describedby', descriptions + ' q3-retained-count q3-length-state q3-concept-count');
        updateQ3Indicators(false);
        // Static review feedback can be read in place without startup announcements.
        [q1Feedback, q2Feedback, q3Feedback].forEach(panel => panel?.setAttribute('aria-live', 'off'));
        showAssessmentFeedback(snapshot.q1, snapshot.q2);
        revealAssessmentSummary();
    }

    // ניקוי משוב ישן של שאלה 1 בעת שינוי בחירה
    const q1Radios = form.querySelectorAll('input[name="question1"]');
    q1Radios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (q1Error) q1Error.classList.add('d-none');
            if (q1Feedback) {
                q1Feedback.classList.add('d-none');
                q1Feedback.innerHTML = '';
            }
            if (validationAlert) validationAlert.classList.add('d-none');
            invalidateCompletion();

            // עדכון מחלקת is-selected לתוויות
            q1Radios.forEach(r => {
                const label = r.closest('.choice-label');
                if (label) label.classList.toggle('is-selected', r.checked);
            });

            updateSubmitButtonState();
        });
    });

    // ניקוי משוב ישן של שאלה 2 בעת שינוי בחירה
    const q2Checkboxes = form.querySelectorAll('input[name="question2"]');
    q2Checkboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            if (q2Error) q2Error.classList.add('d-none');
            if (q2Feedback) {
                q2Feedback.classList.add('d-none');
                q2Feedback.innerHTML = '';
            }
            if (validationAlert) validationAlert.classList.add('d-none');
            invalidateCompletion();

            // עדכון מחלקת is-selected לתווית
            const label = cb.closest('.choice-label');
            if (label) label.classList.toggle('is-selected', cb.checked);

            updateSubmitButtonState();
        });
    });

    if (q3Textarea) {
        // Native maxlength preserves the unselected text during typing and paste.
        q3Textarea.addEventListener('beforeinput', event => {
            if (event.inputType === 'insertFromPaste') return;
            if (event.inputType.startsWith('insert')) {
                checkQ3Insertion(event.data ?? event.dataTransfer?.getData('text/plain') ?? '');
            } else if (q3OverflowTimer) {
                resetQ3Overflow();
            }
        });
        q3Textarea.addEventListener('paste', event => {
            if (event.clipboardData) checkQ3Insertion(event.clipboardData.getData('text/plain'));
        });

        // Browsers without intrinsic textarea sizing measure the actual wrapped text.
        if (!CSS.supports('field-sizing', 'content')) {
            const resizeQ3Textarea = () => {
                q3Textarea.style.blockSize = 'auto';
                const border = q3Textarea.offsetHeight - q3Textarea.clientHeight;
                q3Textarea.style.blockSize = `${q3Textarea.scrollHeight + border}px`;
            };
            let measuredWidth;
            new ResizeObserver(([entry]) => {
                if (entry.contentRect.width === measuredWidth) return;
                measuredWidth = entry.contentRect.width;
                resizeQ3Textarea();
            }).observe(q3Textarea);
            document.fonts.ready.then(resizeQ3Textarea);
            q3Textarea.addEventListener('input', resizeQ3Textarea);
        }

        q3Textarea.addEventListener('input', () => {

            if (q3Error) q3Error.classList.add('d-none');
            if (q3Feedback) q3Feedback.classList.add('d-none');
            if (validationAlert) validationAlert.classList.add('d-none');

            invalidateCompletion();
            updateSubmitButtonState();
        });
    }

    if (scormState.assessmentAccess !== 'attempt') {
        applyReadOnlyAssessment(scormState.assessmentAccess);
    } else {
        updateSubmitButtonState();
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Prevent duplicate checking or view-only mode submission
        if (isAssessmentSubmitted || scormState.assessmentAccess !== 'attempt') {
            return;
        }

        let hasValidationErrors = false;

        // 1. ולידציה לשאלה 1 (נבחרה תשובה כלשהי - שדה חובה)
        const selectedQ1 = form.querySelector('input[name="question1"]:checked');
        if (!selectedQ1) {
            hasValidationErrors = true;
            if (q1Error) q1Error.classList.remove('d-none');
            if (q1Feedback) q1Feedback.classList.add('d-none');
        } else {
            if (q1Error) q1Error.classList.add('d-none');
        }

        // 2. ולידציה לשאלה 2 (נבחרה לפחות תשובה אחת - שדה חובה)
        const selectedQ2Checkboxes = Array.from(form.querySelectorAll('input[name="question2"]:checked'));
        if (selectedQ2Checkboxes.length === 0) {
            hasValidationErrors = true;
            if (q2Error) q2Error.classList.remove('d-none');
            if (q2Feedback) q2Feedback.classList.add('d-none');
        } else {
            if (q2Error) q2Error.classList.add('d-none');
        }

        // 3. Validate Q3 (55-255 chars without whitespace padding, >= 2 concept groups)
        const q3RawVal = q3Textarea ? q3Textarea.value : '';
        const q3Eval = evaluateQ3Response(q3RawVal);
        if (!q3Eval.isValid) {
            hasValidationErrors = true;
            if (q3Error) q3Error.classList.remove('d-none');
            if (q3Feedback) q3Feedback.classList.add('d-none');
        } else {
            if (q3Error) q3Error.classList.add('d-none');
        }

        // Handle missing/invalid answers
        if (hasValidationErrors) {
            if (validationAlert) validationAlert.classList.remove('d-none');
            invalidateCompletion();
            updateSubmitButtonState();

            if (!selectedQ1) {
                const firstQ1 = form.querySelector('input[name="question1"]');
                if (firstQ1) firstQ1.focus();
            } else if (selectedQ2Checkboxes.length === 0) {
                const firstQ2 = form.querySelector('input[name="question2"]');
                if (firstQ2) firstQ2.focus();
            } else if (!q3Eval.isValid && q3Textarea) {
                q3Textarea.focus();
            }
            return;
        }

        if (validationAlert) validationAlert.classList.add('d-none');

        showAssessmentFeedback(selectedQ1.value, selectedQ2Checkboxes.map(input => input.value));
        lockAssessmentFields();
        revealAssessmentSummary();

        // גלילה חלקה לשאלה 1 וניהול פוקוס נגיש לקריאת המשוב לפי הסדר (אין לגלול לסיכום)
        if (q1Fieldset) {
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            q1Fieldset.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
            });
            q1Fieldset.setAttribute('tabindex', '-1');
            q1Fieldset.focus({ preventScroll: true });
        }
    });

    function showCompletionError(reviewDataOnly = false) {
        if (!moodleErrorMsg) return;
        if (reviewDataOnly) {
            moodleErrorMsg.querySelector('.completion-panel-title').textContent =
                'המבדק נשמר. השמירה לעיון חוזר טרם אושרה';
            moodleErrorMsg.querySelector('.completion-panel-text').textContent =
                'התשובות והציון נקלטו במערכת. אפשר לנסות שוב לשמור את הנתונים לעיון חוזר.';
            retryReviewDataBtn?.classList.remove('d-none');
        }
        moodleErrorMsg.classList.remove('d-none');
        moodleErrorMsg.focus();
    }

    function saveReviewData() {
        if (!pendingReviewSave || !scormState.isConnected || retryReviewDataBtn?.disabled) return;
        if (retryReviewDataBtn) retryReviewDataBtn.disabled = true;

        const { snapshot, score, calculatedStatus, finalStatus } = pendingReviewSave;
        // Moodle can cache a failed commit locally. Alternate insignificant JSON whitespace
        // so a retry resends the same answers even when the player skips unchanged values.
        const payload = pendingReviewSave.lastPayload === snapshot ? snapshot + ' ' : snapshot;
        pendingReviewSave.lastPayload = payload;

        let saved = false;
        try {
            if (safeScormSet('cmi.suspend_data', payload)) {
                reportScormSessionTime();
                saved = window.pipwerks.SCORM.save();
            }
        } catch {
            console.warn('[SCORM] Review data save did not complete.');
        }
        if (!saved) {
            if (retryReviewDataBtn) retryReviewDataBtn.disabled = false;
            showCompletionError(true);
            return;
        }

        pendingReviewSave = null;
        moodleErrorMsg?.classList.add('d-none');
        retryReviewDataBtn?.classList.add('d-none');
        const quitSuccess = terminateScormSession();

        if (!moodleM2SuccessMsg) return;
        if (moodleSuccessTitle) {
            moodleSuccessTitle.textContent = calculatedStatus === 'passed'
                ? 'יחידת הלמידה הושלמה בהצלחה!'
                : 'סיימתם את יחידת הלמידה!';
        }
        if (moodleSuccessDetails) {
            const passNotice = calculatedStatus === 'passed'
                ? 'עברתם את רף המעבר בהצלחה.'
                : `הציון אינו עובר את רף המעבר (${ASSESSMENT_PASS_SCORE}).`;
            const preservedStatusNotice = finalStatus !== calculatedStatus
                ? ' סטטוס המעבר שנשמר קודם נשאר בתוקף.' : '';
            moodleSuccessDetails.textContent = `ציונכם במבדק: ${score} מתוך 100. ${passNotice}${preservedStatusNotice} הנתונים נשמרו במערכת.`;
        }
        if (moodleSessionDetails && !quitSuccess) {
            moodleSessionDetails.textContent = 'לא התקבל אישור שהסשן נסגר.';
        }

        moodleM2SuccessMsg.classList.remove('d-none');
        moodleM2SuccessMsg.focus();
        if (quitSuccess && calculatedStatus === 'passed' && scormState.lessonMode === 'normal') {
            queueCompletionConfetti(moodleM2SuccessMsg);
        }
    }

    function commitAssessment(q1, q2, q3, score, status) {
        if (!scormState.isInteractionsReported) {
            if (!reportAssessmentInteractions(q1, q2, q3)) return false;
            scormState.isInteractionsReported = true;
        }

        const rawSaved = safeScormSet('cmi.core.score.raw', score);
        const minSaved = safeScormSet('cmi.core.score.min', '0');
        const maxSaved = safeScormSet('cmi.core.score.max', '100');
        if (!rawSaved || !minSaved || !maxSaved || !safeScormSet('cmi.core.lesson_status', status)) return false;
        reportScormSessionTime();
        return window.pipwerks.SCORM.save();
    }

    retryReviewDataBtn?.addEventListener('click', saveReviewData);

    finalLmsSubmitBtn?.addEventListener('click', () => {
        if (finalLmsSubmitBtn.disabled || !isAssessmentSubmitted || scormState.assessmentAccess !== 'attempt' ||
            scormState.isFinalSubmitted || scormState.isSubmitting) return;

        const q1 = form.querySelector('input[name="question1"]:checked')?.value;
        const q2 = Array.from(form.querySelectorAll('input[name="question2"]:checked'), input => input.value);
        const q3 = q3Textarea?.value ?? '';
        const q3Evaluation = evaluateQ3Response(q3);
        if (!q1 || q2.length === 0 || !q3Evaluation.isValid) return;

        const score = calculateAssessmentScore(q1, q2, q3Evaluation.isValid);
        const calculatedStatus = score >= ASSESSMENT_PASS_SCORE ? 'passed' : 'failed';

        if (!scormState.isConnected) {
            if (standaloneCompletionMsg) {
                standaloneCompletionMsg.classList.remove('d-none');
                standaloneCompletionMsg.focus();
            }
            finalLmsSubmitBtn.disabled = true;
            finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
            if (standaloneCompletionMsg && calculatedStatus === 'passed' && scormState.lessonMode === 'normal') {
                queueCompletionConfetti(standaloneCompletionMsg);
            }
            return;
        }

        const snapshot = serializeSubmittedAssessment(q1, q2, q3);
        // Reserve one byte for the alternate retry representation.
        if (snapshot.length >= SCORM_SUSPEND_DATA_LIMIT) {
            showCompletionError();
            return;
        }
        const finalStatus = scormState.initialLessonStatus === 'passed' ? 'passed' : calculatedStatus;

        moodleErrorMsg?.classList.add('d-none');
        scormState.isSubmitting = true;
        finalLmsSubmitBtn.disabled = true;
        finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');

        let saved = false;
        try {
            saved = commitAssessment(q1, q2, q3, score, finalStatus);
        } catch {
            console.error('[SCORM] Assessment save did not complete.');
        } finally {
            scormState.isSubmitting = false;
        }

        if (!saved) {
            finalLmsSubmitBtn.disabled = false;
            finalLmsSubmitBtn.setAttribute('aria-disabled', 'false');
            showCompletionError();
            return;
        }

        // From this point on, retries can only save review data.
        scormState.isFinalSubmitted = true;
        pendingReviewSave = { snapshot, score, calculatedStatus, finalStatus };
        saveReviewData();
    });

}

function queueCompletionConfetti(panel) {
    const frame = requestAnimationFrame(() => {
        window.removeEventListener('pagehide', cancelQueuedConfetti);
        playCompletionConfetti(panel);
    });

    function cancelQueuedConfetti() {
        cancelAnimationFrame(frame);
    }

    window.addEventListener('pagehide', cancelQueuedConfetti, { once: true });
}

function playCompletionConfetti(panel) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof window.confetti?.create !== 'function' || !panel.isConnected ||
        document.hidden || reducedMotion.matches || document.querySelector('.completion-confetti')) return;

    const layer = document.createElement('canvas');
    layer.className = 'completion-confetti';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);

    const theme = getComputedStyle(panel);
    const colors = ['--bg-hero-footer', '--color-green-secondary', '--action-primary', '--focus-ring', '--bg-light-green']
        .map(token => theme.getPropertyValue(token).trim());
    const { width, height } = layer.getBoundingClientRect();
    const density = Math.round(Math.min(220, Math.max(92, 70 + width * height / 7800)));
    const narrowViewport = width < 600;
    const launchAngle = narrowViewport ? 58 : 45;
    const duration = 4050;
    let fire;
    let secondWave;
    let deadline;

    async function launchWave(particleCount, y, ticks) {
        const options = {
            particleCount,
            colors,
            ticks,
            shapes: ['square', 'square', 'square', 'square', 'circle'],
            scalar: narrowViewport ? 1.05 : 1.35,
            spread: 70,
            startVelocity: Math.min(155, Math.max(32, width * 0.085, height * 0.064)),
            decay: 0.91,
            gravity: Math.max(0.4, Math.min(0.85, height / 1300))
        };
        return Promise.all([
            fire({ ...options, angle: launchAngle, origin: { x: 0, y } }),
            fire({ ...options, angle: 180 - launchAngle, origin: { x: 1, y } })
        ]);
    }

    function stopWhenHidden() {
        if (document.hidden) removeConfetti();
    }

    function removeConfetti() {
        if (!layer.isConnected) return;
        clearTimeout(secondWave);
        clearTimeout(deadline);
        reducedMotion.removeEventListener('change', removeConfetti);
        document.removeEventListener('visibilitychange', stopWhenHidden);
        window.removeEventListener('pagehide', removeConfetti);
        layer.remove();
        try {
            fire?.reset();
        } catch {
            // Keep completion independent of the renderer, including during cleanup.
        }
        layer.width = 0;
        layer.height = 0;
    }

    reducedMotion.addEventListener('change', removeConfetti, { once: true });
    document.addEventListener('visibilitychange', stopWhenHidden);
    window.addEventListener('pagehide', removeConfetti, { once: true });

    try {
        if (!layer.getContext('2d')) {
            removeConfetti();
            return;
        }
        fire = window.confetti.create(layer, { resize: true, useWorker: false, disableForReducedMotion: true });
        secondWave = setTimeout(() => {
            launchWave(Math.round(density * 0.14), 0.88, 245).then(removeConfetti, removeConfetti);
        }, 360);
        deadline = setTimeout(removeConfetti, duration);
        launchWave(Math.round(density * 0.36), narrowViewport ? 0.68 : 0.74, 265).catch(removeConfetti);
    } catch {
        removeConfetti();
    }
}

/* ==========================================================================
   SCORM 1.2 Integration - Milestones 1 & 2
   Lifecycle management, learner name retrieval, lesson mode, standalone logic
   and Milestone 2 assessment interaction reporting (cmi.interactions.*)
   ========================================================================== */

// Version 1 identifies both the snapshot format and the current assessment.
const ASSESSMENT_SNAPSHOT_VERSION = 1;
const SCORM_SUSPEND_DATA_LIMIT = 4096;
const ASSESSMENT_PASS_SCORE = 60;

function serializeSubmittedAssessment(q1, q2, q3) {
    return JSON.stringify({ v: ASSESSMENT_SNAPSHOT_VERSION, q1, q2, q3 })
        .replace(/[\u007f-\uffff]/g, unit => '\\u' + unit.charCodeAt(0).toString(16).padStart(4, '0'));
}

function readSubmittedAssessment(form, textarea) {
    const { initialLessonStatus } = scormState;
    if (!textarea || !['passed', 'failed'].includes(initialLessonStatus)) return null;

    const raw = readScormValue('cmi.suspend_data');
    if (!raw || raw.length > SCORM_SUSPEND_DATA_LIMIT || /[^\x00-\x7f]/.test(raw)) return null;

    let snapshot;
    try {
        snapshot = JSON.parse(raw);
    } catch {
        return null;
    }
    if (!snapshot || snapshot.v !== ASSESSMENT_SNAPSHOT_VERSION ||
        Object.keys(snapshot).length !== 4 || typeof snapshot.q1 !== 'string' ||
        !Array.isArray(snapshot.q2) || typeof snapshot.q3 !== 'string') return null;

    const q1Options = Array.from(form.elements.namedItem('question1'), option => option.value);
    const q2Options = Array.from(form.elements.namedItem('question2'), option => option.value);
    const { q1, q2, q3 } = snapshot;
    if (!q1Options.includes(q1) || !q2.length || new Set(q2).size !== q2.length ||
        !q2.every(option => q2Options.includes(option)) ||
        q3.length > textarea.maxLength || q3.includes('\r')) return null;

    const evaluation = evaluateQ3Response(q3);
    if (!evaluation.isValid) return null;
    const score = calculateAssessmentScore(q1, q2, evaluation.isValid);
    const savedScore = readScormValue('cmi.core.score.raw')?.trim();
    if (!/^\d+(?:\.\d+)?$/.test(savedScore ?? '') || Number(savedScore) !== score) return null;

    // A previously preserved pass can have a lower raw score. A failed status cannot have a passing score.
    return initialLessonStatus === 'failed' && score >= ASSESSMENT_PASS_SCORE ? null : snapshot;
}

const scormState = {
    isInitialized: false,
    isConnected: false,
    isTerminated: false,
    isTerminationInProgress: false, // Guard against concurrent termination attempts
    sessionStartedAt: null,
    lessonMode: 'normal',
    assessmentAccess: 'attempt',
    learnerName: '',
    initialLessonStatus: '', // Preserves initial cmi.core.lesson_status to protect passed status from being downgraded
    interactionBaseIndex: null, // Preserves and reuses assigned indices to prevent duplicate records during retries
    isInteractionsReported: false, // Tracks whether interactions were reported to prevent duplicate calls on retry
    isFinalSubmitted: false, // Locks assessment reporting after its commit is acknowledged
    isSubmitting: false // In-flight submission guard
};

/**
 * Safely executes pipwerks.SCORM.set and verifies the return value.
 * Logs error diagnostic info if the call fails.
 */
function safeScormSet(parameter, value) {
    if (!scormState.isConnected || !window.pipwerks || !window.pipwerks.SCORM || typeof window.pipwerks.SCORM.set !== 'function') {
        return false;
    }
    const setValue = () => window.pipwerks.SCORM.set(parameter, String(value));
    const isPrivate = parameter === 'cmi.suspend_data' || parameter.endsWith('.student_response');
    const success = isPrivate ? withoutScormValueTrace(setValue) : setValue();
    if (!success) {
        const code = (window.pipwerks.SCORM.debug && typeof window.pipwerks.SCORM.debug.getCode === 'function')
            ? window.pipwerks.SCORM.debug.getCode()
            : 'unknown';
        const info = (window.pipwerks.SCORM.debug && typeof window.pipwerks.SCORM.debug.getInfo === 'function')
            ? window.pipwerks.SCORM.debug.getInfo(code)
            : '';
        console.warn(`[SCORM] set failed for '${parameter}'. Error code: ${code}, info: ${info}`);
    }
    return success;
}

/**
 * Formats a Date object into SCORM 1.2 time string (HH:MM:SS)
 */
function formatScormTime(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Dictionary-based Q3 validation and concept recognition (single source of truth).
 * Enforces 55-255 chars (preventing whitespace padding) and >= 2 distinct concept groups.
 */
const Q3_CONCEPT_DICTIONARY = {
    goal: [
        'מטרה', 'המטרה', 'מטרות', 'המטרות', 'מטרת',
        'למטרה', 'למטרות', 'למטרת', 'במטרה', 'במטרות', 'ממטרה', 'כמטרה', 'כמטרת',
        'מטרתי', 'מטרתך', 'מטרתו', 'מטרתה', 'מטרתנו', 'מטרתכם', 'מטרתכן', 'מטרתם', 'מטרתן',
        'מטרותיי', 'מטרותיך', 'מטרותייך', 'מטרותיו', 'מטרותיה',
        'מטרותינו', 'מטרותיכם', 'מטרותיכן', 'מטרותיהם', 'מטרותיהן',
        'יעד האימון', 'יעדי האימון', 'יעד למפגש', 'יעד מדיד', 'יעד התנהגותי', 'יעד ממוקד'
    ],
    newEnv: [
        'סביבה חדשה', 'הסביבה החדשה', 'בסביבה חדשה', 'בסביבה החדשה',
        'לסביבה חדשה', 'לסביבה החדשה', 'מסביבה חדשה', 'מהסביבה החדשה',
        'סביבות חדשות', 'הסביבות החדשות', 'בסביבות חדשות', 'לסביבות חדשות',
        'סביבה לא מוכרת', 'בסביבה לא מוכרת', 'לסביבה לא מוכרת', 'סביבה בלתי מוכרת',
        'סביבה שאינה מוכרת', 'בסביבה שאינה מוכרת', 'לסביבה שאינה מוכרת', 'הסביבה שאינה מוכרת',
        'סביבת אימון חדשה', 'בסביבת אימון חדשה', 'סביבת האימון החדשה', 'בסביבת האימון החדשה',
        'מסלול חדש', 'המסלול החדש', 'במסלול חדש', 'במסלול החדש', 'למסלול חדש', 'למסלול החדש',
        'מסלולים חדשים', 'במסלולים חדשים', 'מסלול לא מוכר', 'במסלול לא מוכר',
        'מסלול שאינו מוכר', 'במסלול שאינו מוכר',
        'מקטע חדש', 'המקטע החדש', 'במקטע חדש', 'במקטע החדש', 'מקום לא מוכר', 'במקום לא מוכר'
    ],
    plan: [
        'תוכנית', 'התוכנית', 'תכנית', 'התכנית', 'בתוכנית', 'בתכנית',
        'לתוכנית', 'לתכנית', 'תוכניות', 'תכניות', 'התוכניות', 'התכניות', 'בתוכניות', 'בתכניות',
        'לתוכניות', 'לתכניות', 'מתוכנית', 'מתכנית', 'מהתוכנית', 'מהתכנית', 'כתוכנית', 'כתכנית',
        'תוכניתי', 'תכניתי', 'תוכניתך', 'תכניתך', 'תוכניתו', 'תכניתו', 'תוכניתה', 'תכניתה',
        'תוכניתנו', 'תכניתנו', 'תוכניתכם', 'תכניתכם', 'תוכניתכן', 'תכניתכן',
        'תוכניתם', 'תכניתם', 'תוכניתן', 'תכניתן',
        'תוכניותיי', 'תכניותיי', 'תוכניותיך', 'תכניותיך', 'תוכניותייך', 'תכניותייך',
        'תוכניותיו', 'תכניותיו', 'תוכניותיה', 'תכניותיה', 'תוכניותינו', 'תכניותינו',
        'תוכניותיכם', 'תכניותיכם', 'תוכניותיכן', 'תכניותיכן',
        'תוכניותיהם', 'תכניותיהם', 'תוכניותיהן', 'תכניותיהן',
        'תכנון האימון', 'בתכנון האימון', 'תכנון המפגש', 'לתכנון המפגש',
        'לתכנן את האימון', 'לתכנן את המפגש', 'אתכנן את האימון', 'נתכנן את המפגש',
        'תכננתי את המפגש', 'מתכננים את האימון', 'האימון תוכנן',
        'מערך אימון', 'מערך האימון', 'מערך אימונים', 'במערך האימון'
    ],
    documentation: [
        'תיעוד', 'התיעוד', 'לתיעוד', 'בתיעוד', 'מתיעוד', 'מהתיעוד', 'כתיעוד',
        'תיעודים', 'התיעודים', 'תיעודי', 'תיעודך', 'תיעודו', 'תיעודה',
        'תיעודנו', 'תיעודכם', 'תיעודכן', 'תיעודם', 'תיעודן',
        'לתעד', 'מתעד', 'מתעדת', 'מתעדים', 'מתעדות', 'אתעד', 'נתעד', 'תתעד', 'תתעדי',
        'תתעדו', 'יתעד', 'יתעדו', 'תיעד', 'תיעדה', 'תיעדתי', 'תיעדת', 'תיעדתם', 'תיעדתן', 'תיעדנו', 'תיעדו',
        'תעד', 'תעדי', 'תעדו',
        'תועד', 'תועדה', 'תועדו', 'מתועד', 'מתועדת', 'מתועדים', 'מתועדות',
        'יתועד', 'תתועד', 'יתועדו', 'תתועדו',
        'רישום תצפיות', 'רישום ההתנהגות', 'רישום תוצאות האימון', 'רישום התגובה',
        'לרשום אם', 'ארשום אם', 'נרשום אם', 'נרשום האם', 'נרשום מה', 'נרשום מתי', 'נרשום כמה',
        'לרשום את התגובה', 'נרשום את התגובה', 'לרשום את תוצאות האימון', 'נרשום את תוצאות האימון'
    ]
};

const Q3_CONCEPT_MATCHERS = Object.entries(Q3_CONCEPT_DICTIONARY).map(([group, terms]) => {
    const boundary = '[^\\p{L}\\p{M}\\p{N}_]';
    const phraseSeparator = '(?:\\s+|\\s*[-־]\\s*)';
    const alternatives = terms.map(term => term
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replaceAll(' ', phraseSeparator)).join('|');
    // Accept conjunction and subordinate prefixes on curated terms, never partial words.
    return [group, new RegExp(`(?:^|${boundary})ו?ש?(?:${alternatives})(?=$|${boundary})`, 'u')];
});

function evaluateQ3Response(rawText) {
    const text = typeof rawText === 'string' ? rawText : '';
    const rawLength = text.length;
    // Collapse consecutive whitespace so padding cannot satisfy the 55-char minimum
    const normalizedLength = text.trim().replace(/\s+/g, ' ').length;
    const isLengthValid = normalizedLength >= 55 && rawLength <= 255;

    // Ignore Hebrew vowel and cantillation marks for matching only.
    const conceptText = text.replace(/(?=\p{M})\p{Script=Hebrew}/gu, '');
    const matchedGroups = Q3_CONCEPT_MATCHERS.filter(([, matcher]) => matcher.test(conceptText))
        .map(([group]) => group);

    const isConceptsValid = matchedGroups.length >= 2;
    return {
        rawLength,
        normalizedLength,
        isLengthValid,
        matchedGroups,
        isConceptsValid,
        isValid: isLengthValid && isConceptsValid
    };
}

/**
 * Calculates raw assessment score based on SCORM_SPEC.md:
 * - Q1 correct ('c') = 45 points; otherwise 0.
 * - Q2: 15 points per correct option ('a', 'b', 'd'), up to 45 points; distractor 'c' = 0 points.
 * - Q3: 10 points for a valid response (without semantic evaluation).
 * Possible valid total scores: 10, 25, 40, 55, 70, 85, 100. Passing threshold: 60.
 */
function calculateAssessmentScore(q1Val, q2Vals, isQ3Valid = false) {
    let score = 0;

    // Q1 scoring (45 points)
    if (q1Val === 'c') {
        score += 45;
    }

    // Q2 scoring (15 points per correct option up to 45; 0 if 'c' is selected)
    if (!q2Vals.includes('c')) {
        const correctPicks = q2Vals.filter(v => ['a', 'b', 'd'].includes(v));
        score += correctPicks.length * 15;
    }

    // Q3 scoring (10 points for meeting validation rules)
    if (isQ3Valid) {
        score += 10;
    }

    return score;
}

/**
 * Reports the three assessment interactions to Moodle according to SCORM_SPEC.md (Milestone 2).
 * Verifies that cmi.interactions._count is a valid non-negative integer before proceeding.
 * Verifies the return value of every set() operation and reuses assigned interaction indices on retries.
 */
function reportAssessmentInteractions(q1Val, q2Vals, q3Val) {
    if (!scormState.isConnected) {
        return false;
    }

    // Determine or reuse base interaction index to prevent duplicate records on retries
    if (scormState.interactionBaseIndex === null) {
        const countRaw = window.pipwerks.SCORM.get('cmi.interactions._count');
        const trimmedCount = (typeof countRaw === 'string') ? countRaw.trim() : '';

        // Verification that count is a valid, non-negative whole integer (rejects '3abc', '2.5', '', negative, etc.)
        if (!/^\d+$/.test(trimmedCount)) {
            console.error(`[SCORM M2] Invalid cmi.interactions._count received from LMS: '${countRaw}'`);
            return false;
        }

        const count = parseInt(trimmedCount, 10);
        if (!Number.isSafeInteger(count) || count < 0) {
            console.error(`[SCORM M2] Out-of-bounds cmi.interactions._count received: ${count}`);
            return false;
        }

        scormState.interactionBaseIndex = count;
    }

    const baseIdx = scormState.interactionBaseIndex;
    const timeStr = formatScormTime();
    let allSetSuccessful = true;

    // Interaction 1: Q1_milo_goal (choice, single)
    const q1Result = (q1Val === 'c') ? 'correct' : 'wrong';
    allSetSuccessful = safeScormSet(`cmi.interactions.${baseIdx}.id`, 'Q1_milo_goal') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${baseIdx}.type`, 'choice') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${baseIdx}.student_response`, q1Val) && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${baseIdx}.correct_responses.0.pattern`, 'c') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${baseIdx}.result`, q1Result) && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${baseIdx}.time`, timeStr) && allSetSuccessful;

    // Interaction 2: Q2_milo_documentation (choice, multiple - sorted letters joined by comma)
    const sortedQ2 = [...q2Vals].sort().join(',');
    const q2Result = (sortedQ2 === 'a,b,d') ? 'correct' : 'wrong';
    const q2Idx = baseIdx + 1;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q2Idx}.id`, 'Q2_milo_documentation') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q2Idx}.type`, 'choice') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q2Idx}.student_response`, sortedQ2) && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q2Idx}.correct_responses.0.pattern`, 'a,b,d') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q2Idx}.result`, q2Result) && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q2Idx}.time`, timeStr) && allSetSuccessful;

    // Interaction 3: Q3_open_question (fill-in) - Note: correct_responses.0.pattern is NOT sent per spec
    // Enforce 255 character limit strictly without silent truncation
    if (q3Val.length > 255) {
        console.error('[SCORM M2] Q3 response exceeds 255 character limit:', q3Val.length);
        return false;
    }
    const q3Idx = baseIdx + 2;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q3Idx}.id`, 'Q3_open_question') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q3Idx}.type`, 'fill-in') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q3Idx}.student_response`, q3Val) && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q3Idx}.result`, 'neutral') && allSetSuccessful;
    allSetSuccessful = safeScormSet(`cmi.interactions.${q3Idx}.time`, timeStr) && allSetSuccessful;

    return allSetSuccessful;
}

/**
 * Initializes the SCORM connection once and manages early session setup
 */
function initScormSession() {
    if (scormState.isInitialized) return;
    scormState.isInitialized = true;

    const scorm = window.pipwerks?.SCORM;
    if (typeof scorm?.init !== 'function') {
        handleStandaloneMode();
        return;
    }

    // The wrapper must not set lesson status before we know the launch mode.
    scorm.handleCompletionStatus = false;
    try {
        scormState.isConnected = scorm.init();
    } catch {
        scormState.isConnected = false;
    }
    if (!scormState.isConnected) {
        handleStandaloneMode();
        return;
    }

    scormState.sessionStartedAt = performance.now();
    readLessonMode();
    scormState.initialLessonStatus = readScormValue('cmi.core.lesson_status')?.trim().toLowerCase() ?? '';
    scormState.assessmentAccess = getAssessmentAccess();
    readLearnerName();
    setupSessionTermination();

    if (scormState.assessmentAccess === 'attempt' && scormState.initialLessonStatus === 'not attempted') {
        try {
            if (safeScormSet('cmi.core.lesson_status', 'incomplete')) scorm.save();
        } catch {
            console.warn('[SCORM] Initial attempt status could not be saved.');
        }
    }
}

function readLessonMode() {
    const mode = readScormValue('cmi.core.lesson_mode')?.trim().toLowerCase();
    if (mode === 'review') {
        scormState.lessonMode = 'review';
        showStatusNotice('מצב סקירה: היחידה נפתחה לצפייה בלבד. שאלות ההערכה חסומות למענה ולעריכה.');
    } else if (mode === 'browse' || mode === 'preview') {
        scormState.lessonMode = 'browse';
        showStatusNotice('מצב תצוגה מקדימה: היחידה נפתחה לצפייה בלבד. שאלות ההערכה חסומות למענה.');
    } else {
        scormState.lessonMode = mode === 'normal' ? mode : 'unknown';
    }
}

function getAssessmentAccess() {
    const { lessonMode, initialLessonStatus } = scormState;
    if (lessonMode === 'browse') return 'preview';
    if (lessonMode !== 'normal' && lessonMode !== 'review') return 'locked';
    if (['passed', 'failed', 'completed'].includes(initialLessonStatus)) return 'submitted';
    if (lessonMode === 'normal' && ['not attempted', 'incomplete', 'browsed'].includes(initialLessonStatus)) {
        return 'attempt';
    }
    return 'locked';
}

function readScormValue(parameter) {
    const scorm = window.pipwerks.SCORM;
    try {
        const getValue = () => scorm.get(parameter);
        const value = parameter === 'cmi.suspend_data' ? withoutScormValueTrace(getValue) : getValue();
        return scorm.debug.getCode() === 0 && typeof value === 'string' ? value : null;
    } catch {
        return null;
    }
}

// The wrapper's trace includes values, so suppress it only for private data calls.
function withoutScormValueTrace(operation) {
    const debug = window.pipwerks.debug;
    const wasActive = debug.isActive;
    debug.isActive = false;
    try {
        return operation();
    } finally {
        debug.isActive = wasActive;
    }
}

/**
 * Parses raw learner name from cmi.core.student_name ("LastName, FirstName")
 * Returns only the first name for "LastName, FirstName",
 * or the single name if only one word is provided.
 * For ambiguous or invalid formats, returns null.
 */
function parseLearnerFirstName(rawName) {
    if (!rawName || typeof rawName !== 'string') {
        return null;
    }

    const trimmed = rawName.trim();
    if (!trimmed) {
        return null;
    }

    // Standard SCORM 1.2 format: "LastName, FirstName"
    if (trimmed.includes(',')) {
        const parts = trimmed.split(',');
        if (parts.length === 2) {
            const firstName = parts[1].trim();
            if (firstName.length > 0) {
                return firstName;
            }
        }
        return null;
    }

    // Single word name (e.g. "ישראל")
    const words = trimmed.split(/\s+/);
    if (words.length === 1 && words[0].length > 0) {
        return words[0];
    }

    // Ambiguous multi-word string without comma: do not guess
    return null;
}

/**
 * Reads learner name from LMS and updates greeting
 */
function readLearnerName() {
    if (!scormState.isConnected) return;

    try {
        const rawName = window.pipwerks.SCORM.get('cmi.core.student_name');
        const firstName = parseLearnerFirstName(rawName);

        if (firstName) {
            scormState.learnerName = firstName;
            displayLearnerName(firstName);
        } else {
            displayGenericGreeting();
        }
    } catch (e) {
        displayGenericGreeting();
    }
}

/**
 * Safely inserts the learner name into the Hero greeting using textContent
 */
function displayLearnerName(name) {
    const heroGreeting = document.getElementById('hero-greeting');
    if (!heroGreeting) return;

    heroGreeting.textContent = 'שלום ';
    const nameSpan = document.createElement('span');
    nameSpan.id = 'student-name';
    nameSpan.textContent = name;
    heroGreeting.appendChild(nameSpan);
    heroGreeting.appendChild(document.createTextNode('!'));
}

/**
 * Restores the generic Hero greeting without a name
 */
function displayGenericGreeting() {
    const heroGreeting = document.getElementById('hero-greeting');
    if (heroGreeting) {
        heroGreeting.textContent = 'שלום לך';
    }
}

/**
 * Displays an accessible status notice banner at the top of main content
 */
function showStatusNotice(message) {
    const container = document.getElementById('scorm-status-banner-container');
    const textElement = document.getElementById('scorm-status-text');

    if (container && textElement) {
        textElement.textContent = message;
        container.classList.remove('d-none');
    }
}

/**
 * Handles standalone mode when SCORM is unavailable or fails to initialize
 */
function handleStandaloneMode() {
    scormState.isConnected = false;
    showStatusNotice('היחידה פועלת מחוץ למערכת הלמידה. אפשר ללמוד ולענות על השאלות, אך התשובות והציון לא יישמרו.');
    displayGenericGreeting();
}

function reportScormSessionTime() {
    const { isConnected, assessmentAccess, sessionStartedAt } = scormState;
    if (!isConnected || assessmentAccess !== 'attempt' || sessionStartedAt === null) return;

    // CMITimespan supports up to four hour digits. Each write replaces the elapsed session total.
    const centisecondsPerHour = 360_000;
    const maxCentiseconds = 10_000 * centisecondsPerHour - 1;
    const elapsed = Math.floor((performance.now() - sessionStartedAt) / 10);
    const duration = Math.min(Math.max(elapsed, 0), maxCentiseconds);
    const hours = Math.floor(duration / centisecondsPerHour);
    const minutes = Math.floor(duration / 6_000) % 60;
    const seconds = Math.floor(duration / 100) % 60;
    const hundredths = duration % 100;
    const time = [String(hours).padStart(4, '0'), ...[minutes, seconds].map(value => String(value).padStart(2, '0'))];
    try {
        safeScormSet('cmi.core.session_time', time.join(':') + '.' + String(hundredths).padStart(2, '0'));
    } catch {
        console.warn('[SCORM] Session time could not be reported.');
    }
}

/**
 * Centralized, idempotent termination handler
 * Marks session as terminated only after quit() succeeds.
 * Sets isConnected to false to prevent further API calls.
 * Uses a separate guard to prevent concurrent termination attempts.
 */
function terminateScormSession() {
    if (!scormState.isConnected || scormState.isTerminated || scormState.isTerminationInProgress) {
        return false;
    }
    scormState.isTerminationInProgress = true;

    try {
        if (typeof window.pipwerks !== 'undefined' &&
            window.pipwerks.SCORM &&
            typeof window.pipwerks.SCORM.quit === 'function') {
            reportScormSessionTime();
            const quitSuccess = window.pipwerks.SCORM.quit();
            if (quitSuccess) {
                scormState.isTerminated = true;
                scormState.isConnected = false;
            }
            return quitSuccess;
        }
    } catch {
        // An unconfirmed closure leaves the session eligible for the exit handler.
    } finally {
        scormState.isTerminationInProgress = false;
    }
    return false;
}

/**
 * Registers beforeunload and pagehide events to safely terminate the session on window exit
 */
function setupSessionTermination() {
    window.addEventListener('beforeunload', terminateScormSession);
    window.addEventListener('pagehide', terminateScormSession);
}
