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
    initDocKnowledgeCheck();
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
            title: 'למה זה נבחר?',
            badge: 'נבחר למפגש היום',
            badgeClass: 'bg-success',
            content: 'מכיוון שזהו המפגש הראשון במסלול החדש, נרצה לבחון כיצד מילו מגיב לגירויים שעשויים להופיע לאורך הדרך. שאר הנושאים נשארים חלק מהתוכנית, אך אינם מוקד ההערכה של מפגש זה.',
            boxClass: 'is-selected-topic'
        },
        '2': {
            title: 'מדוע נושא זה אינו המוקד המרכזי היום?',
            badge: 'חלק מתוכנית האימון',
            badgeClass: 'bg-secondary',
            content: 'שמירה על רצף הליכה במסלול היא חלק חשוב מתוכנית האימון של מילו, אך במפגש היכרות ראשון בסביבה חדשה טבעי שיופיעו הסחות דעת. לכן עדיף לבודד תחילה את התגובה לגירויים סביבתיים.',
            boxClass: 'is-secondary-topic'
        },
        '3': {
            title: 'מדוע נושא זה אינו המוקד המרכזי היום?',
            badge: 'חלק מתוכנית האימון',
            badgeClass: 'bg-secondary',
            content: 'תגובה לעצירות ולשינויים בדרך תיבחן לעומק במפגשים הבאים לאחר שמילו יכיר את תוואי המסלול החדש. מיקוד בנושא אחד מונע עומס על הכלב ועליכם.',
            boxClass: 'is-secondary-topic'
        }
    };

    topicButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const topicKey = btn.getAttribute('data-topic');
            const data = topicData[topicKey];
            if (!data) return;

            // עדכון מצב הכפתורים
            topicButtons.forEach(b => {
                const isCurrent = (b === btn);
                b.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
                b.classList.toggle('active', isCurrent);
            });

            // הצגת ההסבר
            explanationPanel.classList.remove('d-none', 'is-selected-topic', 'is-secondary-topic');
            explanationPanel.classList.add(data.boxClass);
            explanationPanel.innerHTML = `
                <div class="d-flex align-items-center gap-2 mb-2">
                    <span class="badge ${data.badgeClass} text-white py-1 px-2 fs-6">${data.badge}</span>
                    <h5 class="h6 mb-0 fw-bold">${data.title}</h5>
                </div>
                <p class="mb-0 text-dark">${data.content}</p>
            `;
        });
    });
}

/**
 * התנסות אינטראקטיבית קצרה: השפעת בחירת המטרה על המפגש והתיעוד (שלב 2)
 * כולל תמיכה מלאה בהתנהגות רספונסיבית: אקורדיון אנכי חלק במובייל וחלונית משותפת בדסקטופ
 */
