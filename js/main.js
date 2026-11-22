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
    const completionCta = document.getElementById('assessment-completion-cta');
    const goToSummaryBtn = document.getElementById('go-to-summary-btn');
    const submitBtn = document.getElementById('submit-assessment-btn');

    const summarySection = document.getElementById('section-summary');
    const navItemSummary = document.getElementById('nav-item-summary');
    const finalLmsSubmitBtn = document.getElementById('final-lms-submit-btn');
    const finalSubmitFeedback = document.getElementById('final-submit-feedback');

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

    // ביטול זכאות להשלמת היחידה והסתרת הסיכום וה-CTA
    function invalidateCompletion() {
        if (isAssessmentSubmitted) return;

        if (completionCta) {
            completionCta.classList.add('d-none');
        }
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

    // מצב התחלתי של כפתור הבדיקה בעת טעינת הדף
    updateSubmitButtonState();

    // טיפול בהגשת הטופס
    form.addEventListener('submit', (e) => {
        e.preventDefault();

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

        // 3. ולידציה לשאלה 3 (הוזן טקסט שאינו רווחים בלבד - שדה חובה)
        const q3Val = q3Textarea ? q3Textarea.value.trim() : '';
        if (!q3Val) {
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

        // הצגת תיבת המעבר לסיכום (זמינה לאחר כל בדיקה תקינה של שלוש השאלות)
        if (completionCta) {
            completionCta.classList.remove('d-none');
        }

        // גלילה חלקה לשאלה 1 וניהול פוקוס נגיש לקריאת המשוב לפי הסדר
        if (q1Fieldset) {
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            q1Fieldset.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
            });
            // העברת פוקוס ללא גלילה כפולה (מוגדר tabindex="-1" ב-HTML)
            q1Fieldset.focus({ preventScroll: true });
        }
    });

    // כפתור מעבר לסיכום - חשיפת מסך הסיכום, גלילה וניהול פוקוס
    if (goToSummaryBtn) {
        goToSummaryBtn.addEventListener('click', () => {
            if (!isAssessmentSubmitted || !summarySection) return;

            // חשיפת מקטע הסיכום וקישור התפריט העליון
            summarySection.classList.remove('d-none');
            if (navItemSummary) {
                navItemSummary.classList.remove('d-none');
            }

            // גלילה חלקה תוך התחשבות בהעדפת הפחתת תנועה (prefers-reduced-motion)
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            summarySection.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
            });

            // העברת פוקוס תכנותי נגיש אל הסקשן ללא גלילה כפולה מתנגשת
            summarySection.focus({ preventScroll: true });
        });
    }

    // כפתור סיום והגשת הלומדה (בתחתית הסיכום)
    if (finalLmsSubmitBtn) {
        finalLmsSubmitBtn.addEventListener('click', () => {
            if (finalSubmitFeedback) {
                finalSubmitFeedback.classList.remove('d-none');
            }
            finalLmsSubmitBtn.disabled = true;
            finalLmsSubmitBtn.setAttribute('aria-disabled', 'true');
        });
    }
}

/* ==========================================================================
   SCORM 1.2 Integration - Milestone 1
   Lifecycle management, learner name retrieval, lesson mode & standalone logic
   ========================================================================== */

/**
 * Global state object for SCORM integration
 */
const scormState = {
    isInitialized: false,
    isConnected: false,
    isTerminated: false,
    lessonMode: 'normal', // 'normal' | 'review' | 'browse'
    learnerName: ''
};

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

            // Read and display learner name
            readLearnerName();

            // Setup idempotent unload listener to terminate session gracefully
            setupSessionTermination();
        } else {
            handleStandaloneMode();
        }
    } catch (err) {
        handleStandaloneMode();
    }
}

/**
 * Reads cmi.core.lesson_mode and updates UI if in review mode
 */
function readLessonMode() {
    if (!scormState.isConnected) return;

    try {
        const mode = window.pipwerks.SCORM.get('cmi.core.lesson_mode');
        if (mode === 'review') {
            scormState.lessonMode = 'review';
            showStatusNotice('מצב צפייה: היחידה נפתחה לצפייה בלבד. תשובות חדשות לא יישמרו.');
        } else if (mode === 'browse') {
            scormState.lessonMode = 'browse';
        } else {
            scormState.lessonMode = 'normal';
        }
    } catch (e) {
        scormState.lessonMode = 'normal';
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
 */
function terminateScormSession() {
    if (!scormState.isConnected || scormState.isTerminated) {
        return;
    }
    scormState.isTerminated = true;

    try {
        if (typeof window.pipwerks !== 'undefined' &&
            window.pipwerks.SCORM &&
            typeof window.pipwerks.SCORM.quit === 'function') {
            window.pipwerks.SCORM.quit();
        }
    } catch (e) {
        // Silently catch error on window exit
    }
}

/**
 * Registers unload events to safely terminate the session on window close
 */
function setupSessionTermination() {
    window.addEventListener('beforeunload', terminateScormSession);
    window.addEventListener('unload', terminateScormSession);
}
