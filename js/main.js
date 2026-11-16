/**
 * המרכז הישראלי לכלבי נחייה — יחידת למידה "מגדירים מטרה לאימון יומי"
 * קובץ התנהגות ראשי (Vanilla JavaScript ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
    initScrollProgress();
    initNavbarAutoClose();
    initNavHighlight();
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
