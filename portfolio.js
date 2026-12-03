
(() => {
  const nav = document.querySelector('.site-nav');
  let previousY = window.scrollY;
  let ticking = false;

  function updateNavigation() {
    const currentY = window.scrollY;
    const delta = currentY - previousY;

    if (currentY < 80 || delta < -3) {
      nav?.classList.remove('nav-hidden');
    } else if (delta > 3 && currentY > 120 && !nav?.classList.contains('menu-open')) {
      nav?.classList.add('nav-hidden');
    }

    previousY = currentY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateNavigation);
      ticking = true;
    }
  }, { passive: true });

  const menuToggle = document.querySelector('.nav-toggle');
  const desktopQuery = window.matchMedia('(min-width: 861px)');

  function setMenu(open) {
    if (!nav || !menuToggle) return;

    nav.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');

    if (open) nav.classList.remove('nav-hidden');
  }

  menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));

  document.addEventListener('click', event => {
    if (nav?.classList.contains('menu-open') && !nav.contains(event.target)) {
      setMenu(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('menu-open')) {
      setMenu(false);
      menuToggle?.focus();
    }
  });

  desktopQuery.addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });

  document.querySelectorAll('.site-nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      document.querySelectorAll('.site-nav a').forEach(a => a.classList.remove('active'));
      link.classList.add('active');

      nav?.classList.remove('nav-hidden');
      setMenu(false);
    });
  });

  function initAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.skill-category__title').forEach(title => {
      gsap.fromTo(title, { x: -20, opacity: 0 }, {
        x: 0,
        opacity: 1,
        duration: .55,
        scrollTrigger: { trigger: title, start: 'top 94%', once: true }
      });
    });

    gsap.utils.toArray('.skill').forEach((skill, index) => {
      gsap.fromTo(skill, { y: 35, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: .7,
        delay: (index % 4) * .06,
        scrollTrigger: { trigger: skill, start: 'top 92%', once: true }
      });
    });

    gsap.utils.toArray('.home-section .entry').forEach(entry => {
      const meta = entry.querySelector('.entry__meta');
      const media = entry.querySelector('.entry__media');

      if (meta) {
        gsap.fromTo(meta, { x: -45, opacity: 0 }, {
          x: 0,
          opacity: 1,
          duration: .8,
          scrollTrigger: { trigger: entry, start: 'top 88%', once: true }
        });
      }

      if (media) {
        gsap.fromTo(media, { x: 45, opacity: 0 }, {
          x: 0,
          opacity: 1,
          duration: .8,
          scrollTrigger: { trigger: entry, start: 'top 88%', once: true }
        });
      }
    });

    gsap.utils.toArray('.present .entry').forEach(entry => {
      gsap.fromTo(entry, { x: 25, opacity: 0 }, {
        x: 0,
        opacity: 1,
        duration: .65,
        scrollTrigger: { trigger: entry, start: 'top 92%', once: true }
      });
    });
  }

  window.addEventListener('load', initAnimations, { once: true });

  document.querySelectorAll('.emailObfusquee').forEach(element => {
    const user = element.dataset.emailUser;
    const domain = element.dataset.emailDomain;

    if (!user || !domain) return;

    const address = `${user}@${domain}`;
    const anchor = document.createElement('a');

    anchor.href = `mailto:${address}`;
    anchor.textContent = address;

    element.replaceChildren(anchor);
  });

  const form = document.querySelector('#contact-form');

  form?.addEventListener('submit', event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const subject = encodeURIComponent(`Prise de contact — ${data.get('name')}`);
    const body = encodeURIComponent(
      `Nom : ${data.get('name')}\nEmail : ${data.get('email')}\nEntreprise : ${data.get('company')}\nPoste : ${data.get('role') || 'Non précisé'}\n\nMessage :\n${data.get('message')}`
    );

    window.location.href = `mailto:victor.frappaz@etu.univ-grenoble-alpes.fr?subject=${subject}&body=${body}`;
  });

  const modal = document.querySelector('#project-modal');

  if (modal) {
    const modalBody = modal.querySelector('.project-modal__body');
    const modalScroll = modal.querySelector('.project-modal__scroll');
    const closeButton = modal.querySelector('.project-modal__close');
    const pageParts = document.querySelectorAll('.site-nav, main, footer');

    let isOpen = false;
    let lastTrigger = null;
    let hideTimer = null;
    let savedScrollPosition = 0;

    const getProject = id => {
      const article = id ? document.getElementById(id) : null;
      return article && article.matches('.projects-section > article') ? article : null;
    };

    const ENDPOINT = 'https://formspree.io/f/maejwygp'; // fournie par Formspree
    const status = document.querySelector('#form-status');

    form?.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector('input[type="submit"]');
      button.disabled = true;
      try {
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw new Error();
        form.reset();
        status.textContent = 'Merci, votre message a bien été envoyé !';
      } catch {
        status.textContent = "L'envoi a échoué. Réessayez ou écrivez-moi directement par mail.";
      } finally {
        button.disabled = false;
      }
    });

    function openProject(id, trigger, pushState = true) {
      const article = getProject(id);

      if (!article || isOpen) return;

      clearTimeout(hideTimer);

      savedScrollPosition = window.scrollY;

      modalBody.replaceChildren(
        ...Array.from(article.childNodes, node => node.cloneNode(true))
      );

      modalBody.querySelector('h1')?.setAttribute('id', 'project-modal-title');

      modalScroll.scrollTop = 0;
      lastTrigger = trigger || document.activeElement;

      modal.hidden = false;

      void modal.offsetWidth;

      modal.classList.add('is-open');
      document.documentElement.classList.add('modal-open');

      pageParts.forEach(part => {
        part.inert = true;
      });

      isOpen = true;

      closeButton.focus({ preventScroll: true });

      if (pushState) {
        try {
          history.pushState({ project: id }, '', `#${id}`);
        } catch (e) {}
      }
    }

    function closeProject(fromHistory = false) {
      if (!isOpen) return;

      isOpen = false;

      modal.classList.remove('is-open');
      document.documentElement.classList.remove('modal-open');

      pageParts.forEach(part => {
        part.inert = false;
      });

      hideTimer = setTimeout(() => {
        modal.hidden = true;
        modalBody.replaceChildren();
      }, 260);

      if (lastTrigger?.isConnected) {
        lastTrigger.focus({ preventScroll: true });
      }

      if (!fromHistory && location.hash) {
        history.replaceState(null, '', location.pathname + location.search);
      }

      window.scrollTo({
        top: savedScrollPosition,
        behavior: 'instant'
      });

      previousY = savedScrollPosition;
    }

    document.querySelectorAll('.projects .entry a[href*="#"]').forEach(link => {
      link.addEventListener('click', event => {
        const id = link.hash.slice(1);

        if (!getProject(id)) return;

        event.preventDefault();
        openProject(id, link);
      });
    });

    closeButton.addEventListener('click', () => closeProject());

    modal.addEventListener('click', event => {
      if (event.target === modal) closeProject();
    });

    document.addEventListener('keydown', event => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        closeProject();
      } else if (event.key === 'Tab') {
        const focusables = [closeButton, modalScroll];
        const first = focusables[0];
        const last = focusables[1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('popstate', () => {
      const id = location.hash.slice(1);

      if (isOpen && !getProject(id)) {
        closeProject(true);
      } else if (!isOpen && getProject(id)) {
        openProject(id, null, false);
      }
    });

    if (getProject(location.hash.slice(1))) {
      openProject(location.hash.slice(1), null, false);
    }
  }
})();
