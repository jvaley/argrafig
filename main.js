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
            if (href.startsWith('#') && href.length > 1 && !href.includes('=')) {
                e.preventDefault();
                
                // If we are coming from a service detail, update the state and reveal home
                if (window.location.hash.startsWith('#servicio=')) {
                    history.pushState(null, null, href);
                    handleRouting();
                }

                const target = document.querySelector(href);
                if (target) {
                    // Small delay in case home-view was just un-hidden
                    setTimeout(() => {
                        target.scrollIntoView({
                            behavior: 'smooth'
                        });
                    }, 50);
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
        link.addEventListener('click', () => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#') && window.location.hash.startsWith('#servicio=')) {
                window.location.hash = ''; // Reset hash if navigating from service back to a home section via menu
            }
            toggleMenu();
        });
    });

    // =====================================================
    // SPA ROUTING SYSTEM
    // =====================================================
    const homeView = document.getElementById('home-view');
    const serviceView = document.getElementById('service-view');
    const serviceDetail = document.getElementById('service-detail');

    function handleRouting() {
        const hash = window.location.hash;
        if (hash.startsWith('#servicio=')) {
            const serviceId = hash.split('=')[1];
            const data = window.serviceData ? window.serviceData[serviceId] : null;

            if (data) {
                // Hide home, show service view
                if(homeView) homeView.classList.add('hidden');
                if(serviceView) serviceView.classList.remove('hidden');
                window.scrollTo(0, 0);

                // Inject Content
                document.title = `${data.title} - Argrafig`;
                document.getElementById('service-title').innerText = data.title;
                document.getElementById('service-subtitle').innerText = data.subtitle;
                document.getElementById('service-desc').innerText = data.description;
                document.getElementById('service-bg').style.backgroundImage = `url('${data.image}')`;

                // Specs
                const specsContainer = document.getElementById('service-specs');
                specsContainer.innerHTML = ''; // clear previous
                data.specs.forEach((spec, index) => {
                    const li = document.createElement('li');
                    li.className = 'text-white flex items-start opacity-0 translate-x-4 transition-all duration-700';
                    li.style.transitionDelay = `${(index + 5) * 100}ms`;
                    li.innerHTML = `
                        <span class="w-6 h-6 rounded-none border border-brand-gold flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                            <i class="fas fa-check text-[10px] text-brand-gold"></i>
                        </span>
                        <span class="text-sm font-light leading-relaxed">${spec}</span>
                    `;
                    specsContainer.appendChild(li);
                    // Trigger reflow
                    void li.offsetWidth;
                    setTimeout(() => {
                        li.classList.remove('opacity-0', 'translate-x-4');
                    }, 50);
                });

                // WhatsApp link
                const waUrl = `https://wa.me/50253500897?text=${encodeURIComponent(data.wa_message)}`;
                document.getElementById('wa-cta').href = waUrl;

                // Gallery
                document.getElementById('gallery-1').style.backgroundImage = `url('${data.image}')`;
                document.getElementById('gallery-2').style.backgroundImage = `url('${data.image}')`;
                document.getElementById('gallery-3').style.backgroundImage = `url('${data.image}')`;

                // Reveal animations
                setTimeout(() => {
                    serviceDetail.classList.remove('opacity-0');
                    const subtitle = document.getElementById('service-subtitle');
                    const bg = document.getElementById('service-bg');
                    if(subtitle) subtitle.classList.remove('opacity-0', 'translate-y-4');
                    if(bg) bg.classList.remove('scale-110');
                }, 50);
            } else {
                goHome();
            }
        } else {
            goHome();
        }
    }

    function goHome() {
        if(homeView) homeView.classList.remove('hidden');
        if(serviceView) serviceView.classList.add('hidden');
        document.title = 'Argrafig | Corte y Precisión Gráfica';
        if(serviceDetail) serviceDetail.classList.add('opacity-0');
    }

    window.addEventListener('hashchange', handleRouting);
    
    // Back button in service view
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            // Check if we can scroll back down to the services grid
            window.location.hash = '#servicios'; 
        });
    }

    // Initial check on load
    handleRouting();
});
