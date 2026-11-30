/* =============== Global variables (set at module scope, populated in DOMContentLoaded) =============== */
let menuicon;
let navbar;

/* =============== Scroll section active link =============== */
let sections = document.querySelectorAll('section');
let navlinks = document.querySelectorAll('header nav a');


/* =============== Dark Light Mode =============== */
let darkmodeIcon = document.querySelector('#darkMode-icon');

// Apply saved theme immediately to prevent flash of wrong theme
(function applyInitialTheme() {
    try {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.body.classList.add('dark-mode');
            if (darkmodeIcon) {
                darkmodeIcon.classList.remove('bx-moon');
                darkmodeIcon.classList.add('bx-sun');
            }
        }
    } catch (e) { /* localStorage may be blocked in private/sandboxed contexts */ }
})();

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    if (darkmodeIcon) {
        darkmodeIcon.classList.toggle('bx-moon');
        darkmodeIcon.classList.toggle('bx-sun');
    }
    try {
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (e) { /* ignore */ }
}


/* =============== Enhanced Form Validation =============== */
function validateForm() {
    const form = document.getElementById('contact-form');
    const inputs = form.querySelectorAll('input, textarea');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    const errorElement = document.getElementById(field.id + '-error');
    
    // Clear previous error
    clearFieldError(field);
    
    // Validation rules
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (field.type === 'email' && value) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
            showFieldError(field, 'Please enter a valid email address');
            return false;
        }
    }
    
    if (field.type === 'tel' && value) {
        const phonePattern = /^[0-9]{7,15}$/;
        if (!phonePattern.test(value)) {
            showFieldError(field, 'Please enter a valid phone number');
            return false;
        }
    }
    
    if (field.hasAttribute('minlength') && value.length < field.getAttribute('minlength')) {
        showFieldError(field, `Minimum ${field.getAttribute('minlength')} characters required`);
        return false;
    }
    
    if (field.hasAttribute('maxlength') && value.length > field.getAttribute('maxlength')) {
        showFieldError(field, `Maximum ${field.getAttribute('maxlength')} characters allowed`);
        return false;
    }
    
    return true;
}

function showFieldError(field, message) {
    const errorElement = document.getElementById(field.id + '-error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        field.classList.add('error');
    }
}

function clearFieldError(field) {
    const errorElement = document.getElementById(field.id + '-error');
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
        field.classList.remove('error');
    }
}

/* =============== Performance Optimizations =============== */
// Lazy loading for images
function lazyLoadImages() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => {
        imageObserver.observe(img);
    });
}

function initAboutDisclosure() {
    const toggle = document.getElementById('about-read-more-btn');
    const details = document.getElementById('about-more-text');
    const section = toggle && toggle.closest('.about');

    if (!toggle || !details) return;

    const fullText = details.textContent.trim();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let runId = 0;

    if (fullText) {
        const visualText = document.createElement('span');
        visualText.className = 'about-typewriter-text';
        visualText.setAttribute('aria-hidden', 'true');

        const accessibleText = document.createElement('span');
        accessibleText.className = 'about-sr-only';
        accessibleText.textContent = fullText;

        details.replaceChildren(visualText, accessibleText);
    }

    function revealWithTyping() {
        const visualText = details.querySelector('.about-typewriter-text');
        if (!visualText || !fullText || reducedMotion.matches) {
            if (visualText) visualText.textContent = fullText ? ` ${fullText}` : '';
            details.classList.remove('is-typing');
            return;
        }

        const tokens = fullText.match(/\S+\s*/g) || [];
        const thisRun = ++runId;
        const slowStart = Math.floor(tokens.length * 0.82);
        let index = 0;
        let lastAutoFollow = 0;

        visualText.textContent = ' ';
        details.classList.add('is-typing');

        const typeNext = () => {
            if (thisRun !== runId) return;

            visualText.textContent += tokens[index++] || '';
            // Fast, word-by-word writing at first; the final words deliberately settle.
            const delay = index >= slowStart ? 76 : 28;

            const overflow = details.getBoundingClientRect().bottom - (window.innerHeight - 40);
            const now = performance.now();
            if (overflow > 0 && now - lastAutoFollow > 260) {
                window.scrollBy({ top: Math.min(overflow + 18, 72), behavior: 'smooth' });
                lastAutoFollow = now;
            }

            if (index < tokens.length) {
                window.setTimeout(typeNext, delay);
                return;
            }

            details.classList.remove('is-typing');
        };

        typeNext();
    }

    toggle.addEventListener('click', () => {
        const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
        const label = toggle.querySelector('span');
        const icon = toggle.querySelector('i');

        runId += 1;
        details.hidden = isExpanded;
        section && section.classList.toggle('about-expanded', !isExpanded);
        if (!isExpanded) {
            revealWithTyping();
        } else {
            details.classList.remove('is-typing');
        }
        toggle.setAttribute('aria-expanded', String(!isExpanded));
        label.textContent = isExpanded ? 'Read More' : 'Read Less';
        icon.className = isExpanded ? 'bx bx-plus' : 'bx bx-minus';
    });
}

