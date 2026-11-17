/**
 * המרכז הישראלי לכלבי נחייה — יחידת למידה "מגדירים מטרה לאימון יומי"
 * קובץ התנהגות ראשי (Vanilla JavaScript ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
    initScrollProgress();
    initNavbarAutoClose();
    initNavHighlight();
    initHeroCta();
    initMiloTopics();
    initMiniActivity();
    initDocumentationMarks();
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
 * אינטראקציה של מרקורים ומקרא בפרק התיעוד (שלב 3)
 * מאפשרת לחיצה על פריט במקרא או על מרקור בטקסט להדגשה הדדית
 */
function initDocumentationMarks() {
    const legendButtons = document.querySelectorAll('.legend-item-btn');
    const marks = document.querySelectorAll('.doc-mark');
    if (!legendButtons.length || !marks.length) return;

    let activeCategory = null;

    function applyCategory(category) {
        // לחיצה על אותה קטגוריה מבטלת את ההדגשה (איפוס למצב רגיל)
        if (activeCategory === category) {
            activeCategory = null;
        } else {
            activeCategory = category;
        }

        // עדכון כפתורי המקרא
        legendButtons.forEach(btn => {
            const cat = btn.getAttribute('data-legend-cat');
            const isActive = (cat === activeCategory);
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        // עדכון מרקורים בטקסט
        marks.forEach(mark => {
            const cat = mark.getAttribute('data-category');
            if (!activeCategory) {
                mark.classList.remove('is-active-cat', 'is-dimmed');
            } else if (cat === activeCategory) {
                mark.classList.add('is-active-cat');
                mark.classList.remove('is-dimmed');
            } else {
                mark.classList.remove('is-active-cat');
                mark.classList.add('is-dimmed');
            }
        });
    }

    // האזנה לכפתורי המקרא
    legendButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-legend-cat');
            applyCategory(category);
        });
    });

    // האזנה למרקורים בטקסט (לחיצה או הפעלה במקלדת)
    marks.forEach(mark => {
        mark.addEventListener('click', () => {
            const category = mark.getAttribute('data-category');
            applyCategory(category);
        });

        mark.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const category = mark.getAttribute('data-category');
                applyCategory(category);
            }
        });
    });
}
