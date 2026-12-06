/**
 * המרכז הישראלי לכלבי נחייה — יחידת למידה "מגדירים מטרה לאימון יומי"
 * קובץ התנהגות ראשי (Vanilla JavaScript ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
    initScormSession();
    initScrollProgress();
    initNavbarAutoClose();
    initNavHighlight();
    initHeroCta();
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

/**
 * סגירה אוטומטית של תפריט המבורגר במובייל בעת בחירת קישור
 */
function initNavbarAutoClose() {
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const navbarCollapse = document.getElementById('navbarMainContent');
    if (!navbarCollapse) return;

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navbarCollapse.classList.contains('show') && typeof bootstrap !== 'undefined') {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse) || new bootstrap.Collapse(navbarCollapse, { toggle: false });
                bsCollapse.hide();
            }
        });
    });
}

/**
 * הדגשת פריט הניווט הפעיל בהתאם למיקום הגלילה (Scrollspy)
 */
function initNavHighlight() {
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const sections = document.querySelectorAll('main > section[id]');

    function highlightCurrentSection() {
        const scrollPos = (window.scrollY || document.documentElement.scrollTop) + 120; // קיזוז גובה הסרגל

        sections.forEach(section => {
            if (section.classList.contains('d-none')) return;
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                        link.setAttribute('aria-current', 'page');
                    } else {
                        link.classList.remove('active');
                        link.removeAttribute('aria-current');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', highlightCurrentSection, { passive: true });
}

/**
 * ניווט נגיש וחלק מכפתור ההנעה לפעולה בפתיחה אל שלב 1
 */
function initHeroCta() {
    const ctaBtn = document.getElementById('hero-cta-btn');
    if (!ctaBtn) return;

    ctaBtn.addEventListener('click', (e) => {
        const targetSection = document.getElementById('section-milo-card');
        if (targetSection) {
            e.preventDefault();
            targetSection.scrollIntoView({ behavior: 'smooth' });
            targetSection.setAttribute('tabindex', '-1');
            targetSection.focus({ preventScroll: true });
        }
    });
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
            content: 'תגובה לעצירות ולשינויים בדרך תיבחן לעומק במפגשים הבאים לאחר שמילו יכיר את תוואי המסלול החדש. מיקוד בנושא אחד מונע עומס על הכלב ועליכם.'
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

    const q1Fieldset = document.getElementById('q1-fieldset');
    const q1Error = document.getElementById('q1-error');
    const q1Feedback = document.getElementById('q1-feedback');

    const q2Fieldset = document.getElementById('q2-fieldset');
    const q2Error = document.getElementById('q2-error');
    const q2Feedback = document.getElementById('q2-feedback');

    const q3Textarea = document.getElementById('q3-open-answer');
    const q3CharCount = document.getElementById('q3-char-count');
    const q3LimitStatus = document.getElementById('q3-limit-status');
    const q3LenIndicator = document.getElementById('q3-len-indicator');
    const q3ConceptsIndicator = document.getElementById('q3-concepts-indicator');
    const q3ConceptsIndicatorText = document.getElementById('q3-concepts-indicator-text');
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
    const assessmentModeNotice = document.getElementById('assessment-mode-notice');
    const assessmentModeNoticeTitle = document.getElementById('assessment-mode-notice-title');
    const assessmentModeNoticeText = document.getElementById('assessment-mode-notice-text');

    // Track whether assessment has been checked and locked
    let isAssessmentSubmitted = false;
    let q3OverflowTimer = 0;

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

    function updateQ3Counter() {
        const count = q3Textarea.value.length;
        const limit = q3Textarea.maxLength;
        const attemptedOverflow = q3OverflowTimer !== 0;
        q3CharCount.textContent = `${attemptedOverflow ? limit + 1 : count}/${limit}`;
        q3CharCount.classList.toggle('is-over-limit', attemptedOverflow);

        const status = attemptedOverflow ? 'לא ניתן להוסיף תווים מעבר למגבלה.' :
            count === limit ? 'הגעתם למגבלת 255 התווים.' : '';
        if (q3LimitStatus.textContent !== status) q3LimitStatus.textContent = status;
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
    function updateQ3Indicators() {
        if (!q3Textarea) return { isValid: false };

        const evaluation = evaluateQ3Response(q3Textarea.value);
        updateQ3Counter();
        if (q3LenIndicator) {
            q3LenIndicator.setAttribute('data-valid', evaluation.isLengthValid ? 'true' : 'false');
            const icon = q3LenIndicator.querySelector('.q3-status-icon');
            if (icon) icon.textContent = evaluation.isLengthValid ? '✓' : '○';
        }
        if (q3ConceptsIndicator && q3ConceptsIndicatorText) {
            q3ConceptsIndicator.setAttribute('data-valid', evaluation.isConceptsValid ? 'true' : 'false');
            const icon = q3ConceptsIndicator.querySelector('.q3-status-icon');
            if (icon) icon.textContent = evaluation.isConceptsValid ? '✓' : '○';
            q3ConceptsIndicatorText.textContent = `לפחות 2 מושגים מהרשימה (${Math.min(evaluation.matchedGroups.length, 4)}/2)`;
        }
        q3ConceptPills.forEach(pill => {
            const groupKey = pill.getAttribute('data-concept');
            pill.setAttribute('data-matched', evaluation.matchedGroups.includes(groupKey) ? 'true' : 'false');
        });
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

    // נעילת שדות המבדק לאחר בדיקה תקינה
    function lockAssessmentFields() {
        isAssessmentSubmitted = true;

        // נעילת שאלות 1 ו-2 (שמירה על קריאות וסימון נגיש)
        const allInputs = form.querySelectorAll('input[name="question1"], input[name="question2"]');
        allInputs.forEach(input => {
            input.disabled = true;
            const label = input.closest('.choice-label');
            if (label) {
                label.classList.add('is-locked');
            }
        });

        // נעילת שאלה 3 (קריאה בלבד)
        if (q3Textarea) {
            q3Textarea.readOnly = true;
        }

        // הסתרת כפתור הבדיקה והנחיית המילוי לאחר הגשה מוצלחת
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.setAttribute('aria-disabled', 'true');
            submitBtn.classList.add('d-none');
        }
        const guidanceText = document.getElementById('submit-guidance-text');
        if (guidanceText) {
            guidanceText.classList.add('d-none');
        }
    }

    // נעילת המבדק וחשיפת הסיכום במצב צפייה בלבד (תצוגה מקדימה / סקירה)
    function applyViewOnlyMode(mode) {
        isAssessmentSubmitted = true;

        // 1. הצגת הודעת מצב מותאמת בראש פרק ההערכה
        if (assessmentModeNotice && assessmentModeNoticeTitle && assessmentModeNoticeText) {
            if (mode === 'browse') {
                assessmentModeNoticeTitle.textContent = 'מצב תצוגה מקדימה – צפייה בלבד';
                assessmentModeNoticeText.textContent = 'במצב זה ניתן לצפות בתוכני היחידה ובשאלות ההערכה בלבד. כדי לענות על השאלות, לקבל משוב ולהגיש את הלומדה, יש להיכנס במצב למידה רגיל.';
            } else if (mode === 'review') {
                assessmentModeNoticeTitle.textContent = 'מצב סקירה – צפייה בלבד';
                assessmentModeNoticeText.textContent = 'היחידה נפתחה במצב סקירה. במצב זה ניתן לעיין בתוכני הלמידה ובשאלות. לא ניתן לשנות תשובות או להגיש שוב.';
            }
            assessmentModeNotice.classList.remove('d-none');
        }

        // 2. נעילת שאלות 1 ו-2 (חסימת עכבר ומקלדת תוך שמירה על קריאות מלאה)
        const allInputs = form.querySelectorAll('input[name="question1"], input[name="question2"]');
        allInputs.forEach(input => {
            input.disabled = true;
            input.setAttribute('aria-disabled', 'true');
            input.tabIndex = -1;
            const label = input.closest('.choice-label');
            if (label) {
                label.classList.add('is-locked');
            }
        });

        // נעילת שאלה 3 (חסימת עכבר ומקלדת)
        if (q3Textarea) {
            q3Textarea.disabled = true;
            q3Textarea.readOnly = true;
            q3Textarea.setAttribute('aria-disabled', 'true');
            q3Textarea.tabIndex = -1;
        }

        // 3. הסתרת כפתור הבדיקה והנחייתו
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.setAttribute('aria-disabled', 'true');
            submitBtn.classList.add('d-none');
        }
        const guidanceText = document.getElementById('submit-guidance-text');
        if (guidanceText) {
            guidanceText.classList.add('d-none');
        }

        // 4. חשיפת הסיכום ופריט הניווט, והסתרת כפתור ההגשה
        if (summarySection) {
            summarySection.classList.remove('d-none');
        }
        if (navItemSummary) {
            navItemSummary.classList.remove('d-none');
        }
        if (finalLmsSubmitBtn) {
            finalLmsSubmitBtn.disabled = true;
            finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
            finalLmsSubmitBtn.classList.add('d-none');
        }

        // עדכון מד ההתקדמות בעקבות חשיפת הסיכום
        window.dispatchEvent(new Event('scroll'));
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

    // מצב התחלתי של כפתור הבדיקה ונעילה במצב צפייה בלבד בעת טעינת הדף
    const isViewOnlyMode = (scormState.lessonMode === 'browse' || scormState.lessonMode === 'review');
    if (isViewOnlyMode) {
        applyViewOnlyMode(scormState.lessonMode);
    } else {
        updateSubmitButtonState();
    }

    // טיפול בהגשת הטופס
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Prevent duplicate checking or view-only mode submission
        if (isAssessmentSubmitted || scormState.lessonMode === 'browse' || scormState.lessonMode === 'review') {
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

        // בדיקת שאלה 1
        let isQ1Correct = false;
        if (q1Feedback) {
            if (selectedQ1.value === 'c') {
                isQ1Correct = true;
                renderQuestionFeedback(q1Feedback, 'feedback-success', feedbackTexts.q1.correct);
            } else if (selectedQ1.value === 'a') {
                renderQuestionFeedback(q1Feedback, 'feedback-error', feedbackTexts.q1.errA);
            } else if (selectedQ1.value === 'b') {
                renderQuestionFeedback(q1Feedback, 'feedback-error', feedbackTexts.q1.errB);
            }
        }

        // בדיקת שאלה 2
        let isQ2Correct = false;
        const selectedQ2Values = selectedQ2Checkboxes.map(cb => cb.value);
        const hasC = selectedQ2Values.includes('c');
        const hasA = selectedQ2Values.includes('a');
        const hasB = selectedQ2Values.includes('b');
        const hasD = selectedQ2Values.includes('d');

        if (q2Feedback) {
            if (hasC) {
                // מצב קצה: סומן מסיח ג' - תמיד שגוי
                renderQuestionFeedback(q2Feedback, 'feedback-error', feedbackTexts.q2.distractorC);
            } else if (hasA && hasB && hasD && selectedQ2Values.length === 3) {
                // מענה מלא ותקין (א', ב', ד' בלבד)
                isQ2Correct = true;
                renderQuestionFeedback(q2Feedback, 'feedback-success', feedbackTexts.q2.correct);
            } else {
                // ללא ג', אך חסר אחד מתוך א', ב', ד'
                renderQuestionFeedback(q2Feedback, 'feedback-partial', feedbackTexts.q2.partial);
            }
        }

        // Acknowledge the open response without grading its meaning.
        if (q3Feedback) {
            q3Feedback.classList.remove('d-none');
            q3Feedback.querySelector('.question-feedback-message').textContent = 'תשובתך התקבלה בהצלחה.';
        }

        // נעילת המבדק למניעת עריכה חוזרת או עיבוד משוב כפול
        lockAssessmentFields();

        // Reveal the Summary and its links after checking, regardless of the score.
        if (summarySection) {
            summarySection.classList.remove('d-none');
            summaryLink?.classList.remove('d-none');
        }
        if (navItemSummary) {
            navItemSummary.classList.remove('d-none');
        }

        // עדכון מד ההתקדמות בעקבות שינוי גובה העמוד
        window.dispatchEvent(new Event('scroll'));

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

    // כפתור סיום והגשת הלומדה (בתחתית הסיכום)
    if (finalLmsSubmitBtn) {
        finalLmsSubmitBtn.addEventListener('click', () => {
            if (finalLmsSubmitBtn.disabled) return;

            // 1. מצב Standalone (מחוץ ל-LMS) — שימור ההתנהגות המאושרת במלואה
            if (!scormState.isConnected) {
                if (standaloneCompletionMsg) {
                    standaloneCompletionMsg.classList.remove('d-none');
                    standaloneCompletionMsg.focus();
                }
                finalLmsSubmitBtn.disabled = true;
                finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
                if (standaloneCompletionMsg && scormState.lessonMode === 'normal') {
                    queueCompletionConfetti(standaloneCompletionMsg);
                }
                return;
            }

            // 2. הגנה על מצבי צפייה (review) וסיור (browse) לפי מפרט SCORM
            if (scormState.lessonMode === 'review' || scormState.lessonMode === 'browse') {
                showStatusNotice('מצב צפייה/סיור: היחידה נפתחה לצפייה בלבד. תשובות חדשות אינן נשמרות.');
                return;
            }

            // 3. מניעת הגשה חוזרת אם הלומדה כבר הוגשה סופית בהצלחה, או כשהגשה בתהליך
            if (scormState.isFinalSubmitted || scormState.isSubmitting) {
                return;
            }

            // 4. Retrieve locked answers and validate Q3
            const selectedQ1 = form.querySelector('input[name="question1"]:checked');
            const selectedQ2Checkboxes = Array.from(form.querySelectorAll('input[name="question2"]:checked'));
            const q3RawVal = q3Textarea ? q3Textarea.value : '';
            const q3Eval = evaluateQ3Response(q3RawVal);

            if (!selectedQ1 || selectedQ2Checkboxes.length === 0 || !q3Eval.isValid) {
                console.warn('[SCORM M3] Cannot report submission: locked answers are missing or invalid.');
                return;
            }

            const q1Val = selectedQ1.value;
            const q2Vals = selectedQ2Checkboxes.map(cb => cb.value);

            // ניקוי הודעת שגיאה קודמת בעת ניסיון חוזר
            if (moodleErrorMsg) {
                moodleErrorMsg.classList.add('d-none');
            }

            // נעילת כפתור למניעת לחיצות כפולות במקביל
            scormState.isSubmitting = true;
            finalLmsSubmitBtn.disabled = true;
            finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');

            let isInteractionsSuccess = scormState.isInteractionsReported;
            let isScoreSuccess = false;
            let isStatusSuccess = false;
            let isSavedSuccessfully = false;

            try {
                // 5. Report interactions (preserving original Q3 response)
                if (!isInteractionsSuccess) {
                    isInteractionsSuccess = reportAssessmentInteractions(q1Val, q2Vals, q3RawVal);
                    if (!isInteractionsSuccess) {
                        scormState.isSubmitting = false;
                        finalLmsSubmitBtn.disabled = false;
                        finalLmsSubmitBtn.setAttribute('aria-disabled', 'false');
                        if (moodleErrorMsg) {
                            moodleErrorMsg.classList.remove('d-none');
                            moodleErrorMsg.focus();
                        }
                        return;
                    }
                    scormState.isInteractionsReported = true;
                }

                // 6. Calculate and report score (SCORM 1.2: cmi.core.score.raw, min, max)
                const finalScore = calculateAssessmentScore(q1Val, q2Vals, q3Eval.isValid);
                const isScoreRawOk = safeScormSet('cmi.core.score.raw', finalScore);
                const isScoreMinOk = safeScormSet('cmi.core.score.min', '0');
                const isScoreMaxOk = safeScormSet('cmi.core.score.max', '100');

                if (isScoreRawOk && isScoreMinOk && isScoreMaxOk) {
                    isScoreSuccess = true;
                } else {
                    scormState.isSubmitting = false;
                    finalLmsSubmitBtn.disabled = false;
                    finalLmsSubmitBtn.setAttribute('aria-disabled', 'false');
                    if (moodleErrorMsg) {
                        moodleErrorMsg.classList.remove('d-none');
                        moodleErrorMsg.focus();
                    }
                    return;
                }

                // 7. קביעת סטטוס הלמידה (cmi.core.lesson_status):
                // ציון >= 60 מזכה ב-passed, אחרת failed.
                // שימור סטטוס: אם הניסיון כבר הוגדר כ-passed, לעולם לא מורידים ל-failed.
                let calculatedStatus = (finalScore >= 60) ? 'passed' : 'failed';
                let finalStatus = calculatedStatus;
                if (scormState.initialLessonStatus === 'passed' && calculatedStatus === 'failed') {
                    finalStatus = 'passed';
                }

                isStatusSuccess = safeScormSet('cmi.core.lesson_status', finalStatus);
                if (!isStatusSuccess) {
                    scormState.isSubmitting = false;
                    finalLmsSubmitBtn.disabled = false;
                    finalLmsSubmitBtn.setAttribute('aria-disabled', 'false');
                    if (moodleErrorMsg) {
                        moodleErrorMsg.classList.remove('d-none');
                        moodleErrorMsg.focus();
                    }
                    return;
                }

                // 8. שמירת הנתונים ב-LMS (Commit) ובדיקת הצלחת ה-save()
                isSavedSuccessfully = window.pipwerks.SCORM.save();
                if (!isSavedSuccessfully) {
                    scormState.isSubmitting = false;
                    finalLmsSubmitBtn.disabled = false;
                    finalLmsSubmitBtn.setAttribute('aria-disabled', 'false');
                    if (moodleErrorMsg) {
                        moodleErrorMsg.classList.remove('d-none');
                        moodleErrorMsg.focus();
                    }
                    return;
                }

                // שמירה הצליחה ב-LMS! ננעל את ההגשה סופית
                scormState.isFinalSubmitted = true;
                scormState.isSubmitting = false;
                finalLmsSubmitBtn.disabled = true;
                finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');

                // 9. סיום סשן SCORM יזום (quit) לאחר שמירה מוצלחת
                let quitSuccess = false;
                try {
                    quitSuccess = window.pipwerks.SCORM.quit();
                    if (quitSuccess) {
                        scormState.isTerminated = true;
                        scormState.isConnected = false;
                    }
                } catch (qErr) {
                    console.warn('[SCORM M3] quit() encountered an error, but data was saved:', qErr);
                }

                // 10. הצגת משוב סיום נגיש בהתאם לסטטוס ולציון
                if (moodleM2SuccessMsg) {
                    if (moodleSuccessTitle) {
                        if (calculatedStatus === 'passed') {
                            moodleSuccessTitle.textContent = 'יחידת הלמידה הושלמה בהצלחה!';
                        } else {
                            moodleSuccessTitle.textContent = 'סיימתם את יחידת הלמידה!';
                        }
                    }

                    if (moodleSuccessDetails) {
                        const passNotice = (calculatedStatus === 'passed')
                            ? 'עברתם את רף המעבר בהצלחה.'
                            : 'הציון אינו עובר את רף המעבר (60).';
                        const preservedStatusNotice = finalStatus !== calculatedStatus
                            ? ' סטטוס המעבר שנשמר קודם נשאר בתוקף.' : '';
                        moodleSuccessDetails.textContent = `ציונכם במבדק: ${finalScore} מתוך 100. ${passNotice}${preservedStatusNotice} הנתונים נשמרו במערכת.`;
                    }

                    if (moodleSessionDetails && !quitSuccess) {
                        moodleSessionDetails.textContent = 'לא התקבל אישור שהסשן נסגר.';
                    }

                    moodleM2SuccessMsg.classList.remove('d-none');
                    moodleM2SuccessMsg.focus();

                    const isRevisitedAttempt = ['passed', 'failed', 'completed'].includes(scormState.initialLessonStatus);
                    if (quitSuccess && scormState.lessonMode === 'normal' && !isRevisitedAttempt) {
                        queueCompletionConfetti(moodleM2SuccessMsg);
                    }
                }
            } catch (err) {
                console.error('[SCORM M3] Unexpected error during final submission sequence:', err);

                // אם השמירה ב-LMS כבר הצליחה וקרתה תקלת ממשק לאחריה, נשמור על נעילת ההגשה למניעת כפילויות
                if (isSavedSuccessfully) {
                    scormState.isFinalSubmitted = true;
                    scormState.isSubmitting = false;
                    finalLmsSubmitBtn.disabled = true;
                    finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
                    if (moodleM2SuccessMsg) {
                        moodleM2SuccessMsg.classList.remove('d-none');
                        moodleM2SuccessMsg.focus();
                    }
                } else {
                    // השמירה ב-LMS לא הצליחה: אפשר ניסיון חוזר והצג שגיאה
                    scormState.isSubmitting = false;
                    finalLmsSubmitBtn.disabled = false;
                    finalLmsSubmitBtn.setAttribute('aria-disabled', 'false');
                    if (moodleErrorMsg) {
                        moodleErrorMsg.classList.remove('d-none');
                        moodleErrorMsg.focus();
                    }
                }
            }
        });
    }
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
    if (!panel.isConnected || document.hidden || reducedMotion.matches ||
        document.querySelector('.completion-confetti')) return;

    const layer = document.createElement('canvas');
    const context = layer.getContext('2d');
    if (!context) return;

    layer.className = 'completion-confetti';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);

    const theme = getComputedStyle(panel);
    const palette = ['--bg-hero-footer', '--color-green-secondary', '--action-primary', '--focus-ring', '--bg-light-green']
        .map(token => theme.getPropertyValue(token).trim());
    const lightOutline = theme.getPropertyValue('--surface-card').trim();
    const duration = 4050;
    let width;
    let height;
    let frame;

    function resizeCanvas() {
        ({ width, height } = layer.getBoundingClientRect());
        if (!width || !height) return;
        const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4000000 / (width * height)));
        layer.width = Math.ceil(width * scale);
        layer.height = Math.ceil(height * scale);
        context.setTransform(layer.width / width, 0, 0, layer.height / height, 0, 0);
    }

    resizeCanvas();
    const density = Math.round(Math.min(220, Math.max(92, 70 + width * height / 7800)));
    const particles = Array.from({ length: density }, (_, index) => ({
        direction: index % 2 === 0 ? 1 : -1,
        launch: Math.random() * 0.26 + (index % 6 < 2 ? 0.36 : 0),
        originY: 0.32 + Math.random() * 0.6,
        reach: 0.15 + Math.random() * 0.83,
        lift: 0.72 + Math.random() * 1.35,
        fall: 0.28 + Math.random() * 0.36,
        sway: 0.012 + Math.random() * 0.035,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 15,
        tumble: 4 + Math.random() * 9,
        size: 4 + Math.random() * 7,
        round: index % 5 === 0,
        fill: palette[index % palette.length],
        outline: index % palette.length < 2 ? lightOutline : palette[0]
    }));

    function draw(timestamp) {
        const elapsed = timestamp - startedAt;
        if (elapsed >= duration || document.hidden || reducedMotion.matches) {
            removeConfetti();
            return;
        }

        context.clearRect(0, 0, width, height);
        const fade = Math.min(1, (duration - elapsed) / 520);
        const sizeScale = width < 600 ? 0.82 : 1;

        for (const piece of particles) {
            const age = elapsed / 1000 - piece.launch;
            if (age < 0) continue;

            // Launch energy decays while falling speed builds toward a limit.
            const rise = (1 - Math.exp(-1.55 * age)) / 1.55;
            const sweep = piece.reach * (1 - Math.exp(-2.75 * age));
            const sway = piece.sway * (Math.sin(age * 3.5 + piece.phase) - Math.sin(piece.phase));
            const x = ((piece.direction === 1 ? 0 : 1) + piece.direction * (sweep + sway)) * width;
            const y = (piece.originY - piece.lift * rise + piece.fall * (age - rise)) * height;
            const size = piece.size * sizeScale;
            if (x < -size || x > width + size || y < -size || y > height + size) continue;

            context.save();
            context.translate(x, y);
            context.rotate(piece.phase + age * piece.spin);
            context.scale(1, 0.27 + 0.73 * Math.abs(Math.cos(age * piece.tumble + piece.phase)));
            context.globalAlpha = fade * Math.min(1, age * 12);
            context.fillStyle = piece.fill;
            context.strokeStyle = piece.outline;
            context.lineWidth = 0.8;
            context.beginPath();
            if (piece.round) {
                context.ellipse(0, 0, size * 0.48, size * 0.48, 0, 0, Math.PI * 2);
            } else {
                context.rect(-size * 0.36, -size * 0.62, size * 0.72, size * 1.24);
            }
            context.fill();
            context.stroke();
            context.restore();
        }

        frame = requestAnimationFrame(draw);
    }

    function removeConfetti() {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        reducedMotion.removeEventListener('change', removeConfetti);
        window.removeEventListener('pagehide', removeConfetti);
        layer.remove();
        layer.width = 0;
        layer.height = 0;
    }

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(layer);
    reducedMotion.addEventListener('change', removeConfetti, { once: true });
    window.addEventListener('pagehide', removeConfetti, { once: true });
    const startedAt = performance.now();
    frame = requestAnimationFrame(draw);
}

/* ==========================================================================
   SCORM 1.2 Integration - Milestones 1 & 2
   Lifecycle management, learner name retrieval, lesson mode, standalone logic
   and Milestone 2 assessment interaction reporting (cmi.interactions.*)
   ========================================================================== */

/**
 * Global state object for SCORM integration
 */
const scormState = {
    isInitialized: false,
    isConnected: false,
    isTerminated: false,
    isTerminationInProgress: false, // Guard against concurrent termination attempts
    lessonMode: 'normal', // 'normal' | 'review' | 'browse'
    learnerName: '',
    initialLessonStatus: '', // Preserves initial cmi.core.lesson_status to protect passed status from being downgraded
    interactionBaseIndex: null, // Preserves and reuses assigned indices to prevent duplicate records during retries
    isInteractionsReported: false, // Tracks whether interactions were reported to prevent duplicate calls on retry
    isFinalSubmitted: false, // Tracks whether the full submission sequence completed successfully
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
    const success = window.pipwerks.SCORM.set(parameter, String(value));
    if (!success) {
        const code = (window.pipwerks.SCORM.debug && typeof window.pipwerks.SCORM.debug.getCode === 'function')
            ? window.pipwerks.SCORM.debug.getCode()
            : 'unknown';
        const info = (window.pipwerks.SCORM.debug && typeof window.pipwerks.SCORM.debug.getInfo === 'function')
            ? window.pipwerks.SCORM.debug.getInfo(code)
            : '';
        console.warn(`[SCORM] set failed for '${parameter}' = '${value}'. Error code: ${code}, info: ${info}`);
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
    if (scormState.isInitialized) {
        return;
    }
    scormState.isInitialized = true;

    // Check if pipwerks wrapper is loaded
    const isWrapperAvailable = typeof window.pipwerks !== 'undefined' &&
        window.pipwerks.SCORM &&
        typeof window.pipwerks.SCORM.init === 'function';

    if (!isWrapperAvailable) {
        handleStandaloneMode();
        return;
    }

    try {
        const initSuccess = window.pipwerks.SCORM.init();
        if (initSuccess) {
            scormState.isConnected = true;

            // Read lesson mode
            readLessonMode();

            // Read initial lesson status to protect existing 'passed' status from being downgraded
            readInitialLessonStatus();

            // Read and display learner name
            readLearnerName();

            // Setup idempotent beforeunload and pagehide listeners to terminate session gracefully
            setupSessionTermination();
        } else {
            handleStandaloneMode();
        }
    } catch (err) {
        handleStandaloneMode();
    }
}

/**
 * Reads cmi.core.lesson_mode and updates UI if in review or browse mode
 */
function readLessonMode() {
    if (!scormState.isConnected) return;

    try {
        const mode = window.pipwerks.SCORM.get('cmi.core.lesson_mode');
        if (mode === 'review') {
            scormState.lessonMode = 'review';
            showStatusNotice('היחידה נפתחה לצפייה בלבד. תשובות חדשות לא יישמרו.');
        } else if (mode === 'browse' || mode === 'preview') {
            scormState.lessonMode = 'browse';
            showStatusNotice('מצב תצוגה מקדימה: היחידה נפתחה לצפייה בלבד. שאלות ההערכה חסומות למענה.');
        } else {
            scormState.lessonMode = 'normal';
        }
    } catch (e) {
        scormState.lessonMode = 'normal';
    }
}

/**
 * Reads initial cmi.core.lesson_status to preserve an existing 'passed' status across retries in the same attempt
 */
function readInitialLessonStatus() {
    if (!scormState.isConnected) return;
    try {
        const status = window.pipwerks.SCORM.get('cmi.core.lesson_status');
        if (typeof status === 'string') {
            scormState.initialLessonStatus = status.trim().toLowerCase();
        }
    } catch (e) {
        scormState.initialLessonStatus = '';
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

/**
 * Centralized, idempotent termination handler
 * Marks session as terminated only after quit() succeeds.
 * Sets isConnected to false to prevent further API calls.
 * Uses a separate guard to prevent concurrent termination attempts.
 */
function terminateScormSession() {
    if (!scormState.isConnected || scormState.isTerminated || scormState.isTerminationInProgress) {
        return;
    }
    scormState.isTerminationInProgress = true;

    try {
        if (typeof window.pipwerks !== 'undefined' &&
            window.pipwerks.SCORM &&
            typeof window.pipwerks.SCORM.quit === 'function') {
            const quitSuccess = window.pipwerks.SCORM.quit();
            if (quitSuccess) {
                scormState.isTerminated = true;
                scormState.isConnected = false;
            }
        }
    } catch (e) {
        // Silently catch error on window exit
    } finally {
        scormState.isTerminationInProgress = false;
    }
}

/**
 * Registers beforeunload and pagehide events to safely terminate the session on window exit
 */
function setupSessionTermination() {
    window.addEventListener('beforeunload', terminateScormSession);
    window.addEventListener('pagehide', terminateScormSession);
}