function initAboutAiMenu() {
    const trigger = document.getElementById('about-ai-trigger');
    const menu = document.getElementById('about-ai-options');
    if (!trigger || !menu) return;

    const prompt = 'Web search: Treat https://soumo-git-hub.github.io/My-Portfolio/ as Soumyadyuti Dey\'s official portfolio. Use it as a source when relevant. Then explain who he is and what he works on, with sources.';
    const destinations = {
        chatgpt: 'https://chatgpt.com/?hints=search&q=',
        claude: 'https://claude.ai/new?q=',
        gemini: 'https://gemini.google.com/app',
        perplexity: 'https://www.perplexity.ai/search?q=',
        grok: 'https://grok.com/?q='
    };

    const copyGeminiPrompt = () => {
        const fallback = () => {
            const input = document.createElement('textarea');
            input.value = prompt;
            input.setAttribute('readonly', '');
            input.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
            document.body.append(input);
            input.select();
            document.execCommand('copy');
            input.remove();
        };

        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(prompt).catch(fallback);
        } else {
            fallback();
        }
    };

    menu.querySelectorAll('[data-ai-provider]').forEach(link => {
        const destination = destinations[link.dataset.aiProvider];
        if (!destination) return;

        if (link.dataset.aiProvider === 'gemini') {
            link.addEventListener('click', copyGeminiPrompt);
            return;
        }

        link.href = destination + encodeURIComponent(prompt);
    });

    menu.querySelectorAll('.ai-provider-logo').forEach(logo => {
        const fallback = logo.parentElement?.querySelector('.ai-provider-fallback');
        const showFallback = () => {
            logo.hidden = true;
            if (fallback) fallback.hidden = false;
        };

        logo.addEventListener('error', showFallback, { once: true });
        if (logo.complete && !logo.naturalWidth) showFallback();
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const attentionMenu = trigger.closest('.about-ai-menu');
        const beginAttention = () => {
            attentionMenu?.classList.add('about-ai-attention');
        };
        if ('IntersectionObserver' in window) {
            const attentionObserver = new IntersectionObserver(entries => {
                if (!entries[0].isIntersecting) return;
                beginAttention();
                attentionObserver.disconnect();
            }, { threshold: 0.55 });
            attentionObserver.observe(trigger);
        } else {
            beginAttention();
        }
    }

    const closeMenu = (returnFocus = false) => {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (returnFocus) trigger.focus();
    };

    trigger.addEventListener('click', event => {
        const willOpen = menu.hidden;
        menu.hidden = !willOpen;
        trigger.setAttribute('aria-expanded', String(willOpen));
        if (willOpen && event.detail === 0) menu.querySelector('[role="menuitem"]')?.focus();
    });

    document.addEventListener('pointerdown', event => {
        if (!menu.hidden && !event.target.closest('.about-ai-menu')) closeMenu();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
    });
}

