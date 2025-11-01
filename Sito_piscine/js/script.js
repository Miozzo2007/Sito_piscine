// ==========================================================
// INIZIALIZZAZIONE PRINCIPALE
// ==========================================================
document.addEventListener('DOMContentLoaded', function() {
    initScrollAnimations();
    initContactForm();
    initGalleryFilters();
    initLightbox();
    initTrustBar();
    initParallax();
    initStatsAnimation();
    initNavLinks();
});


// ==========================================================
// 1. LIGHTBOX/GALLERIA CON ZOOM E NAVIGAZIONE (CORRETTA)
// ==========================================================
function initLightbox() {
    const modal = document.getElementById('imageModal');
    if (!modal) return; // Esci se non è la pagina Galleria

    const modalImg = document.getElementById('modalImage');
    const closeBtn = document.querySelector('.close-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const clickableImages = document.querySelectorAll('.clickable-image');
    
    let currentImageIndex = 0;
    let images = [];
    let isZoomed = false;

    // Inizializza l'array delle immagini
    // Nota: lo script originale usa `clickableImages`, che funziona anche con i filtri.
    clickableImages.forEach((img, index) => {
        images.push(img.getAttribute('data-src') || img.src);
    });

    // Apri il modal quando si clicca su un'immagine
    clickableImages.forEach((img, index) => {
        img.addEventListener('click', function(e) {
            e.preventDefault();
            // Trova l'indice dell'immagine cliccata nell'array completo
            currentImageIndex = images.indexOf(this.getAttribute('data-src') || this.src); 
            openModal(this.getAttribute('data-src') || this.src);
        });
    });

    // Chiudi il modal
    closeBtn.addEventListener('click', closeModal);

    // Chiudi il modal cliccando fuori dall'immagine
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Navigazione precedente/successiva
    prevBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        navigate(-1);
    });

    nextBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        navigate(1);
    });

    // Navigazione con tastiera
    document.addEventListener('keydown', function(e) {
        if (modal.classList.contains('open')) {
            switch(e.key) {
                case 'Escape':
                    closeModal();
                    break;
                case 'ArrowLeft':
                    navigate(-1);
                    break;
                case 'ArrowRight':
                    navigate(1);
                    break;
                case ' ':
                case 'Enter':
                    e.preventDefault();
                    toggleZoom();
                    break;
            }
        }
    });

    // Zoom al doppio click o al click singolo (solo sull'immagine)
    modalImg.addEventListener('dblclick', toggleZoom);
    modalImg.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleZoom();
    });

    // ------------------------------------
    // Funzioni Core con Correzione Scroll
    // ------------------------------------
    function openModal(src) {
        modalImg.src = src;
        modalImg.classList.remove('zoomed');
        isZoomed = false;
        modal.classList.add('open');
        // CORREZIONE CRITICA: Aggiungi la classe per bloccare lo scroll e compensare il padding
        document.body.classList.add('modal-open'); 
        updateNavigation();
    }

    function closeModal() {
        modal.classList.remove('open');
        // CORREZIONE CRITICA: Rimuovi la classe per ripristinare lo scroll normale
        document.body.classList.remove('modal-open');
        modalImg.classList.remove('zoomed');
        isZoomed = false;
    }

    function navigate(direction) {
        currentImageIndex += direction;
        
        // Loop circolare
        if (currentImageIndex >= images.length) {
            currentImageIndex = 0;
        } else if (currentImageIndex < 0) {
            currentImageIndex = images.length - 1;
        }
        
        modalImg.src = images[currentImageIndex];
        modalImg.classList.remove('zoomed');
        isZoomed = false;
        updateNavigation();
    }

    function toggleZoom() {
        if (isZoomed) {
            modalImg.classList.remove('zoomed');
        } else {
            modalImg.classList.add('zoomed');
        }
        isZoomed = !isZoomed;
    }

    function updateNavigation() {
        if (images.length <= 1) {
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
        } else {
            prevBtn.style.display = 'block';
            nextBtn.style.display = 'block';
        }
    }
}


// ==========================================================
// 2. GESTIONE FILTRI GALLERIA
// ==========================================================
function initGalleryFilters() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Aggiorna stato attivo
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            const category = this.getAttribute('data-category');

            // Filtra elementi
            galleryItems.forEach(item => {
                if (category === 'all' || item.getAttribute('data-category') === category) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 100);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}