function initMiniActivity() {
    const activityButtons = document.querySelectorAll('.mini-activity-btn');
    const resultPanel = document.getElementById('mini-activity-result-panel');
    if (!activityButtons.length) return;

    let currentSelectedGoal = null;

    const activityData = {
        'a': {
            title: 'מטרה ממוקדת (ניסוח אידיאלי)',
            badge: 'מיקוד מצוין',
            badgeClass: 'bg-success text-white',
            boxClass: 'result-focused',
            during: 'רוכב אופניים חולף — מילו נעצר ונדרשת התערבות לחזרה להליכה.',
            documentation: '“חלפו שני רוכבי אופניים. בפעם הראשונה מילו נעצר ונדרשה התערבות; בפעם השנייה המשיך ללא התערבות.”',
            lesson: 'המטרה הוגדרה היטב, ולכן ניתן היה לתעד עובדות מדויקות המאפשרות להסיק מסקנות לאימון הבא.'
        },
        'b': {
            title: 'מטרה כללית',
            badge: 'ניסוח עמום',
            badgeClass: 'bg-warning text-dark',
            boxClass: 'result-general',
            during: 'רוכב אופניים חולף — מילו נעצר לרגע וקשה להחליט אם זה נחשב “התנהג יפה”.',
            documentation: '“היה אימון בסדר, מילו קצת הסתקרן מאופניים.” (חסר מידע לפעם הבאה).',
            lesson: 'כאשר המטרה אינה מגדירה התנהגות נצפית, התיעוד נשאר סובייקטיבי ולא מאפשר לקבל החלטות המשך מקצועיות.'
        },
        'c': {
            title: 'מטרה עמוסה',
            badge: 'עומס תצפית',
            badgeClass: 'bg-danger text-white',
            boxClass: 'result-overloaded',
            during: 'רוכב אופניים חולף בזמן בדיקת פנייה ועצירה — עומס תצפית ומאבדים מיקוד.',
            documentation: 'פרטים חלקיים על צמתים ופניות, ללא מידע ברור על תגובת מילו לגירוי.',
            lesson: 'ניסיון לבחון יותר מדי נושאים בבת אחת מוביל לפיזור קשב, לתסכול ולתיעוד חסר.'
        }
    };

    function buildFeedbackHtml(data) {
        return `
            <div class="d-flex align-items-center gap-2 mb-3">
                <span class="badge ${data.badgeClass} py-1 px-2 fs-6">${data.badge}</span>
                <h4 class="h5 mb-0 fw-bold">${data.title}</h4>
            </div>
            <div class="row g-3 mb-2">
                <div class="col-12 col-md-6">
                    <div class="p-3 bg-white rounded-2 border h-100">
                        <strong class="d-block text-navy mb-1">
                            <span aria-hidden="true">👁️ </span>במהלך המפגש:
                        </strong>
                        <p class="mb-0 text-dark">${data.during}</p>
                    </div>
                </div>
                <div class="col-12 col-md-6">
                    <div class="p-3 bg-white rounded-2 border h-100">
                        <strong class="d-block text-navy mb-1">
                            <span aria-hidden="true">📝 </span>תיעוד שמתקבל בסיום:
                        </strong>
                        <p class="mb-0 text-dark">${data.documentation}</p>
                    </div>
                </div>
            </div>
            <div class="mt-2 small text-muted">
                <strong>משמעות הדרכתית:</strong> ${data.lesson}
            </div>
        `;
    }

    function renderState() {
        const isDesktop = (window.innerWidth >= 768);

        // עדכון מצב הכפתורים
        activityButtons.forEach(btn => {
            const key = btn.getAttribute('data-goal');
            const isSelected = (key === currentSelectedGoal);
            btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            btn.setAttribute('aria-expanded', isSelected ? 'true' : 'false');
            btn.classList.toggle('active', isSelected);
        });

        // עדכון חלונית דסקטופ מרכזית משותפת (מופעלת אך ורק בדסקטופ)
        if (resultPanel) {
            if (currentSelectedGoal && isDesktop) {
                const data = activityData[currentSelectedGoal];
                resultPanel.classList.remove('d-none', 'result-focused', 'result-general', 'result-overloaded');
                resultPanel.classList.add(data.boxClass);
                resultPanel.innerHTML = buildFeedbackHtml(data);
                resultPanel.setAttribute('aria-hidden', 'false');
            } else {
                resultPanel.classList.add('d-none');
                resultPanel.setAttribute('aria-hidden', 'true');
                resultPanel.innerHTML = '';
            }
        }

        // עדכון אקורדיון אנכי למובייל (מופעל תחת הכרטיס המתאים בלבד)
        ['a', 'b', 'c'].forEach(key => {
            const accordion = document.getElementById(`mobile-feedback-${key}`);
            if (!accordion) return;
            const card = accordion.querySelector('.mobile-feedback-card');

            if (key === currentSelectedGoal && !isDesktop) {
                const data = activityData[key];
                if (card) {
                    card.className = `mobile-feedback-card p-3 rounded-3 shadow-sm ${data.boxClass}`;
                    card.innerHTML = buildFeedbackHtml(data);
                }
                accordion.classList.add('is-open');
                accordion.setAttribute('aria-hidden', 'false');
            } else {
                accordion.classList.remove('is-open');
                accordion.setAttribute('aria-hidden', 'true');
            }
        });
    }

    activityButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const goalKey = btn.getAttribute('data-goal');
            // לחיצה על האפשרות הפתוחה סוגרת אותה ומאפסת את הבחירה; לחיצה על אפשרות אחרת סוגרת את הקודמת ופותחת את החדשה
            if (currentSelectedGoal === goalKey) {
                currentSelectedGoal = null;
            } else {
                currentSelectedGoal = goalKey;
            }
            renderState();
        });
    });

    // סנכרון תצוגה בעת שינוי גודל חלון
    window.addEventListener('resize', () => {
        renderState();
    }, { passive: true });

    // מצב התחלתי: הכל סגור ומאופס
    renderState();
}