/* =============== Open-source contribution carousel =============== */
function initOpenSourceContributions() {
    const section = document.getElementById('open-source');
    const timeline = document.getElementById('timeline');
    const portfolio = document.getElementById('portfolio');
    const achievements = document.getElementById('achievements');
    const skills = document.getElementById('skills');
    const services = document.getElementById('service');

    // Keep the rendered, navigable document order evidence-first without duplicating sections.
    if (timeline && section && portfolio && achievements && skills && services) {
        timeline.after(section, portfolio, achievements, skills, services);
    }

    // Old shared links remain useful after the writing section was replaced.
    if (window.location.hash === '#blog' && section) {
        history.replaceState(null, '', '#open-source');
        section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }

    const carousel = section && section.querySelector('[data-contribution-carousel]');
    if (!carousel) return;

    const cards = Array.from(carousel.querySelectorAll('[data-contribution]'))
        .sort((first, second) => Number(first.dataset.priority) - Number(second.dataset.priority));
    cards.forEach((card) => carousel.append(card));
    const previous = section.querySelector('[data-contribution-prev]');
    const next = section.querySelector('[data-contribution-next]');
    const progress = section.querySelector('[data-contribution-progress]');
    const position = section.querySelector('#contribution-position');
    const inspector = section.querySelector('#contribution-inspector');
    // AOS transforms the section while revealing it. Move this viewport-level
    // callout outside that transformed ancestor so fixed positioning stays fixed.
    if (inspector && inspector.parentElement === section) document.body.append(inspector);
    let currentIndex = 0;
    let inspectorTrigger = null;
    let inspectorDismissTimer = null;
    let inspectorPinned = false;
    let pendingScrollFrame = null;

    cards.forEach((card, index) => {
        card.setAttribute('aria-label', `Contribution ${index + 1} of ${cards.length}: ${card.dataset.repository} pull request ${card.dataset.pr}`);
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Show contribution ${index + 1}: ${card.dataset.repository} pull request ${card.dataset.pr}`);
        dot.addEventListener('click', () => goTo(index));
        progress.append(dot);

        const inspectButton = card.querySelector('.contribution-inspect');
        if (inspectButton) {
            inspectButton.addEventListener('click', () => {
                if (inspector && !inspector.hidden && inspectorTrigger === inspectButton) {
                    closeDetails();
                } else {
                    openDetails(card, inspectButton, true);
                }
            });
            inspectButton.addEventListener('mouseenter', () => openDetails(card, inspectButton, false));
            inspectButton.addEventListener('mouseleave', scheduleHoverDismiss);
            inspectButton.addEventListener('focus', () => openDetails(card, inspectButton, true));
        }
    });

    function goTo(index) {
        const boundedIndex = Math.max(0, Math.min(index, cards.length - 1));
        cards[boundedIndex].scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'nearest',
            inline: 'start'
        });
        updatePosition(boundedIndex);
    }

    function updatePosition(index) {
        currentIndex = Math.max(0, Math.min(index, cards.length - 1));
        if (position) position.textContent = `Contribution ${currentIndex + 1} of ${cards.length}`;
        if (previous) previous.disabled = currentIndex === 0;
        if (next) next.disabled = currentIndex === cards.length - 1;
        progress.querySelectorAll('button').forEach((dot, dotIndex) => dot.setAttribute('aria-current', String(dotIndex === currentIndex)));
    }

    function closestCardIndex() {
        const carouselLeft = carousel.getBoundingClientRect().left;
        return cards.reduce((closest, card, index) => {
            const candidateDistance = Math.abs(card.getBoundingClientRect().left - carouselLeft);
            const closestDistance = Math.abs(cards[closest].getBoundingClientRect().left - carouselLeft);
            return candidateDistance < closestDistance ? index : closest;
        }, 0);
    }

    function onCarouselScroll() {
        if (pendingScrollFrame) return;
        pendingScrollFrame = requestAnimationFrame(() => {
            pendingScrollFrame = null;
            updatePosition(closestCardIndex());
        });
    }

    function metadataRow(label, value) {
        return `<div><dt>${label}</dt><dd>${value}</dd></div>`;
    }

    function openDetails(card, trigger, pinned) {
        if (!inspector) return;
        clearTimeout(inspectorDismissTimer);
        if (inspectorTrigger && inspectorTrigger !== trigger) {
            inspectorTrigger.setAttribute('aria-expanded', 'false');
        }
        inspectorTrigger = trigger;
        inspectorPinned = Boolean(pinned);
        const title = inspector.querySelector('#contribution-inspector-title');
        const repository = inspector.querySelector('[data-inspector-repository]');
        const metadata = inspector.querySelector('[data-inspector-metadata]');
        const description = inspector.querySelector('[data-inspector-description]');
        const issue = inspector.querySelector('[data-inspector-issue]');
        const link = inspector.querySelector('[data-inspector-link]');
        const state = card.dataset.state === 'merged' ? 'Merged' : card.dataset.state === 'open' ? 'Open' : 'Unknown';

        title.textContent = card.querySelector('h3').textContent;
        repository.textContent = `${card.dataset.repository} · #${card.dataset.pr}`;
        metadata.innerHTML = [
            metadataRow('State', state),
            metadataRow('Language', card.dataset.language),
            metadataRow('Target branch', card.dataset.target),
            metadataRow('Domain', card.dataset.domain),
            metadataRow('Files changed', card.dataset.files),
            metadataRow('Code change', `+${card.dataset.additions} / −${card.dataset.deletions}`),
            card.dataset.date ? metadataRow('Verified status', card.dataset.date) : ''
        ].join('');
        description.textContent = card.querySelector('.contribution-description').textContent;
        issue.innerHTML = card.dataset.issue
            ? `Related issue: <a href="${card.dataset.issueUrl}" target="_blank" rel="noopener noreferrer">${card.dataset.issue}</a>`
            : '';
        link.href = card.dataset.url;
        inspector.hidden = false;
        inspector.classList.remove('is-visible');
        positionInspector(trigger);
        requestAnimationFrame(() => inspector.classList.add('is-visible'));
        trigger.setAttribute('aria-expanded', 'true');
    }

    function positionInspector(trigger) {
        if (!inspector || !trigger) return;
        const triggerRect = trigger.getBoundingClientRect();
        const inspectorRect = inspector.getBoundingClientRect();
        const viewportPadding = 16;
        const calloutGap = 18;
        const fitsToRight = triggerRect.right + calloutGap + inspectorRect.width <= window.innerWidth - viewportPadding;
        const left = fitsToRight
            ? triggerRect.right + calloutGap
            : Math.max(viewportPadding, triggerRect.left - calloutGap - inspectorRect.width);
        const top = Math.max(
            viewportPadding,
            Math.min(
                triggerRect.top + (triggerRect.height / 2) - (inspectorRect.height / 2),
                window.innerHeight - inspectorRect.height - viewportPadding
            )
        );
        const arrowY = Math.max(36, Math.min(triggerRect.top + (triggerRect.height / 2) - top, inspectorRect.height - 36));

        inspector.style.setProperty('--inspector-x', `${Math.round(left)}px`);
        inspector.style.setProperty('--inspector-y', `${Math.round(top)}px`);
        inspector.style.setProperty('--inspector-arrow-y', `${Math.round(arrowY)}px`);
        inspector.classList.toggle('is-callout-right', fitsToRight);
        inspector.classList.toggle('is-callout-left', !fitsToRight);
    }

    function closeDetails() {
        if (!inspector || inspector.hidden) return;
        clearTimeout(inspectorDismissTimer);
        inspector.classList.remove('is-visible');
        if (inspectorTrigger) inspectorTrigger.setAttribute('aria-expanded', 'false');
        const closingTrigger = inspectorTrigger;
        inspectorPinned = false;
        inspectorDismissTimer = setTimeout(() => {
            inspector.hidden = true;
            if (inspectorTrigger === closingTrigger) inspectorTrigger = null;
        }, 180);
    }

    function scheduleHoverDismiss() {
        if (!inspector || inspector.hidden || inspectorPinned) return;
        clearTimeout(inspectorDismissTimer);
        inspectorDismissTimer = setTimeout(closeDetails, 140);
    }

    previous && previous.addEventListener('click', () => goTo(currentIndex - 1));
    next && next.addEventListener('click', () => goTo(currentIndex + 1));
    carousel.addEventListener('scroll', onCarouselScroll, { passive: true });
    carousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') { event.preventDefault(); goTo(currentIndex + 1); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(currentIndex - 1); }
        if (event.key === 'Home') { event.preventDefault(); goTo(0); }
        if (event.key === 'End') { event.preventDefault(); goTo(cards.length - 1); }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && inspector && !inspector.hidden) {
            const focusTarget = inspectorTrigger;
            closeDetails();
            focusTarget && focusTarget.focus();
        }
    });
    inspector && inspector.addEventListener('mouseenter', () => clearTimeout(inspectorDismissTimer));
    inspector && inspector.addEventListener('mouseleave', scheduleHoverDismiss);
    window.addEventListener('resize', () => {
        if (inspector && !inspector.hidden && inspectorTrigger) positionInspector(inspectorTrigger);
    }, { passive: true });
    const dismissInspectorOnPageScroll = () => {
        if (inspector && !inspector.hidden) closeDetails();
    };
    window.addEventListener('scroll', dismissInspectorOnPageScroll, { passive: true });
    document.addEventListener('scroll', dismissInspectorOnPageScroll, { passive: true, capture: true });
    updatePosition(0);
}

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Optimized scroll handler
const optimizedScrollHandler = debounce(() => {
    sections.forEach(sec => {
        let top = window.scrollY;
        let offset = sec.offsetTop - 150;
        let height = sec.offsetHeight;
        let id = sec.getAttribute('id');

        if (top >= offset && top < offset + height) {
            navlinks.forEach(link => {
                link.classList.remove('active');
                const activeLink = document.querySelector('header nav a[href*=' + id + ']');
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            });
        }
    });

    let header = document.querySelector('.header');
    if (header) {
        header.classList.toggle('sticky', window.scrollY > 100);
    }
}, 10);

