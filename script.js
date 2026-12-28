'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initMenu();
  initSlider();
  initReviews();
  initFaq();
  initForm();
});

/* ===================== 1. Меню ===================== */
function initMenu() {
  const burger = document.getElementById('burgerBtn');
  const nav = document.getElementById('mainNav');
  if (!burger || !nav) return;

  const desktop = window.matchMedia('(min-width: 1024px)');
  const dropItems = nav.querySelectorAll('.nav__item--drop');
  const $ = window.jQuery;
  const $nav = $ ? $(nav) : null;

  function setMenu(open) {
    if (open) {
      nav.classList.add('nav--open');
      if ($nav && !desktop.matches) $nav.hide().slideDown(300);
    } else {
      if ($nav && !desktop.matches && nav.classList.contains('nav--open')) {
        $nav.slideUp(300, () => {
          nav.classList.remove('nav--open');
          nav.style.display = '';
        });
      } else {
        nav.classList.remove('nav--open');
      }
    }
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  function closeDropdowns(animate) {
    dropItems.forEach(item => {
      const wasOpen = item.classList.contains('nav__item--open');
      item.classList.remove('nav__item--open');
      item.querySelector('.nav__toggle').setAttribute('aria-expanded', 'false');
      if (animate && wasOpen && $ && !desktop.matches) {
        $(item.querySelector('.dropdown')).stop(true, true).slideUp(200);
      }
    });
  }

  burger.addEventListener('click', () => setMenu(!nav.classList.contains('nav--open')));

  dropItems.forEach(item => {
    const toggle = item.querySelector('.nav__toggle');
    const dropdown = item.querySelector('.dropdown');
    toggle.addEventListener('click', () => {
      const willOpen = !item.classList.contains('nav__item--open');
      if (!desktop.matches) closeDropdowns(true);
      item.classList.toggle('nav__item--open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
      if (!desktop.matches && $ && dropdown) {
        if (willOpen) $(dropdown).hide().slideDown(200);
        else $(dropdown).stop(true, true).slideUp(200);
      }
    });
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { setMenu(false); closeDropdowns(false); });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { setMenu(false); closeDropdowns(false); }
  });

  desktop.addEventListener('change', () => { setMenu(false); closeDropdowns(false); });
}
/* ===================== 2. Слайдер кейсов ===================== */
function initSlider() {
  const root = document.getElementById('casesSlider');
  const track = document.getElementById('sliderTrack');
  const dotsBox = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('prevSlide');
  const nextBtn = document.getElementById('nextSlide');
  if (!root || !track || !dotsBox || !prevBtn || !nextBtn) return;

  const slides = Array.from(track.children);
  let index = 0;

  const perView = () => parseInt(getComputedStyle(root).getPropertyValue('--per'), 10) || 1;
  const maxIndex = () => Math.max(0, slides.length - perView());

  function renderDots() {
    dotsBox.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider__dot';
      dot.setAttribute('aria-label', `Перейти к слайду ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsBox.appendChild(dot);
    }
  }

  function update() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = slides[0].getBoundingClientRect().width + gap;
    track.style.transform = `translateX(${-index * step}px)`;
    dotsBox.querySelectorAll('.slider__dot').forEach((d, i) => {
      d.classList.toggle('slider__dot--active', i === index);
    });
  }

  function goTo(i) {
    const max = maxIndex();
    index = i < 0 ? max : i > max ? 0 : i;   // по кругу
    update();
  }

  prevBtn.addEventListener('click', () => goTo(index - 1));
  nextBtn.addEventListener('click', () => goTo(index + 1));

  // Свайп на телефонах
  const viewport = root.querySelector('.slider__viewport');
  let startX = 0, startY = 0, tracking = false;
  viewport.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX; startY = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  viewport.addEventListener('touchend', e => {
    if (!tracking) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) goTo(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // Пересчёт при изменении размера окна
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      index = Math.min(index, maxIndex());
      renderDots();
      update();
    }, 100);
  });

  renderDots();
  update();
}

/* ===================== 3. Отзывы ===================== */
function initReviews() {
  const reviews = Array.from(document.querySelectorAll('.review'));
  const nav = document.getElementById('reviewsNav');
  const prev = document.getElementById('prevReview');
  const next = document.getElementById('nextReview');
  const cur = document.getElementById('reviewCurrent');
  const total = document.getElementById('reviewTotal');
  if (!reviews.length || !nav) return;

  const pad = n => String(n).padStart(2, '0');
  let i = 0;

  function show(n) {
    i = (n + reviews.length) % reviews.length;
    reviews.forEach((r, k) => r.classList.toggle('review--active', k === i));
    cur.textContent = pad(i + 1);
  }

  total.textContent = pad(reviews.length);
  nav.hidden = reviews.length < 2;           // стрелки нужны только если отзывов больше одного
  const card = document.getElementById('reviews-widget');
  if (card) card.classList.toggle('reviews__card--single', reviews.length < 2);
  prev.addEventListener('click', () => show(i - 1));
  next.addEventListener('click', () => show(i + 1));
  show(0);
}

/* ===================== 4. FAQ-аккордеон ===================== */
function initFaq() {
  const list = document.getElementById('faqList');
  if (!list) return;

  list.addEventListener('click', e => {
    const btn = e.target.closest('.faq__q button');
    if (!btn) return;
    const item = btn.closest('.faq__item');
    const willOpen = !item.classList.contains('faq__item--open');

    list.querySelectorAll('.faq__item--open').forEach(it => {
      it.classList.remove('faq__item--open');
      it.querySelector('.faq__q button').setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      item.classList.add('faq__item--open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
}

/* ===================== 5. Форма (fetch, без перезагрузки) ===================== */
function initForm() {
  const form = document.getElementById('contactForm');
  const statusBox = document.getElementById('formStatus');   // не `status`!
  const submitBtn = document.getElementById('submitBtn');
  if (!form || !statusBox || !submitBtn) return;

  const endpoint = form.dataset.endpoint || form.action;

  const rules = {
    name: el => el.value.trim().length >= 2 || 'Введите имя (минимум 2 символа)',
    email: el => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) || 'Введите корректный e-mail',
    phone: el => el.value.trim() === '' || /^[+\d][\d\s()\-]{5,}$/.test(el.value.trim()) || 'Введите корректный номер телефона',
    consent: el => el.checked || 'Необходимо согласие на обработку данных'
  };

  function showError(name, message) {
    const field = form.elements[name];
    const out = form.querySelector(`[data-error-for="${name}"]`);
    if (out) out.textContent = message || '';
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateField(name) {
    const res = rules[name](form.elements[name]);
    showError(name, res === true ? '' : res);
    return res === true;
  }

  function validateAll() {
    // не используем every(), чтобы показать ошибки во всех полях сразу
    return Object.keys(rules).map(validateField).every(Boolean);
  }

  Object.keys(rules).forEach(name => {
    form.elements[name].addEventListener('input', () => {
      if (form.elements[name].getAttribute('aria-invalid') === 'true') validateField(name);
    });
    form.elements[name].addEventListener('change', () => validateField(name));
  });

  function setStatus(text, type) {
    statusBox.textContent = text;
    statusBox.className = 'form__status' + (type ? ` form__status--${type}` : '');
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();                      // страница не перезагружается
    setStatus('', '');
    if (!validateAll()) return;

    submitBtn.disabled = true;
    const label = submitBtn.textContent;
    submitBtn.textContent = 'Отправка…';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setStatus('Спасибо! Заявка отправлена, мы свяжемся с вами в ближайшее время.', 'ok');
        form.reset();
        Object.keys(rules).forEach(n => showError(n, ''));
      } else {
        const msg = data.errors && data.errors.map(x => x.message).join(', ');
        throw new Error(msg || `HTTP ${response.status}`);
      }
    } catch (err) {
      console.error('Ошибка отправки формы:', err);
      setStatus('Не удалось отправить заявку. Проверьте подключение к сети и попробуйте ещё раз.', 'err');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = label;
    }
  });
}
