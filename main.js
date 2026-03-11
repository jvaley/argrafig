document.addEventListener('DOMContentLoaded', () => {
    const cursor = document.getElementById('laserCursor');

    // Mouse movement
    document.addEventListener('mousemove', (e) => {
        if (cursor) {
            cursor.style.display = 'block';
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        }
    });

    // Touch movement (Responsive)
    document.addEventListener('touchmove', (e) => {
        if (cursor && e.touches.length > 0) {
            cursor.style.display = 'block';
            cursor.style.left = e.touches[0].clientX + 'px';
            cursor.style.top = e.touches[0].clientY + 'px';
        }
    }, { passive: true });

    document.addEventListener('touchstart', (e) => {
        if (cursor && e.touches.length > 0) {
            cursor.style.display = 'block';
            cursor.style.left = e.touches[0].clientX + 'px';
            cursor.style.top = e.touches[0].clientY + 'px';
        }
    }, { passive: true });

    document.addEventListener('touchend', () => {
        if (cursor) {
            setTimeout(() => {
                cursor.style.display = 'none';
            }, 1000); // Fade out feel
        }
    });

    document.addEventListener('mouseleave', () => {
        if (cursor) {
            cursor.style.display = 'none';
        }
    });

    // =====================================================
    // LASER SCAN SYSTEM
    // Injects a real .laser-beam div inside each image
    // container (.laser-target), positioned absolutely.
    // JS controls animation via mouseenter on the card.
    // =====================================================

    // Inject laser beam into every .laser-target image div
    document.querySelectorAll('.laser-target').forEach(imgDiv => {
        const beam = document.createElement('div');
        beam.className = 'laser-beam';
        imgDiv.appendChild(beam);
    });

    // Fire laser on card hover — listen on the parent card (.laser-card)
    document.querySelectorAll('.laser-card').forEach(card => {
        const beam = card.querySelector('.laser-beam');
        if (!beam) return;

        card.addEventListener('mouseenter', () => {
            // Remove, reflow, re-add → guarantees restart every time
            beam.classList.remove('laser-firing');
            void beam.offsetWidth; // force DOM reflow
            beam.classList.add('laser-firing');
        });

        card.addEventListener('mouseleave', () => {
            beam.classList.remove('laser-firing');
        });

        // Touch support
        card.addEventListener('touchstart', () => {
            beam.classList.remove('laser-firing');
            void beam.offsetWidth;
            beam.classList.add('laser-firing');
        }, { passive: true });
    });

    // IntersectionObserver for scroll-in scan (one-time reveal)
    const scanObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const beam = entry.target.querySelector('.laser-beam');
                if (beam) {
                    beam.classList.remove('laser-firing');
                    void beam.offsetWidth;
                    beam.classList.add('laser-firing');
                }
            }
        });
    }, { root: null, threshold: 0.2 });

    document.querySelectorAll('.laser-target').forEach(el => {
        scanObserver.observe(el);
    });

    // Optional: Add smooth scroll for local links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#') && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // Mobile Menu Toggle
    const burger = document.getElementById('burger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const overlay = document.getElementById('menu-overlay');
    const mobileLinks = document.querySelectorAll('#mobile-menu a');

    const toggleMenu = () => {
        mobileMenu.classList.toggle('active');
        overlay.classList.toggle('active');
    };

    if (burger) burger.addEventListener('click', toggleMenu);
    if (overlay) overlay.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', toggleMenu);
    });
});
