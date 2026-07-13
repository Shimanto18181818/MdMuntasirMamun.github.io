/* ============================================ */
/*  PORTFOLIO — Script                          */
/*  Md. Muntasir Mamun                          */
/*  Particles, Scroll Reveals, Nav, Counters    */
/* ============================================ */

(function () {
    'use strict';

    // ─── DOM REFERENCES ───
    const navbar      = document.getElementById('navbar');
    const hamburger   = document.getElementById('hamburger');
    const mobileNav   = document.getElementById('mobile-nav-overlay');
    const navLinks    = document.querySelectorAll('.nav-link');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    const canvas      = document.getElementById('particles-canvas');


    /* ============================================ */
    /*  1. PARTICLE BACKGROUND                      */
    /* ============================================ */

    function initParticles() {
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        let animationId;
        const PARTICLE_COUNT = Math.min(60, Math.floor(window.innerWidth / 25));
        const CONNECTION_DISTANCE = 140;
        const MOUSE = { x: null, y: null, radius: 150 };

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.5 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.4;
                this.speedY = (Math.random() - 0.5) * 0.4;
                this.opacity = Math.random() * 0.5 + 0.1;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Boundary wrap
                if (this.x < 0) this.x = width;
                if (this.x > width) this.x = 0;
                if (this.y < 0) this.y = height;
                if (this.y > height) this.y = 0;

                // Mouse interaction — gentle repel
                if (MOUSE.x !== null) {
                    const dx = this.x - MOUSE.x;
                    const dy = this.y - MOUSE.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < MOUSE.radius) {
                        const force = (MOUSE.radius - dist) / MOUSE.radius;
                        this.x += dx * force * 0.02;
                        this.y += dy * force * 0.02;
                    }
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(168, 85, 247, ${this.opacity})`;
                ctx.fill();
            }
        }

        function createParticles() {
            particles = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                particles.push(new Particle());
            }
        }

        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < CONNECTION_DISTANCE) {
                        const opacity = (1 - dist / CONNECTION_DISTANCE) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(124, 58, 237, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            drawConnections();
            animationId = requestAnimationFrame(animate);
        }

        // Throttled mouse tracking
        let mouseMoveTimeout;
        window.addEventListener('mousemove', (e) => {
            if (mouseMoveTimeout) return;
            mouseMoveTimeout = setTimeout(() => {
                MOUSE.x = e.clientX;
                MOUSE.y = e.clientY;
                mouseMoveTimeout = null;
            }, 30);
        });

        window.addEventListener('mouseleave', () => {
            MOUSE.x = null;
            MOUSE.y = null;
        });

        // Debounced resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                resize();
                createParticles();
            }, 200);
        });

        // Reduce particles when not visible
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (prefersReducedMotion.matches) {
            canvas.style.display = 'none';
            return;
        }

        resize();
        createParticles();
        animate();
    }


    /* ============================================ */
    /*  2. NAVBAR — Scroll Glassmorphism            */
    /* ============================================ */

    function initNavbar() {
        let lastScroll = 0;

        function handleScroll() {
            const scrollY = window.scrollY;

            // Add/remove scrolled class
            if (scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }

            lastScroll = scrollY;
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
    }


    /* ============================================ */
    /*  3. MOBILE NAVIGATION                        */
    /* ============================================ */

    function initMobileNav() {
        hamburger.addEventListener('click', () => {
            const isOpen = hamburger.classList.contains('active');
            hamburger.classList.toggle('active');
            mobileNav.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', !isOpen);
            document.body.style.overflow = isOpen ? '' : 'hidden';
        });

        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            });
        });

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
        });
    }


    /* ============================================ */
    /*  4. ACTIVE NAV LINK HIGHLIGHTING             */
    /* ============================================ */

    function initActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const observerOptions = {
            root: null,
            rootMargin: '-20% 0px -60% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navLinks.forEach(link => {
                        link.classList.toggle('active', link.getAttribute('data-section') === id);
                    });
                }
            });
        }, observerOptions);

        sections.forEach(section => observer.observe(section));
    }


    /* ============================================ */
    /*  5. SCROLL REVEAL ANIMATIONS                 */
    /* ============================================ */

    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -80px 0px',
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        revealElements.forEach(el => observer.observe(el));
    }


    /* ============================================ */
    /*  6. STAT COUNTER ANIMATION                   */
    /* ============================================ */

    function initCounters() {
        const counters = document.querySelectorAll('.stat-number[data-count]');

        const observerOptions = {
            root: null,
            threshold: 0.5
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.getAttribute('data-count'), 10);
                    animateCounter(el, target);
                    observer.unobserve(el);
                }
            });
        }, observerOptions);

        counters.forEach(counter => observer.observe(counter));
    }

    function animateCounter(el, target) {
        const duration = 1500;
        const startTime = performance.now();
        const start = 0;

        function step(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * eased);

            el.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }


    /* ============================================ */
    /*  7. SMOOTH SCROLL FOR ANCHORS                */
    /* ============================================ */

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const target = document.querySelector(targetId);
                if (target) {
                    const offsetTop = target.getBoundingClientRect().top + window.scrollY - 70;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }


    /* ============================================ */
    /*  8. SUBTLE PARALLAX ON HERO                  */
    /* ============================================ */

    function initHeroParallax() {
        const heroGlow = document.querySelector('.hero-glow');
        const heroGrid = document.querySelector('.hero-grid-overlay');

        if (!heroGlow || !heroGrid) return;

        // Reduce parallax on mobile
        if (window.innerWidth < 768) return;

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            if (scrollY < window.innerHeight) {
                const rate = scrollY * 0.3;
                heroGlow.style.transform = `translate(-50%, calc(-50% + ${rate}px))`;
                heroGrid.style.transform = `translateY(${scrollY * 0.1}px)`;
            }
        }, { passive: true });
    }


    /* ============================================ */
    /*  9. FORM INTERACTION (Visual only)           */
    /* ============================================ */

    function initFormInteractions() {
        const form = document.querySelector('.contact-form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const button = form.querySelector('.form-submit');
            const originalText = button.innerHTML;

            button.innerHTML = '<span>Message Sent!</span> ✓';
            button.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
            button.style.borderColor = 'rgba(34, 197, 94, 0.3)';

            setTimeout(() => {
                button.innerHTML = originalText;
                button.style.background = '';
                button.style.borderColor = '';
                form.reset();
            }, 2500);
        });
    }


    /* ============================================ */
    /*  10. MARQUEE PAUSE ON HOVER                  */
    /* ============================================ */

    function initMarquee() {
        const marqueeTrack = document.querySelector('.marquee-track');
        if (!marqueeTrack) return;

        const wrapper = document.querySelector('.clients-marquee-wrapper');
        wrapper.addEventListener('mouseenter', () => {
            marqueeTrack.style.animationPlayState = 'paused';
        });
        wrapper.addEventListener('mouseleave', () => {
            marqueeTrack.style.animationPlayState = 'running';
        });
    }


    /* ============================================ */
    /*  11. 3D TILT EFFECT ON HOVER                 */
    /* ============================================ */

    function initTiltEffect() {
        const tiltElements = document.querySelectorAll('.tilt-element');

        tiltElements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                // Get mouse position relative to element center
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                // Calculate tilt angles (limit to roughly max 15 degrees)
                const tiltX = -(y / (rect.height / 2)) * 15;
                const tiltY = (x / (rect.width / 2)) * 15;

                el.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
                el.style.transition = 'none';
            });

            el.addEventListener('mouseleave', () => {
                el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
                el.style.transition = 'transform 0.5s ease-out';
            });
            
            el.addEventListener('mouseenter', () => {
                el.style.transition = 'transform 0.1s ease-out';
            });
        });
    }

    /* ============================================ */
    /*  INITIALIZE EVERYTHING                       */
    /* ============================================ */

    function init() {
        initParticles();
        initNavbar();
        initMobileNav();
        initActiveNav();
        initScrollReveal();
        initCounters();
        initSmoothScroll();
        initHeroParallax();
        initFormInteractions();
        initMarquee();
        initTiltEffect();
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