// ==========================================================
// 3. ANIMAZIONI DI SCORRIMENTO (FADE-IN) E SMOOTH SCROLL
// ==========================================================
function initScrollAnimations() {
    // Intersection Observer per animazioni al scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Osserva tutte le sezioni con classe fade-in-section
    document.querySelectorAll('.fade-in-section').forEach(section => {
        observer.observe(section);
    });

    // Smooth scroll per i link di navigazione
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                // Rimosso l'offset fisso (90px) e usata la funzione nativa che è più robusta
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}


// ==========================================================
// 4. ANIMAZIONE NUMERI STATISTICHE
// ==========================================================
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        obj.textContent = value.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function initStatsAnimation() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length > 0) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Prende il valore finale dal testo (assicurati che sia solo il numero o parse lo gestirà)
                    animateValue(entry.target, 0, parseInt(entry.target.textContent.replace(/[^0-9]/g, '')), 2000); 
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(stat => statsObserver.observe(stat));
    }
}


// ==========================================================
// 5. GESTIONE FORM DI CONTATTO (PAGINA CONTATTACI.HTML)
// ==========================================================
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;

            // Rimuovi messaggi precedenti
            document.querySelectorAll('.form-message').forEach(msg => msg.remove());
            document.querySelectorAll('.field-error').forEach(field => field.classList.remove('field-error'));

            // Mostra stato di invio
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Invio in corso...';
            submitBtn.disabled = true;
            
            let isValid = true;
            let successMsg;

            // Validazione Campi (più robusta)
            const requiredFields = this.querySelectorAll('[required]');
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.classList.add('field-error');
                    isValid = false;
                }
            });

            // Validazione email
            const emailField = this.querySelector('input[type="email"]');
            if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
                emailField.classList.add('field-error');
                isValid = false;
            }

            if (!isValid) {
                // Mostra messaggio di errore se la validazione fallisce
                const errorMsg = document.createElement('div');
                errorMsg.className = 'form-message error';
                errorMsg.innerHTML = '<i class="fas fa-exclamation-circle"></i> Per favore, correggi gli errori nel form.';
                this.insertBefore(errorMsg, this.firstChild);

                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                return;
            }

            // SIMULAZIONE/INVIO REALE (se usi un servizio come Formspree o simile)
            try {
                const formData = new FormData(this);
                // Sostituisci l'URL con il tuo endpoint di invio del form (e.g., Formspree, Netlify Forms)
                // Se non hai un endpoint, questa parte fallirà o dovrai commentarla.
                const response = await fetch(this.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    successMsg = document.createElement('div');
                    successMsg.className = 'form-message success';
                    successMsg.innerHTML = '<i class="fas fa-check-circle"></i> Messaggio inviato con successo! Ti ricontatteremo presto.';
                    this.reset();
                } else {
                    throw new Error("Errore durante l'invio al server.");
                }
            } catch (error) {
                console.error("Errore Invio Form:", error);
                successMsg = document.createElement('div');
                successMsg.className = 'form-message error';
                successMsg.innerHTML = '<i class="fas fa-exclamation-circle"></i> Errore! Riprova più tardi o contatta via telefono.';
            } finally {
                this.insertBefore(successMsg, this.firstChild);
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;

                // Rimuovi messaggio dopo 5 secondi
                setTimeout(() => {
                    successMsg.remove();
                }, 5000);
            }
        });
    }
}


// ==========================================================
// 6. ANIMAZIONE TRUST BAR E PARALLAX (Generale)
// ==========================================================
function initTrustBar() {
    const trustItems = document.querySelectorAll('.trust-item');
    trustItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.2}s`;
    });
}

// ==========================================================
// 7. GESTIONE ATTIVAZIONE LINK NAVIGAZIONE (Migliorata)
// ==========================================================
function initNavLinks() {
    const navLinks = document.querySelectorAll('.nav-link');

    // Funzione per impostare il link attivo in base all'URL della pagina
    function setActiveLinkBasedOnUrl() {
        const currentPath = window.location.pathname.split('/').pop().toLowerCase();
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            // Per le pagine normali (e.g., galleria.html)
            const linkPath = link.getAttribute('href').toLowerCase();
            if (linkPath === currentPath) {
                link.classList.add('active');
            }
            
            // Gestione del link 'index.html' quando la path è vuota o solo '/'
            if ((currentPath === '' || currentPath === 'index.html') && linkPath === 'index.html') {
                 link.classList.add('active');
            }
        });
    }

    // Esegui all'avvio
    setActiveLinkBasedOnUrl();
}