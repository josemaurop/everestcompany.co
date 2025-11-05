// Canvas Particle Animation
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 100;

    // Create particles
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            opacity: Math.random() * 0.5 + 0.3,
        });
    }

    // Animation loop
    function animate() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        particles.forEach((particle) => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;

            // Bounce off edges
            if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;

            // Draw particle
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${particle.opacity})`;
            ctx.fill();

            // Draw connections
            particles.forEach((particle2) => {
                const dx = particle.x - particle2.x;
                const dy = particle.y - particle2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(212, 175, 55, ${0.1 * (1 - distance / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(particle2.x, particle2.y);
                    ctx.stroke();
                }
            });
        });

        requestAnimationFrame(animate);
    }

    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Smooth Scroll to Section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// IntersectionObserver for Reveal Animations
function initRevealAnimations() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');

                    // --- ★★★ INÍCIO DA CORREÇÃO ★★★ ---

                    let counter = null;

                    // Caso 1: O próprio elemento é o contador (ex: o do Hero)
                    if (entry.target.dataset.target) {
                        counter = entry.target;
                    } else {
                        // Caso 2: O elemento contém um contador (ex: os .data-card)
                        counter = entry.target.querySelector('[data-target]');
                    }

                    // Se encontrámos um contador, anima-o!
                    if (counter) {
                        animateCounter(counter);
                    }

                    // --- FIM DA CORREÇÃO ---
                }
            });
        },
        { threshold: 0.2 }
    );

    const elements = document.querySelectorAll('.animate-reveal');
    elements.forEach((el) => {
        const delay = el.getAttribute('data-delay');
        if (delay) {
            el.style.transitionDelay = `${delay}ms`;
        }
        observer.observe(el);
    });
}

// Flip Cards on Click
function initFlipCards() {
    const cards = document.querySelectorAll('.case-card');
    cards.forEach((card) => {
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
        });
    });
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Form Submission
// Form Submission (Versão n8n - FINAL)
function initForm() {
    const form = document.getElementById('ctaForm');
    // Verifique se o formulário existe nesta página
    if (!form) {
        return;
    }

    const emailInput = document.getElementById('emailInput');
    const submitButton = form.querySelector('button[type="submit"]');

    // ★★★ O SEU URL DE WEBHOOK REAL ESTÁ AQUI ★★★
    const n8nWebhookURL = 'https://webhook.guilhermekuhn.com.br/webhook/2b2b0380-b003-4892-9232-326f34a37efd';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = emailInput.value.trim();

        // --- Validação (mantém-se igual) ---
        if (!email) {
            showToast('Please enter your email address', 'error');
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        // --- Feedback (mantém-se igual) ---
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting...';

        // --- Submissão Real (Fetch para o n8n) ---
        try {
            const response = await fetch(n8nWebhookURL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                // Enviamos um objeto JSON com o e-mail
                body: JSON.stringify({
                    email: emailInput.value
                })
            });

            if (response.ok) {
                // SUCESSO
                showToast("Thank you! We'll reach out to you at the peak.", 'success');
                emailInput.value = ''; // Limpa o campo
            } else {
                // Erro do n8n (ex: 404, 500)
                throw new Error('Network response was not ok.');
            }

        } catch (error) {
            // Erro de rede (ex: sem internet)
            showToast('Submission failed. Please try again.', 'error');
        }

        // Reabilita o botão, quer tenha sucesso ou falhe
        submitButton.disabled = false;
        submitButton.textContent = 'Join the Peak';
    });
}

// Initialize all functions when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initRevealAnimations();
    initFlipCards();
    initForm();
});

// Handle window resize for canvas
window.addEventListener('load', () => {
    initParticles();
});

function animateCounter(targetElement) {
    // Se já foi animado, não faz nada (proteção)
    if (targetElement.dataset.animated) {
        return;
    }
    targetElement.dataset.animated = true; // Marca como animado

    const finalValue = parseFloat(targetElement.dataset.target);
    const prefix = targetElement.dataset.prefix || '';
    const suffix = targetElement.dataset.suffix || '';
    const duration = 5000; // 2.5 segundos
    let startTime = null;

    function updateText(currentValue) {
        // Se o valor for inteiro (como '10'), não mostra casas decimais
        if (currentValue % 1 === 0) {
            targetElement.innerText = `${prefix}${currentValue.toLocaleString('en-US')}${suffix}`;
        } else {
            // Se tiver decimais (ex: 4.5), mostra um
            targetElement.innerText = `${prefix}${currentValue.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${suffix}`;
        }
    }

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;

        const percentage = Math.min(progress / duration, 1);
        const currentValue = percentage * finalValue;

        updateText(currentValue);

        if (percentage < 1) {
            requestAnimationFrame(animate);
        } else {
            // Garante que o valor final exato é mostrado
            updateText(finalValue);
        }
    }

    requestAnimationFrame(animate);
}