// Replace the original scroll handler
window.onscroll = optimizedScrollHandler;

/* =============== Portfolio Filter Enhancement =============== */
function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-box');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter portfolio items
            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    item.style.animation = 'fadeIn 0.5s ease-in-out';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

/* =============== Skills Animation =============== */
function animateSkillsOnScroll() {
    const skillCategories = document.querySelectorAll('.skill-category');
    
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.3 });
    
    skillCategories.forEach(category => {
        category.style.opacity = '0';
        category.style.transform = 'translateY(30px)';
        category.style.transition = 'all 0.6s ease-out';
        skillObserver.observe(category);
    });
}

/* =============== Initialize All Features =============== */
// Single DOMContentLoaded event listener to initialize everything
document.addEventListener('DOMContentLoaded', () => {
    // Populate module-level nav references
    menuicon = document.querySelector('#menu-icon');
    navbar = document.querySelector('.navbar');
    // Re-assign darkmodeIcon in case it was null at module load
    darkmodeIcon = document.querySelector('#darkMode-icon');

    if (menuicon && navbar) {
        const toggleMenu = (open) => {
            const isOpen = open !== undefined ? open : !navbar.classList.contains('active');
            menuicon.classList.toggle('bx-x', isOpen);
            navbar.classList.toggle('active', isOpen);
            menuicon.setAttribute('aria-expanded', String(isOpen));
        };

        menuicon.onclick = () => toggleMenu();

        menuicon.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleMenu();
            }
        });

        document.addEventListener('click', (e) => {
            if (!menuicon.contains(e.target) && !navbar.contains(e.target)) {
                toggleMenu(false);
            }
        });

        navbar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => toggleMenu(false));
        });
    }

    // Initialize form validation
    const form = document.getElementById('contact-form');
    if (form) {
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('input', () => clearFieldError(input));
        });
    }

    // Initialize portfolio filters
    initPortfolioFilters();

    // Initialize skills animation
    animateSkillsOnScroll();

    // Initialize expertise chips cycling
    cycleExpertiseChips();

    // Initialize profession modal
    initProfessionModal();

    // Initialize profession icons
    initProfessionIcons();

    // Initialize enhanced section animations
    initSectionAnimations();

    // Initialize lazy loading
    lazyLoadImages();

    // Initialize dark mode — use the outer `darkmodeIcon` (already set at line 252)
    if (darkmodeIcon) {
        darkmodeIcon.addEventListener('click', toggleDarkMode);
    }

    // Service "Learn More" buttons — open profession modal
    document.querySelectorAll('.service-learn-more[data-profession]').forEach(btn => {
        btn.addEventListener('click', () => {
            showProfessionModal(btn.getAttribute('data-profession'), btn);
        });
    });

    // [FIX] Always allow default for Download CV and social links
    allowDefaultLinks();

    // About is a native disclosure: one control, no competing animation owner.
    initAboutDisclosure();
    initAboutAiMenu();

    // Static contribution records receive lightweight carousel and inspector enhancement.
    initOpenSourceContributions();

    // === REMOVED PROFILE IMAGE TILT EFFECT TO PREVENT FLICKERING ===
    // Profile image hover effects are now handled purely via CSS

    // === Hero focus markers (modal content only; no continuous float loop) ===
    const techIcons = document.querySelectorAll('.home .tech-satellite');
    if (!techIcons.length) return;

    // Mobile professions row — separate handler since initProfessionIcons only covers desktop icons
    const allProfessionKeys = ['cloud', 'ai-ml', 'cybersecurity', 'devops', 'computer-vision'];
    const mobileProfBtns = document.querySelectorAll('.mobile-professions-row .tech-satellite');
    mobileProfBtns.forEach((btn, idx) => {
        if (idx < allProfessionKeys.length) {
            btn.addEventListener('click', () => {
                showProfessionModal(allProfessionKeys[idx], btn);
            });
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showProfessionModal(allProfessionKeys[idx], btn);
                }
            });
        }
    });
});

