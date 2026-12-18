(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Desktop Solutions Mega-Menu */
  const megaTrigger = document.querySelector('[data-mega-trigger]');
  const megaPanel = document.querySelector('[data-mega-panel]');

  function setMegaOpen(isOpen) {
    if (!megaTrigger || !megaPanel) return;
    megaTrigger.setAttribute('aria-expanded', String(isOpen));
    megaPanel.hidden = !isOpen;
  }

  if (megaTrigger && megaPanel) {
    megaTrigger.addEventListener('click', function () {
      const currentlyOpen = megaTrigger.getAttribute('aria-expanded') === 'true';
      setMegaOpen(!currentlyOpen);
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
        !megaTrigger.contains(event.target)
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

  /* 3. Home Hero Layered Technology Stack */
  const stackRoot = document.querySelector('[data-tech-stack]');
  if (stackRoot) {
    const planesWrap = stackRoot.querySelector('.stack-planes');
    const layers = Array.from(stackRoot.querySelectorAll('[data-stack-layer]'));

    function activateLayer(targetLayer) {
      if (planesWrap) planesWrap.classList.add('has-active');
      layers.forEach(function (layer) {
        const isMatch = layer === targetLayer;
        layer.classList.toggle('is-active', isMatch);
        const btn = layer.querySelector('[data-stack-btn]');
        if (btn) btn.setAttribute('aria-expanded', String(isMatch));
      });
    }

    layers.forEach(function (layer) {
      const btn = layer.querySelector('[data-stack-btn]');
      if (!btn) return;
      btn.addEventListener('click', function () {
        activateLayer(layer);
      });
      layer.addEventListener('mouseenter', function () {
        if (window.matchMedia('(min-width: 900px)').matches) {
          activateLayer(layer);
        }
      });
      btn.addEventListener('focus', function () {
        if (window.matchMedia('(min-width: 900px)').matches) {
          activateLayer(layer);
        }
      });
    });

    if (layers.length > 0) {
      activateLayer(layers[0]);
    }

    if (!prefersReduced) {
      stackRoot.classList.add('is-animating');
      window.setTimeout(function () {
        stackRoot.classList.remove('is-animating');
      }, 650);
    }
  }

  /* 4. Client Logo Marquee Pause Toggle */
  const marqueeToggle = document.querySelector('[data-marquee-toggle]');
  const marqueeViewport = document.querySelector('[data-marquee-viewport]');
  if (marqueeToggle && marqueeViewport) {
    marqueeToggle.addEventListener('click', function () {
      const paused = marqueeViewport.classList.toggle('is-paused');
      marqueeToggle.setAttribute('aria-pressed', String(paused));
      marqueeToggle.textContent = paused ? 'Resume' : 'Pause';
    });
  }

  /* 5. Count-up Verified Figures (runs once when visible unless reduced motion) */
  const countEls = Array.from(document.querySelectorAll('[data-count-target]'));
  if (countEls.length > 0 && !prefersReduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          const target = Number(el.getAttribute('data-count-target'));
          const suffix = el.getAttribute('data-count-suffix') || '';
          if (!Number.isFinite(target) || target <= 0) return;
          const duration = 520;
          const start = performance.now();
          function step(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const val = Math.max(1, Math.round(target * eased));
            el.textContent = String(val) + suffix;
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = String(target) + suffix;
            }
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.35 }
    );
    countEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 6. Email Link Assembly (reduces simple HTML scraping) */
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

      try {
        const formData = new FormData(form);
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          window.location.assign('/thank-you/');
        } else {
          if (statusBox) {
            statusBox.textContent =
              'The form service could not record your submission right now. Please call +91 98489 52992 or +91 92469 61768.';
            statusBox.classList.add('is-error');
            statusBox.hidden = false;
          }
        }
      } catch (_err) {
        if (statusBox) {
          statusBox.textContent =
            'A network error interrupted submission. Please call +91 98489 52992 or +91 92469 61768.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
      }
    });
  });
})();
