// Gestion de la modal pour les articles
function initArticleModal() {
    const modal = document.getElementById('articleModal');
    const modalClose = document.querySelector('.modal-close');
    const articlesData = document.getElementById('articlesData');
    
    if (!modal || !articlesData) return;
    
    const articles = JSON.parse(articlesData.textContent);
    const articleCards = document.querySelectorAll('.article-card[data-article-id]');
    
    console.log('Articles trouvés:', articleCards.length); // Debug
    
    // Ouvrir la modal
    articleCards.forEach(card => {
        card.addEventListener('click', (e) => {
            console.log('Carte cliquée'); // Debug
            const articleId = card.getAttribute('data-article-id');
            console.log('Article ID:', articleId); // Debug
            const article = articles[articleId];
            
            if (article) {
                document.getElementById('modalTitle').textContent = article.title;
if (article.date) {
    document.getElementById('modalDate').textContent = article.date;
}
document.getElementById('modalTag').textContent = article.tag;
                document.getElementById('modalBody').innerHTML = article.content;
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
                console.log('Modal ouverte'); // Debug
            } else {
                console.log('Article non trouvé'); // Debug
            }
        });
    });
    
    // Fermer la modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Fermer avec la touche Echap
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

// Marquer le lien actif selon la page actuelle
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('nav a');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
    
    // Initialiser la modal
    initArticleModal();
});

// Formulaire de contact
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;

        try {
            // Utilise l'API Hatch si disponible
            const apiBaseUrl = window.HATCH_CONFIG?.apiBaseUrl || '';
            if (apiBaseUrl) {
                const response = await fetch(`${apiBaseUrl}/services/send_email`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, message })
                });

                if (response.ok) {
                    alert('Message envoyé avec succès !');
                    contactForm.reset();
                } else {
                    alert('Erreur lors de l\'envoi du message');
                }
            } else {
                alert('Service de mail non disponible. Message non envoyé.');
            }
        } catch (error) {
            alert('Erreur lors de l\'envoi du message');
            console.error(error);
        }
    });
}

// Vagues (garder le code existant)
class AWaves extends HTMLElement {
  connectedCallback() {
    this.svg = this.querySelector('.js-svg');
    this.mouse = {
      x: -10,
      y: 0,
      lx: 0,
      ly: 0,
      sx: 0,
      sy: 0,
      v: 0,
      vs: 0,
      a: 0,
      set: false,
    };
    this.lines = [];
    this.paths = [];
    this.noise = new Noise(Math.random());
    this.setSize();
    this.setLines();
    this.bindEvents();
    requestAnimationFrame(this.tick.bind(this));
  }

  bindEvents() {
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.addEventListener('touchmove', this.onTouchMove.bind(this));
  }

  onResize() {
    this.setSize();
    this.setLines();
  }

  onMouseMove(e) {
    this.updateMousePosition(e.pageX, e.pageY);
  }

  onTouchMove(e) {
    e.preventDefault();
    const touch = e.touches[0];
    this.updateMousePosition(touch.clientX, touch.clientY);
  }

  updateMousePosition(x, y) {
    const { mouse } = this;
    mouse.x = x - this.bounding.left;
    mouse.y = y - this.bounding.top + window.scrollY;

    if (!mouse.set) {
      mouse.sx = mouse.x;
      mouse.sy = mouse.y;
      mouse.lx = mouse.x;
      mouse.ly = mouse.y;
      mouse.set = true;
    }
  }

  setSize() {
    this.bounding = this.getBoundingClientRect();
    this.svg.style.width = `${this.bounding.width}px`;
    this.svg.style.height = `${this.bounding.height}px`;
  }

  setLines() {
    const { width, height } = this.bounding;
    this.lines = [];
    this.paths.forEach((path) => path.remove());
    this.paths = [];

    const xGap = 10;
    const yGap = 32;
    const oWidth = width + 200;
    const oHeight = height + 30;
    const totalLines = Math.ceil(oWidth / xGap);
    const totalPoints = Math.ceil(oHeight / yGap);
    const xStart = (width - xGap * totalLines) / 2;
    const yStart = (height - yGap * totalPoints) / 2;

    for (let i = 0; i <= totalLines; i++) {
      const points = [];
      for (let j = 0; j <= totalPoints; j++) {
        const point = {
          x: xStart + xGap * i,
          y: yStart + yGap * j,
          wave: { x: 0, y: 0 },
          cursor: { x: 0, y: 0, vx: 0, vy: 0 },
        };
        points.push(point);
      }

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.classList.add('a__line');
      path.classList.add('js-line');
      this.svg.appendChild(path);
      this.paths.push(path);
      this.lines.push(points);
    }
  }

  movePoints(time) {
    const { lines, mouse, noise } = this;
    lines.forEach((points) => {
      points.forEach((p) => {
        const move = noise.perlin2(p.x * 0.005, time * 0.0005) * 30;
        p.wave.x = move * Math.cos(p.x * 0.02);
        p.wave.y = move * Math.sin(p.y * 0.02);

        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - distance / 300);

        if (influence > 0) {
          const angle = Math.atan2(dy, dx);
          p.cursor.vx += Math.cos(angle) * influence * 2;
          p.cursor.vy += Math.sin(angle) * influence * 2;
        }

        p.cursor.vx *= 0.9;
        p.cursor.vy *= 0.9;
        p.x += p.cursor.vx + p.wave.x;
        p.y += p.cursor.vy + p.wave.y;
      });
    });
  }

  updatePath() {
    const { lines, paths } = this;
    lines.forEach((points, i) => {
      let d = `M${points[0].x},${points[0].y}`;
      points.forEach((p) => {
        d += ` L${p.x},${p.y}`;
      });
      paths[i].setAttribute('d', d);
    });
  }

  tick(time) {
    this.movePoints(time);
    this.updatePath();
    requestAnimationFrame(this.tick.bind(this));
  }
}

customElements.define('a-waves', AWaves);