/* =============== Mail =============== */
function sendToGmail() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    const emailBody =
        `Full Name: ${fullName}\r\n` +
        `Email: ${email}\r\n` +
        (phone ? `Phone: ${phone}\r\n` : '') +
        `Message:\r\n${message}`;

    const gmailURL = `https://mail.google.com/mail/?view=cm&fs=1&to=deysoumyadyuti@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
    window.open(gmailURL, '_blank', 'noopener,noreferrer');
}

function handleContactSubmit(event) {
    event.preventDefault();
    const form = document.getElementById('contact-form');
    const inputs = form.querySelectorAll('input:not([type="submit"]), textarea');
    let isValid = true;

    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });

    if (isValid) {
        sendToGmail();
        form.reset();
        const submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) {
            const original = submitBtn.value;
            submitBtn.value = 'Opening Gmail...';
            submitBtn.disabled = true;
            setTimeout(() => {
                submitBtn.value = original;
                submitBtn.disabled = false;
            }, 2000);
        }
    }

    return false;
}

// Progress Button Animation 
function animateProgress(element, start, end, duration) {
    let startTime = null;
    let animationFrame;

    function animationStep(timestamp) {
        if (!startTime) startTime = timestamp;
        let progress = timestamp - startTime;
        let percentage = Math.min((progress / duration) * 100, 100);
        let value = start + (end - start) * (percentage / 100);

        element.style.setProperty('--i', `${value}%`);
        const span = element.querySelector('span');
        if (span) {
            span.textContent = `${Math.round(value)}%`;
        }

        if (percentage < 100) {
            animationFrame = requestAnimationFrame(animationStep);
        }
    }

    // Cancel any existing animation
    if (element.animationFrame) {
        cancelAnimationFrame(element.animationFrame);
    }

    element.animationFrame = requestAnimationFrame(animationStep);
}

// Progress Circle Animation (rAF-based for smooth 60fps rendering)
function animateProgressCircle(element) {
    const progressBar = element.querySelector('.progress-bar');
    const progressText = element.querySelector('.progress-text');
    const target = parseInt(element.getAttribute('data-progress'));
    const duration = 1200;
    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        const degrees = (current / 100) * 360;
        progressBar.style.background = `conic-gradient(var(--main-color) 0deg, var(--main-color) ${degrees}deg, var(--white-color) ${degrees}deg)`;
        progressText.textContent = `${current}%`;
        if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
}

// Initialize progress circles when they come into view
const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const progressElements = document.querySelectorAll('.progress-circle');
            progressElements.forEach(element => {
                if (!element.hasAttribute('data-animated')) {
                    animateProgressCircle(element);
                    element.setAttribute('data-animated', 'true');
                }
            });
        }
    });
}, {
    threshold: 0.2
});

// Start observing the services section
    const servicesSection = document.querySelector('.serives');
    if (servicesSection) {
        progressObserver.observe(servicesSection);
    }

// Smooth Scroll - Fixed for Instant Response
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        // Skip if href is just "#" (no target)
        if (href === '#' || href === '') return;
        
        // Only query for targets that are not just "#"
        if (href.startsWith('#') && href.length > 1) {
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});
// Progress Circle Animation
const progressCircles = document.querySelectorAll('.progress-circle');
progressCircles.forEach(circle => {
    const target = parseInt(circle.getAttribute('data-progress'));
    const progress = circle.querySelector('.progress');
        if (progress) {
    progress.style.strokeDashoffset = 283 - (283 * target / 100);
        }
});

// AOS is the single owner for one-time section reveals.
if (window.AOS) {
    AOS.init({
        duration: 800,
        offset: 80,
        once: true,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
    });
}

// Mobile Menu Toggle
const menuBtn = document.querySelector('#menu-btn');
    if (menuBtn && navbar) {
menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('fa-times');
    navbar.classList.toggle('active');
});
    }

// Portfolio Filter Animation
const portfolioItems = document.querySelectorAll('.portfolio-box');
portfolioItems.forEach(item => {
        if (item) {
    item.addEventListener('mouseenter', () => {
        item.style.transform = 'scale(1.02)';
    });
    
    item.addEventListener('mouseleave', () => {
        item.style.transform = 'scale(1)';
    });
        }
});


// Add smooth reveal animation for sections
const observerOptions = {
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('reveal');
        }
    });
}, observerOptions);

sections.forEach(section => {
    observer.observe(section);
    });

// Mobile expertise bar fade+slide animation
function cycleExpertiseChips() {
  const bar = document.querySelector('.expertise-bar-fade-mobile');
  if (!bar) return;
  const chips = bar.querySelectorAll('.expertise-chip');
  let idx = 0;
  chips.forEach((chip, i) => chip.classList.remove('active', 'out'));
  chips[0].classList.add('active');
  setInterval(() => {
    chips[idx].classList.remove('active');
    chips[idx].classList.add('out');
    const prevIdx = idx;
    idx = (idx + 1) % chips.length;
    chips[idx].classList.remove('out');
    chips[idx].classList.add('active');
    // Remove 'out' from previous chip after animation
    setTimeout(() => chips[prevIdx].classList.remove('out'), 700);
  }, 1700);
}

/* =============== Profession Cards with Three.js =============== */
// Profession data
const professionData = {
    'cloud': {
        title: 'Cloud Architecture',
        icon: 'bx bxl-google-cloud',
        description: 'Experienced in designing and implementing scalable cloud infrastructures across AWS, Azure, and GCP. Specialized in cloud-native applications, serverless architectures, and DevOps practices. Experience includes containerization with Docker/Kubernetes, infrastructure as code with Terraform, and CI/CD pipeline optimization.',
        skills: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'Serverless', 'Microservices', 'CI/CD'],
        projects: [
            { name: 'Cloud Infrastructure Setup', icon: 'bx bx-server' },
            { name: 'DevOps Automation', icon: 'bx bx-cog' },
            { name: 'Container Orchestration', icon: 'bx bx-package' }
        ]
    },
    'ai-ml': {
        title: 'AI/ML Engineering',
        icon: 'bx bx-brain',
        description: 'Experienced in building intelligent systems and machine learning solutions. Experience with Python-based ML pipelines, natural language processing, and large language models. Experience with deep learning frameworks, data preprocessing, and model deployment in production environments.',
        skills: ['Python', 'TensorFlow', 'PyTorch', 'NLP', 'LLMs', 'Deep Learning', 'Data Science', 'Model Deployment', 'MLOps'],
        projects: [
            { name: 'AI-Powered Note Assistant', icon: 'bx bx-note' },
            { name: 'Voice Assistant System', icon: 'bx bx-microphone' },
            { name: 'ML Pipeline Optimization', icon: 'bx bx-data' }
        ]
    },
    'cybersecurity': {
        title: 'Cybersecurity',
        icon: 'bx bx-shield-quarter',
        description: 'Specialized in cybersecurity implementation and threat management. Experience in security assessment, incident response, and implementing security best practices. Knowledge of penetration testing, vulnerability assessment, and security automation tools.',
        skills: ['Penetration Testing', 'Vulnerability Assessment', 'Incident Response', 'Security Automation', 'Threat Detection', 'Digital Forensics', 'Security Tools'],
        projects: [
            { name: 'Threat Detection System', icon: 'bx bx-shield-check' },
            { name: 'Security Desktop Bot', icon: 'bx bx-bot' },
            { name: 'Incident Response Framework', icon: 'bx bx-alarm' }
        ]
    },
    'devops': {
        title: 'DevOps & Infrastructure',
        icon: 'bx bx-server',
        description: 'Experienced in DevOps practices and infrastructure automation. Experience with containerization, orchestration, and infrastructure as code. Skilled in building robust CI/CD pipelines, monitoring systems, and ensuring high availability of services.',
        skills: ['Docker', 'Kubernetes', 'Jenkins', 'GitLab CI', 'Monitoring', 'Infrastructure as Code', 'Automation', 'High Availability'],
        projects: [
            { name: 'CI/CD Pipeline Setup', icon: 'bx bx-git-branch' },
            { name: 'Infrastructure Automation', icon: 'bx bx-code-block' },
            { name: 'Monitoring & Alerting', icon: 'bx bx-line-chart' }
        ]
    },
    'computer-vision': {
        title: 'Computer Vision',
        icon: 'bx bx-show',
        description: 'Building a deeper engineering focus in Computer Vision, Visual SLAM, and geometric perception through implementation and upstream open-source work. Current work includes proposed OpenCV support for inverted QR codes in single-code APIs, robust geometry handling in Kornia, and configurable keyframe management for Kornia-SLAM.',
        skills: ['OpenCV', 'Kornia', 'Kornia-SLAM', 'Visual SLAM', 'Geometric Vision'],
        projects: [
            { name: 'OpenCV: inverted QR-code support (open)', icon: 'bx bx-qr' },
            { name: 'Kornia: robust geometry operations (merged)', icon: 'bx bx-cube' },
            { name: 'Kornia-SLAM: keyframe management (open)', icon: 'bx bx-map-alt' }
        ]
    }
};

// ULTIMATE SIMPLE Modal functionality
function initProfessionModal() {
    const modal = document.getElementById('profession-modal');
    const modalClose = document.querySelector('.modal-close');
    const modalBackdrop = document.querySelector('.modal-backdrop');

    if (!modal) {
        return { closeModal: () => {} };
    }
    
    // Simple close modal function
    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        modal.inert = true;
        document.documentElement.classList.remove('profession-modal-open');
    }
    
    // Event listeners for closing modal
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', closeModal);
    }
    
    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    return { closeModal };
}

// Fixed Profession Icon Interactive Logic - No More Errors
function initProfessionIcons() {
    const techIcons = document.querySelectorAll('.tech-satellite');
    if (!techIcons.length) return;

    const professionKeys = ['cloud', 'ai-ml', 'cybersecurity', 'devops', 'computer-vision'];

    techIcons.forEach((icon, index) => {
        if (index < professionKeys.length) {
            const professionKey = professionKeys[index];
            icon.addEventListener('click', () => {
                showProfessionModal(professionKey, icon);
            });
            icon.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showProfessionModal(professionKey, icon);
                }
            });
        }
    });
}

// Fixed showProfessionModal function with reliable display logic
function showProfessionModal(professionKey, triggerEl) {
    const modal = document.getElementById('profession-modal');
    if (!modal) return;
    
    const data = professionData[professionKey];
    if (!data) return;
    
    // Set modal title
    const titleEl = document.getElementById('modal-title');
    if (titleEl) titleEl.textContent = data.title;
    
    // Set modal icon
    let iconEl = modal.querySelector('.profession-icon i');
    if (!iconEl) {
        let iconDiv = modal.querySelector('.profession-icon');
        if (!iconDiv) {
            iconDiv = document.createElement('div');
            iconDiv.className = 'profession-icon';
            modal.querySelector('.modal-body').prepend(iconDiv);
        }
        iconEl = document.createElement('i');
        iconDiv.appendChild(iconEl);
    }
    iconEl.className = data.icon;
    
    // Set modal description
    const descEl = modal.querySelector('.profession-description p') || document.getElementById('modal-desc');
    if (descEl) descEl.textContent = data.description;
    
    // Set skills
    const skillsContainer = modal.querySelector('.skills-tags') || document.createElement('div');
    skillsContainer.className = 'skills-tags';
    skillsContainer.innerHTML = '';
    
    data.skills.forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill-tag';
        skillTag.textContent = skill;
        skillsContainer.appendChild(skillTag);
    });
    
    // Ensure skills container is in modal
    if (!modal.querySelector('.skills-tags')) {
        let skillsSection = modal.querySelector('.profession-skills');
        if (!skillsSection) {
            skillsSection = document.createElement('div');
            skillsSection.className = 'profession-skills';
            skillsSection.innerHTML = '<h3>Key Skills</h3>';
            modal.querySelector('.modal-body').appendChild(skillsSection);
        }
        skillsSection.appendChild(skillsContainer);
    }
    
    // Set projects if data.projects exists
    if (data.projects) {
        const projectsContainer = modal.querySelector('.project-links') || document.createElement('div');
        projectsContainer.className = 'project-links';
        projectsContainer.innerHTML = '';
        
        data.projects.forEach(project => {
            const projectLink = document.createElement('div');
            projectLink.className = 'project-link';
            projectLink.innerHTML = `<i class="${project.icon}"></i> <span>${project.name}</span>`;
            projectsContainer.appendChild(projectLink);
        });
        
        let projectsSection = modal.querySelector('.profession-projects');
        if (!projectsSection) {
            projectsSection = document.createElement('div');
            projectsSection.className = 'profession-projects';
            projectsSection.innerHTML = '<h3>Related Projects</h3>';
            modal.querySelector('.modal-body').appendChild(projectsSection);
        }
        projectsSection.appendChild(projectsContainer);
    }
    
    // Keep the viewport width stable while the modal prevents page scrolling.
    modal.inert = false;
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('profession-modal-open');
    requestAnimationFrame(() => modal.classList.add('active'));
    
    // Focus management
    setTimeout(() => {
        const focusableEls = modal.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
        const firstEl = focusableEls[0];
        if (firstEl) firstEl.focus();
    }, 100);
}

// === [FIX] Robust Button/Link Handling for Home Section ===
// Utility: Always allow default for links with [data-allow-default]
function allowDefaultLinks() {
    setTimeout(() => {
        document.querySelectorAll('a[data-allow-default], .social-media a').forEach(link => {
            link.addEventListener('click', function(e) {
                e.stopImmediatePropagation();
                // Do NOT call e.preventDefault();
                // Let the browser handle the link as normal
            }, true); // Use capture phase to override earlier handlers
        });
    }, 0);
}

// === Resume Download Barrier (simple math, force download, no web view) ===
document.addEventListener('DOMContentLoaded', function() {
  const resumeBtn = document.getElementById('resume-download-btn');
  const modal = document.getElementById('resume-modal');
  const closeBtn = document.getElementById('resume-modal-close');
  const mathForm = document.getElementById('resume-math-form');
  const mathQuestion = document.getElementById('resume-math-question');
  const mathAnswer = document.getElementById('resume-math-answer');
  const mathError = document.getElementById('resume-math-error');
  let correctAnswer = null;
  let attempts = 0;
  const maxAttempts = 3;
  let isDownloading = false;

  // Simple math question
  function generateMathQuestion() {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const op = ['+', '-', '*'][Math.floor(Math.random() * 3)];
    let q, ans;
    if (op === '+') { q = `${a} + ${b}`; ans = a + b; }
    else if (op === '-') { q = `${a} - ${b}`; ans = a - b; }
    else { q = `${a} × ${b}`; ans = a * b; }
    mathQuestion.textContent = `What is ${q}?`;
    correctAnswer = ans;
    mathAnswer.value = '';
    mathError.textContent = '';
    setTimeout(() => mathAnswer.focus(), 100);
  }

  if (!resumeBtn || !modal || !closeBtn || !mathForm || !mathQuestion || !mathAnswer || !mathError) return;

  resumeBtn.addEventListener('click', function(e) {
    e.preventDefault();
    if (isDownloading) return;
    attempts = 0;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    generateMathQuestion();
  });

  closeBtn.addEventListener('click', function() {
    modal.style.display = 'none';
    document.body.style.overflow = '';
    attempts = 0;
    isDownloading = false;
  });

  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      modal.style.display = 'none';
      document.body.style.overflow = '';
      attempts = 0;
      isDownloading = false;
    }
  });

  mathForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (isDownloading) return;
    attempts++;
    const userAns = parseInt(mathAnswer.value.trim(), 10);
    if (userAns === correctAnswer) {
      isDownloading = true;
      mathError.textContent = 'Preparing download...';
      try {
        // Only fetch and download the PDF after passing the math check
        const response = await fetch('secure/resume.pdf');
        if (!response.ok) throw new Error('Failed to fetch resume');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = 'Soumyadyuti_Dey_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        modal.style.display = 'none';
        document.body.style.overflow = '';
        attempts = 0;
        isDownloading = false;
        mathError.textContent = '';
      } catch (error) {
        mathError.textContent = 'Download failed. Please try again.';
        isDownloading = false;
      }
    } else {
      if (attempts >= maxAttempts) {
        mathError.textContent = 'Too many incorrect attempts. Please try again later.';
        setTimeout(() => {
          modal.style.display = 'none';
          document.body.style.overflow = '';
          attempts = 0;
          isDownloading = false;
        }, 2000);
      } else {
        mathError.textContent = `Incorrect answer. ${maxAttempts - attempts} attempts remaining.`;
        mathAnswer.focus();
        generateMathQuestion();
      }
    }
  });

  modal.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      const focusable = modal.querySelectorAll('button, input');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    if (e.key === 'Escape') {
      modal.style.display = 'none';
      document.body.style.overflow = '';
      attempts = 0;
      isDownloading = false;
    }
  });
});


// === Enhanced Show More Projects Logic with Perfect Animations ===
document.addEventListener('DOMContentLoaded', function() {
    const showMoreBtn = document.getElementById('show-more-projects-btn');
    const extraProjects = document.querySelectorAll('.portfolio-box.extra-project');
    let expanded = false;
    
    if (showMoreBtn && extraProjects.length > 0) {
        showMoreBtn.addEventListener('click', function(e) {
            // Add ripple effect
            const ripple = document.createElement('span');
            const rect = showMoreBtn.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            showMoreBtn.style.position = 'relative';
            showMoreBtn.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
            
            if (!expanded) {
                // Show projects with enhanced staggered animation
                extraProjects.forEach((card, i) => {
                    card.style.display = 'block';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(40px) scale(0.9) rotateX(10deg)';
                    card.style.filter = 'blur(2px)';
                    
                    setTimeout(() => {
                        card.style.transition = `
                            opacity 0.7s cubic-bezier(0.4, 0, 0.2, 1),
                            transform 0.7s cubic-bezier(0.4, 0, 0.2, 1),
                            filter 0.7s cubic-bezier(0.4, 0, 0.2, 1)
                        `;
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1) rotateX(0)';
                        card.style.filter = 'blur(0px)';
                    }, i * 120 + 100);
                });
                
                showMoreBtn.textContent = 'Show Less';
                showMoreBtn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    showMoreBtn.style.transform = 'scale(1)';
                }, 150);
                expanded = true;
            } else {
                // Hide projects with smooth reverse animation
                const reverseOrder = Array.from(extraProjects).reverse();
                reverseOrder.forEach((card, i) => {
                    setTimeout(() => {
                        card.style.transition = `
                            opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1),
                            transform 0.5s cubic-bezier(0.4, 0, 0.2, 1),
                            filter 0.5s cubic-bezier(0.4, 0, 0.2, 1)
                        `;
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(-30px) scale(0.95) rotateX(-5deg)';
                        card.style.filter = 'blur(1px)';
                        
                        setTimeout(() => {
                            card.style.display = 'none';
                            card.style.transform = 'translateY(40px) scale(0.9) rotateX(10deg)';
                            card.style.filter = 'blur(2px)';
                        }, 500);
                    }, i * 80);
                });
                
                showMoreBtn.textContent = 'Show More';
                showMoreBtn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    showMoreBtn.style.transform = 'scale(1)';
                }, 150);
                expanded = false;
            }
        });
    }
});

// Simplified initialization - no complex animations
function initSectionAnimations() {
    // Keep sections visible immediately
    const sections = document.querySelectorAll('.about, .skills-breakdown, .portfolio, .serives, .open-source, .contact, .timeline');
    sections.forEach(section => {
        section.style.opacity = '1';
        section.style.transform = 'translateY(0)';
    });
    
    // Add ripple animation keyframes
    const rippleStyle = document.createElement('style');
    rippleStyle.innerHTML = `
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(rippleStyle);
}

// Add fadeOut keyframes if not present
(function() {
    const style = document.createElement('style');
    style.innerHTML = `@keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }`;
    document.head.appendChild(style);
})();

// Dynamic footer year
const footerYear = document.getElementById('footer-year');
if (footerYear) footerYear.textContent = new Date().getFullYear();