/**
 * בדיקת ידע קצרה: תיעוד עובדתי ואפקטיבי (שלב 3)
 * מענה על שאלת כן/לא עם משוב מותאם ונגיש
 */
function initDocKnowledgeCheck() {
    const checkButtons = document.querySelectorAll('.doc-check-btn');
    const feedbackPanel = document.getElementById('doc-check-feedback-panel');
    const feedbackStatus = document.getElementById('doc-feedback-status');
    const feedbackText = document.getElementById('doc-feedback-text');

    if (!checkButtons.length || !feedbackPanel || !feedbackStatus || !feedbackText) return;

    const explanationContent = 'התיאור לא מפרט אילו גירויים הופיעו, כיצד מילו הגיב ואם נדרשה התערבות.';

    checkButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const answer = btn.getAttribute('data-doc-answer');

            // עדכון מצב הכפתורים
            checkButtons.forEach(b => {
                const isSelected = (b === btn);
                b.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
                b.classList.toggle('is-selected', isSelected);
            });

            // הצגת חלונית המשוב ועדכון התוכן
            feedbackPanel.classList.remove('d-none', 'feedback-correct', 'feedback-incorrect');

            if (answer === 'no') {
                // תשובה נכונה
                feedbackPanel.classList.add('feedback-correct');
                feedbackStatus.textContent = 'נכון!';
            } else {
                // תשובה שגויה
                feedbackPanel.classList.add('feedback-incorrect');
                feedbackStatus.textContent = 'לא ממש...';
            }

            feedbackText.textContent = explanationContent;
        });
    });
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
    const q3Error = document.getElementById('q3-error');
    const q3Feedback = document.getElementById('q3-feedback');

    const validationAlert = document.getElementById('form-validation-alert');
    const submitBtn = document.getElementById('submit-assessment-btn');

    const summarySection = document.getElementById('section-summary');
    const navItemSummary = document.getElementById('nav-item-summary');
    const finalLmsSubmitBtn = document.getElementById('final-lms-submit-btn');
    const standaloneCompletionMsg = document.getElementById('standalone-completion-message');
    const moodleM2SuccessMsg = document.getElementById('moodle-m2-success-message');
    const moodleSuccessTitle = document.getElementById('moodle-success-title');
    const moodleSuccessDetails = document.getElementById('moodle-success-details');
    const moodleErrorMsg = document.getElementById('moodle-submission-error-message');
    const assessmentModeNotice = document.getElementById('assessment-mode-notice');
    const assessmentModeNoticeTitle = document.getElementById('assessment-mode-notice-title');
    const assessmentModeNoticeText = document.getElementById('assessment-mode-notice-text');
    const summaryGreetingCard = document.getElementById('summary-greeting-card') || document.querySelector('.summary-greeting-card');

    // משתנה מעקב האם ההערכה נבדקה וננעלה
    let isAssessmentSubmitted = false;

    // טקסט המשובים המאושרים לפי המפרט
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

    // בדיקה האם כל שלוש השאלות נענו כדי לעדכן את השבתת כפתור הבדיקה
    function updateSubmitButtonState() {
        if (isAssessmentSubmitted) return;

        const hasQ1 = !!form.querySelector('input[name="question1"]:checked');
        const hasQ2 = form.querySelectorAll('input[name="question2"]:checked').length > 0;
        const hasQ3 = !!(q3Textarea && q3Textarea.value.trim().length > 0);

        const isReady = hasQ1 && hasQ2 && hasQ3;
        if (submitBtn) {
            submitBtn.disabled = !isReady;
            submitBtn.setAttribute('aria-disabled', isReady ? 'false' : 'true');
        }
    }

    // ביטול זכאות להשלמת היחידה והסתרת הסיכום (במקרה של שינוי מענה לפני בדיקה)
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

        // 4. חשיפת הסיכום ופריט הניווט, הסתרת כרטיסיית הברכה האישית והסתרת כפתור ההגשה
        if (summarySection) {
            summarySection.classList.remove('d-none');
        }
        if (navItemSummary) {
            navItemSummary.classList.remove('d-none');
        }
        if (summaryGreetingCard) {
            summaryGreetingCard.classList.add('d-none');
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

    // ניהול שאלה 3: מונה תווים, הגבלת 255 תווים, ביטול זכאות ואישור בעת שינוי
    if (q3Textarea) {
        q3Textarea.addEventListener('input', () => {
            // וידוא חסימת חריגה מ-255 תווים (למשל בהדבקה)
            if (q3Textarea.value.length > 255) {
                q3Textarea.value = q3Textarea.value.slice(0, 255);
            }

            const currentLen = q3Textarea.value.length;
            if (q3CharCount) {
                q3CharCount.textContent = `${currentLen} / 255`;
            }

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

        // חסימה מוחלטת במצב צפייה בלבד (תצוגה מקדימה או סקירה)
        if (scormState.lessonMode === 'browse' || scormState.lessonMode === 'review') {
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

        // 3. ולידציה לשאלה 3 (הוזן טקסט שאינו רווחים בלבד ולא חורג מ-255 תווים - שדה חובה)
        const q3Val = q3Textarea ? q3Textarea.value.trim() : '';
        if (!q3Val || q3Val.length > 255) {
            hasValidationErrors = true;
            if (q3Error) q3Error.classList.remove('d-none');
            if (q3Feedback) q3Feedback.classList.add('d-none');
        } else {
            if (q3Error) q3Error.classList.add('d-none');
        }

        // אם יש שאלות שלא נענו
        if (hasValidationErrors) {
            if (validationAlert) validationAlert.classList.remove('d-none');
            invalidateCompletion();
            updateSubmitButtonState();

            // העברת פוקוס לשאלה החסרה הראשונה
            if (!selectedQ1) {
                const firstQ1 = form.querySelector('input[name="question1"]');
                if (firstQ1) firstQ1.focus();
            } else if (selectedQ2Checkboxes.length === 0) {
                const firstQ2 = form.querySelector('input[name="question2"]');
                if (firstQ2) firstQ2.focus();
            } else if (!q3Val && q3Textarea) {
                q3Textarea.focus();
            }
            return;
        }

        if (validationAlert) validationAlert.classList.add('d-none');

        // בדיקת שאלה 1
        let isQ1Correct = false;
        if (q1Feedback) {
            q1Feedback.classList.remove('d-none', 'feedback-success', 'feedback-error', 'feedback-partial');
            if (selectedQ1.value === 'c') {
                isQ1Correct = true;
                q1Feedback.classList.add('feedback-success');
                q1Feedback.innerHTML = `<strong>משוב: </strong>${feedbackTexts.q1.correct}`;
            } else if (selectedQ1.value === 'a') {
                q1Feedback.classList.add('feedback-error');
                q1Feedback.innerHTML = `<strong>משוב: </strong>${feedbackTexts.q1.errA}`;
            } else if (selectedQ1.value === 'b') {
                q1Feedback.classList.add('feedback-error');
                q1Feedback.innerHTML = `<strong>משוב: </strong>${feedbackTexts.q1.errB}`;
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
            q2Feedback.classList.remove('d-none', 'feedback-success', 'feedback-error', 'feedback-partial');

            if (hasC) {
                // מצב קצה: סומן מסיח ג' - תמיד שגוי
                q2Feedback.classList.add('feedback-error');
                q2Feedback.innerHTML = `<strong>משוב: </strong>${feedbackTexts.q2.distractorC}`;
            } else if (hasA && hasB && hasD && selectedQ2Values.length === 3) {
                // מענה מלא ותקין (א', ב', ד' בלבד)
                isQ2Correct = true;
                q2Feedback.classList.add('feedback-success');
                q2Feedback.innerHTML = `<strong>משוב: </strong>${feedbackTexts.q2.correct}`;
            } else {
                // ללא ג', אך חסר אחד מתוך א', ב', ד'
                q2Feedback.classList.add('feedback-partial');
                q2Feedback.innerHTML = `<strong>משוב: </strong>${feedbackTexts.q2.partial}`;
            }
        }

        // שאלה 3: הצגת אישור קבלה ניטרלי בלבד (ללא הערכת נכונות, צבע טקסט רגיל)
        if (q3Feedback) {
            q3Feedback.classList.remove('d-none');
        }

        // נעילת המבדק למניעת עריכה חוזרת או עיבוד משוב כפול
        lockAssessmentFields();

        // חשיפה אוטומטית של סיכום היחידה ושל פריט הניווט (ללא תלות בנכונות התשובות)
        if (summarySection) {
            summarySection.classList.remove('d-none');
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
            // 1. מצב Standalone (מחוץ ל-LMS) — שימור ההתנהגות המאושרת במלואה
            if (!scormState.isConnected) {
                if (standaloneCompletionMsg) {
                    standaloneCompletionMsg.classList.remove('d-none');
                    standaloneCompletionMsg.focus();
                }
                finalLmsSubmitBtn.disabled = true;
                finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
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

            // 4. שליפת התשובות שנבדקו וננעלו בטופס
            const selectedQ1 = form.querySelector('input[name="question1"]:checked');
            const selectedQ2Checkboxes = Array.from(form.querySelectorAll('input[name="question2"]:checked'));
            const q3Val = q3Textarea ? q3Textarea.value.trim() : '';

            if (!selectedQ1 || selectedQ2Checkboxes.length === 0 || !q3Val || q3Val.length > 255) {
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
                // 5. דיווח אינטראקציות (אם טרם דווחו בהצלחה בניסיון קודם)
                if (!isInteractionsSuccess) {
                    isInteractionsSuccess = reportAssessmentInteractions(q1Val, q2Vals, q3Val);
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

                // 6. חישוב ודיווח הציון (SCORM 1.2: cmi.core.score.raw, min, max)
                const finalScore = calculateAssessmentScore(q1Val, q2Vals);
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
                        if (finalStatus === 'passed') {
                            moodleSuccessTitle.textContent = 'יחידת הלמידה הושלמה בהצלחה!';
                        } else {
                            moodleSuccessTitle.textContent = 'ההגשה נקלטה במערכת הלמידה';
                        }
                    }

                    if (moodleSuccessDetails) {
                        const passNotice = (finalStatus === 'passed')
                            ? 'עברתם את רף המעבר בהצלחה.'
                            : 'הציון אינו עובר את רף המעבר (60).';
                        moodleSuccessDetails.textContent = `ציונכם במבדק: ${finalScore} מתוך 100. ${passNotice} הנתונים נשמרו במערכת.`;
                    }

                    moodleM2SuccessMsg.classList.remove('d-none');
                    moodleM2SuccessMsg.focus();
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
 * Calculates raw assessment score based on SCORM_SPEC.md:
 * - Q1 correct ('c') = 50 points; otherwise 0.
 * - Q2 fully correct ('a,b,d') = 50 points.
 * - Q2 partial (without distractor 'c'): 17 points per correct option (1 opt = 17, 2 opts = 34).
 * - Distractor 'c' in Q2 = 0 points.
 * - Q3 is neutral and does not affect the score.
 * Possible scores: 0, 17, 34, 50, 67, 84, 100.
 */
function calculateAssessmentScore(q1Val, q2Vals) {
    let score = 0;

    // Q1 scoring
    if (q1Val === 'c') {
        score += 50;
    }

    // Q2 scoring
    const hasC = q2Vals.includes('c');
    if (!hasC) {
        const correctPicks = q2Vals.filter(v => ['a', 'b', 'd'].includes(v));
        if (correctPicks.length === 3) {
            score += 50; // Full credit for all 3 correct options
        } else if (correctPicks.length > 0) {
            score += (correctPicks.length * 17); // 17 points per correct option
        }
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
        } else if (mode === 'browse') {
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
 * Safely inserts the learner name using textContent
 */
function displayLearnerName(name) {
    const greetingText = document.getElementById('summary-greeting-text');
    const studentNameSpan = document.getElementById('student-name');

    if (studentNameSpan) {
        studentNameSpan.textContent = name;
    } else if (greetingText) {
        greetingText.textContent = `כל הכבוד ${name}! סיימת את יחידת הלמידה.`;
    }
}

/**
 * Restores the generic greeting without a name
 */
function displayGenericGreeting() {
    const greetingText = document.getElementById('summary-greeting-text');
    if (greetingText) {
        greetingText.textContent = 'כל הכבוד! סיימת את יחידת הלמידה.';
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
