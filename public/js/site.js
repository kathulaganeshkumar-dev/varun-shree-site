(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Desktop Solutions Mega-Menu (hover open, hover-leave close, click and keyboard accessible) */
  const megaItem = document.querySelector('[data-mega-item]');
  const megaTrigger = document.querySelector('[data-mega-trigger]');
  const megaPanel = document.querySelector('[data-mega-panel]');
  const megaBackdrop = document.querySelector('[data-mega-backdrop]');
  const megaPillarLinks = Array.from(document.querySelectorAll('[data-mega-pillar]'));
  const megaServiceLinks = Array.from(document.querySelectorAll('[data-parent-pillar]'));
  const otherHeaderTargets = Array.from(
    document.querySelectorAll('.desktop-nav .nav-link, .header-actions a, .brand-mark')
  );

  let closeTimer = null;
  let lastHoverOpenAt = 0;

  function clearPillarHighlight() {
    megaPillarLinks.forEach(function (link) {
      link.classList.remove('is-active');
    });
    megaServiceLinks.forEach(function (link) {
      link.classList.remove('is-highlighted');
    });
  }

  function highlightPillar(slug) {
    clearPillarHighlight();
    if (!slug) return;
    megaPillarLinks.forEach(function (link) {
      if (link.getAttribute('data-mega-pillar') === slug) {
        link.classList.add('is-active');
      }
    });
    megaServiceLinks.forEach(function (link) {
      if (link.getAttribute('data-parent-pillar') === slug) {
        link.classList.add('is-highlighted');
      }
    });
  }

  function cancelClose() {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function setMegaOpen(isOpen) {
    if (!megaTrigger || !megaPanel) return;
    cancelClose();
    megaTrigger.setAttribute('aria-expanded', String(isOpen));
    megaPanel.hidden = !isOpen;
    if (megaBackdrop) {
      megaBackdrop.hidden = !isOpen;
    }
    if (!isOpen) {
      clearPillarHighlight();
    }
  }

  function scheduleMegaClose(delayMs) {
    cancelClose();
    closeTimer = window.setTimeout(function () {
      setMegaOpen(false);
    }, typeof delayMs === 'number' ? delayMs : 140);
  }

  if (megaTrigger && megaPanel) {
    const hoverTarget = megaItem || megaTrigger;

    hoverTarget.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      cancelClose();
      if (megaTrigger.getAttribute('aria-expanded') !== 'true') {
        lastHoverOpenAt = Date.now();
        setMegaOpen(true);
      }
    });

    hoverTarget.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'touch') return;
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      scheduleMegaClose(150);
    });

    megaPanel.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      cancelClose();
    });

    megaPanel.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'touch') return;
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      scheduleMegaClose(120);
    });

    otherHeaderTargets.forEach(function (el) {
      el.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'touch') return;
        if (megaTrigger.getAttribute('aria-expanded') === 'true') {
          scheduleMegaClose(40);
        }
      });
    });

    if (megaBackdrop) {
      megaBackdrop.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'touch') return;
        scheduleMegaClose(80);
      });
      megaBackdrop.addEventListener('click', function () {
        setMegaOpen(false);
      });
    }

    megaPillarLinks.forEach(function (link) {
      const slug = link.getAttribute('data-mega-pillar');
      link.addEventListener('mouseenter', function () {
        highlightPillar(slug);
      });
      link.addEventListener('focus', function () {
        highlightPillar(slug);
      });
    });

    megaServiceLinks.forEach(function (link) {
      const slug = link.getAttribute('data-parent-pillar');
      link.addEventListener('mouseenter', function () {
        highlightPillar(slug);
      });
      link.addEventListener('focus', function () {
        highlightPillar(slug);
      });
    });

    megaPanel.addEventListener('mouseleave', clearPillarHighlight);

    megaTrigger.addEventListener('click', function (event) {
      const currentlyOpen = megaTrigger.getAttribute('aria-expanded') === 'true';
      if (event.detail > 0 && currentlyOpen && Date.now() - lastHoverOpenAt < 400) {
        return;
      }
      setMegaOpen(!currentlyOpen);
    });

    megaPanel.addEventListener('focusout', function () {
      window.setTimeout(function () {
        const active = document.activeElement;
        if (
          megaTrigger.getAttribute('aria-expanded') === 'true' &&
          active &&
          !megaPanel.contains(active) &&
          !hoverTarget.contains(active)
        ) {
          setMegaOpen(false);
        }
      }, 0);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && megaTrigger.getAttribute('aria-expanded') === 'true') {
        setMegaOpen(false);
        megaTrigger.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        megaTrigger.getAttribute('aria-expanded') === 'true' &&
        !megaPanel.contains(event.target) &&
        !hoverTarget.contains(event.target)
      ) {
        setMegaOpen(false);
      }
    });
  }

  /* 2. Mobile Navigation Drawer with Focus Trap */
  const menuOpenBtn = document.querySelector('[data-drawer-open]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  const menuCloseBtn = document.querySelector('[data-drawer-close]');
  let lastTrigger = null;

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.closest('[hidden]'));
  }

  function openDrawer() {
    if (!drawer) return;
    lastTrigger = document.activeElement;
    drawer.hidden = false;
    document.body.classList.add('nav-open');
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');
    if (menuCloseBtn) menuCloseBtn.focus();
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.hidden = true;
    document.body.classList.remove('nav-open');
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  if (menuOpenBtn && drawer) {
    menuOpenBtn.addEventListener('click', openDrawer);
    if (menuCloseBtn) {
      menuCloseBtn.addEventListener('click', closeDrawer);
    }

    drawer.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = getFocusable(drawer);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    drawer.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* Drawer Accordions */
  document.querySelectorAll('[data-acc-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* 3. Email Link Assembly (reduces simple HTML scraping) */
  document.querySelectorAll('[data-email-slot]').forEach(function (slot) {
    const user = slot.getAttribute('data-email-user');
    const domain = slot.getAttribute('data-email-domain');
    if (!user || !domain) return;
    const addr = user + '@' + domain;
    const link = document.createElement('a');
    link.href = 'mailto:' + addr;
    link.textContent = addr;
    slot.innerHTML = '';
    slot.appendChild(link);
  });

  /* 7. Pre-fill topic from URL query parameter on Quote and Service Request forms */
  const params = new URLSearchParams(window.location.search);
  const topicParam = params.get('topic');
  if (topicParam) {
    document.querySelectorAll('[data-topic-map]').forEach(function (form) {
      const checkboxes = form.querySelectorAll('input[type="checkbox"][data-topic-slugs]');
      checkboxes.forEach(function (cb) {
        const slugs = (cb.getAttribute('data-topic-slugs') || '').split(',');
        if (slugs.includes(topicParam)) {
          cb.checked = true;
        }
      });
      const select = form.querySelector('select[name="sector"]');
      if (select) {
        const matchOpt = Array.from(select.options).find((o) => o.value === topicParam);
        if (matchOpt) select.value = topicParam;
      }
    });
  }

  /* 8. Accessible Form Validation, Honeypot and Timing Check */
  document.querySelectorAll('form[data-validate-form]').forEach(function (form) {
    const loadedAt = Date.now();
    const statusBox = form.querySelector('[data-form-status]');
    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
    let isSubmitting = false;

    function showFieldError(field, message) {
      const id = field.id;
      const errEl = id ? form.querySelector('#' + id + '-error') : null;
      field.setAttribute('aria-invalid', 'true');
      if (errEl) {
        errEl.textContent = message;
        errEl.hidden = false;
      }
    }

    function clearFieldError(field) {
      const id = field.id;
      const errEl = id ? form.querySelector('#' + id + '-error') : null;
      field.removeAttribute('aria-invalid');
      if (errEl) {
        errEl.textContent = '';
        errEl.hidden = true;
      }
    }

    form.querySelectorAll('input, select, textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        clearFieldError(input);
      });
      input.addEventListener('change', function () {
        clearFieldError(input);
      });
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (isSubmitting) return;

      if (statusBox) {
        statusBox.hidden = true;
        statusBox.classList.remove('is-error');
        statusBox.textContent = '';
      }

      /* Honeypot check */
      const hp = form.querySelector('input[name="company_website_url"]');
      if (hp && hp.value.trim() !== '') {
        return;
      }

      const requiredFields = Array.from(form.querySelectorAll('[required]'));
      let firstInvalid = null;
      let errorCount = 0;

      requiredFields.forEach(function (field) {
        clearFieldError(field);
        const type = field.getAttribute('type');
        const val = field.value.trim();

        if (type === 'checkbox' && !field.checked) {
          showFieldError(field, field.getAttribute('data-error-msg') || 'Tick this consent box to continue.');
          if (!firstInvalid) firstInvalid = field;
          errorCount++;
          return;
        }

        if (type !== 'checkbox' && val === '') {
          showFieldError(field, field.getAttribute('data-error-msg') || 'Enter a value in this required field.');
          if (!firstInvalid) firstInvalid = field;
          errorCount++;
          return;
        }

        if (type === 'email' && val !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          showFieldError(field, 'Enter a valid email address such as name@company.in.');
          if (!firstInvalid) firstInvalid = field;
          errorCount++;
          return;
        }

        if (type === 'tel' && val !== '' && val.replace(/[^0-9]/g, '').length < 8) {
          showFieldError(field, 'Enter a valid telephone number with at least 8 digits.');
          if (!firstInvalid) firstInvalid = field;
          errorCount++;
          return;
        }
      });

      /* Optional CV file validation on candidate form */
      const fileInput = form.querySelector('input[type="file"]');
      if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const lower = file.name.toLowerCase();
        const validExt = lower.endsWith('.pdf') || lower.endsWith('.doc') || lower.endsWith('.docx');
        if (!validExt) {
          showFieldError(fileInput, 'Upload a PDF or DOC document only.');
          if (!firstInvalid) firstInvalid = fileInput;
          errorCount++;
        } else if (file.size > 5 * 1024 * 1024) {
          showFieldError(fileInput, 'Select a file smaller than 5 MB.');
          if (!firstInvalid) firstInvalid = fileInput;
          errorCount++;
        }
      }

      if (errorCount > 0) {
        if (statusBox) {
          statusBox.textContent =
            'Please fix the highlighted ' +
            (errorCount === 1 ? 'field' : errorCount + ' fields') +
            ' below before submitting.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      /* Timing check: block automated instant valid POSTs under 1.5s */
      if (Date.now() - loadedAt < 1500) {
        if (statusBox) {
          statusBox.textContent = 'Please review your entry for a moment and submit again.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
        return;
      }

      const endpoint = form.getAttribute('data-form-endpoint') || '';
      if (!endpoint) {
        if (statusBox) {
          statusBox.textContent =
            'Online form submission is awaiting endpoint configuration by the site administrator. Please call +91 98489 52992 or +91 92469 61768 to submit your request directly.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
        return;
      }

      isSubmitting = true;
      const origBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        if (submitBtn.tagName === 'BUTTON') submitBtn.textContent = 'Submitting...';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          window.location.assign('/thank-you/');
          return;
        }
        if (statusBox) {
          statusBox.textContent =
            'The form service could not record your submission right now. Please call +91 98489 52992 or +91 92469 61768.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
      } catch (_err) {
        if (statusBox) {
          statusBox.textContent =
            'A network error interrupted submission. Please call +91 98489 52992 or +91 92469 61768.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
          if (submitBtn.tagName === 'BUTTON' && origBtnText) submitBtn.textContent = origBtnText;
        }
      }
    });
  });
  /* 4. Hero Background Slideshow */
  const heroSlideshow = document.querySelector('[data-hero-slideshow]');
  if (heroSlideshow) {
    const slides = heroSlideshow.querySelectorAll('.hero-bg-slide');
    if (slides.length > 1) {
      let slideIdx = 0;
      window.setInterval(function () {
        slides[slideIdx].classList.remove('is-active');
        slideIdx = (slideIdx + 1) % slides.length;
        slides[slideIdx].classList.add('is-active');
      }, 4500);
    }
  }

  /* 5. Stepped 3-Card Auto-Advancing Carousels */
  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    const track = carousel.querySelector('[data-carousel-track]');
    const slides = Array.from(carousel.querySelectorAll('[data-carousel-slide]'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    if (!track || slides.length === 0) return;

    const intervalMs = parseInt(carousel.getAttribute('data-carousel-interval') || '3000', 10);
    let currentIndex = 0;
    let timerId = null;
    let isPaused = false;

    function getCols() {
      const val = parseInt(window.getComputedStyle(carousel).getPropertyValue('--carousel-cols'), 10);
      if (val > 0) return val;
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function getStepWidth() {
      const cardWidth = slides[0].getBoundingClientRect().width;
      const gap = parseFloat(window.getComputedStyle(track).gap) || 0;
      return cardWidth + gap;
    }

    function render() {
      const cols = getCols();
      const maxIndex = Math.max(0, slides.length - cols);
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      if (currentIndex < 0) currentIndex = 0;

      const offset = currentIndex * getStepWidth();
      track.style.transform = 'translateX(-' + offset + 'px)';

      if (prevBtn) prevBtn.hidden = maxIndex === 0;
      if (nextBtn) nextBtn.hidden = maxIndex === 0;
    }

    function step(delta) {
      const cols = getCols();
      const maxIndex = Math.max(0, slides.length - cols);
      if (maxIndex === 0) return;
      currentIndex = currentIndex + delta;
      if (currentIndex > maxIndex) currentIndex = 0;
      if (currentIndex < 0) currentIndex = maxIndex;
      render();
    }

    function stopAuto() {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (isPaused) return;
      const cols = getCols();
      if (slides.length <= cols) return;
      timerId = window.setInterval(function () {
        step(1);
      }, intervalMs);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        step(-1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        step(1);
        startAuto();
      });
    }

    carousel.addEventListener('mouseenter', function () {
      isPaused = true;
      stopAuto();
    });

    carousel.addEventListener('mouseleave', function () {
      isPaused = false;
      startAuto();
    });

    carousel.addEventListener('focusin', function () {
      isPaused = true;
      stopAuto();
    });

    carousel.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!carousel.contains(document.activeElement)) {
          isPaused = false;
          startAuto();
        }
      }, 0);
    });

    window.addEventListener('resize', function () {
      render();
      startAuto();
    });

    render();
    startAuto();
  });
})();
