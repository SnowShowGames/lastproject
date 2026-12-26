
// ===== Бургер-меню =====
var burger = document.getElementById('burgerBtn');
var nav = document.getElementById('mainNav');
if (burger && nav) {
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('nav--open');
    burger.classList.toggle('burger--open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

// ===== Выпадающее меню (клик на мобильных) =====
var dropItem = document.querySelector('.nav__item--drop');
if (dropItem) {
  dropItem.addEventListener('click', function (e) {
    if (window.innerWidth < 900 && e.target.closest('.nav__item--drop > .nav__link')) {
      e.preventDefault();
      dropItem.classList.toggle('nav--drop-open');
    }
  });
}

// Закрытие меню по клику на пункт (мобильные)
nav && nav.addEventListener('click', function (e) {
  if (window.innerWidth < 900 && e.target.closest('a') && !e.target.closest('.nav__item--drop > .nav__link')) {
    nav.classList.remove('nav--open');
    burger.classList.remove('burger--open');
  }
});

// ===== Слайдер кейсов =====
var track = document.getElementById('sliderTrack');
var dotsBox = document.getElementById('sliderDots');
var prevBtn = document.getElementById('prevSlide');
var nextBtn = document.getElementById('nextSlide');
if (track && dotsBox && prevBtn && nextBtn) {
  var slides = track.children.length;
  var current = 0;

  for (var i = 0; i < slides; i++) {
    var dot = document.createElement('button');
    dot.className = 'slider__dot' + (i === 0 ? ' slider__dot--active' : '');
    dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
    dot.dataset.index = i;
    dotsBox.appendChild(dot);
  }

  function goTo(n) {
    current = (n + slides) % slides;
    track.style.transform = 'translateX(-' + current * 100 + '%)';
    var dots = dotsBox.children;
    for (var d = 0; d < dots.length; d++) {
      dots[d].classList.toggle('slider__dot--active', d === current);
    }
  }

  prevBtn.addEventListener('click', function () { goTo(current - 1); });
  nextBtn.addEventListener('click', function () { goTo(current + 1); });
  dotsBox.addEventListener('click', function (e) {
    var t = e.target.closest('.slider__dot');
    if (t) goTo(Number(t.dataset.index));
  });

  var startX = null;
  track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });
}

// ===== Отзывы =====
var reviews = [
  { text: '[Текст отзыва клиента — впиши из исходников]', author: '[Имя], [должность, компания]' },
  { text: '[Текст отзыва клиента №2]', author: '[Имя], [должность, компания]' },
  { text: '[Текст отзыва клиента №3]', author: '[Имя], [должность, компания]' }
];
var rText = document.getElementById('reviewText');
var rAuthor = document.getElementById('reviewAuthor');
var rPrev = document.getElementById('prevReview');
var rNext = document.getElementById('nextReview');
if (rText && rAuthor && rPrev && rNext) {
  var rIndex = 0;
  function showReview(n) {
    rIndex = (n + reviews.length) % reviews.length;
    rText.textContent = reviews[rIndex].text;
    rAuthor.textContent = reviews[rIndex].author;
  }
  rPrev.addEventListener('click', function () { showReview(rIndex - 1); });
  rNext.addEventListener('click', function () { showReview(rIndex + 1); });
}

// ===== FAQ-аккордеон =====
document.querySelectorAll('.faq-item').forEach(function (item) {
  item.querySelector('.faq-item__question').addEventListener('click', function () {
    var isOpen = item.classList.contains('faq-item--open');
    document.querySelectorAll('.faq-item').forEach(function (it) { it.classList.remove('faq-item--open'); });
    if (!isOpen) item.classList.add('faq-item--open');
  });
});

// ===== Форма заявки =====
var form = document.getElementById('contactForm');
var status = document.getElementById('formStatus');
if (form && status) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = 'Заполните обязательные поля: имя и корректный email.';
      status.className = 'form__status form__status--err';
      return;
    }
    var endpoint = form.getAttribute('data-endpoint');
    var data = new FormData(form);

    if (!endpoint) {
      status.textContent = 'Демо-режим: форма заполнена верно. Добавьте эндпоинт Formspree в data-endpoint — и заявки начнут уходить на почту.';
      status.className = 'form__status form__status--ok';
      form.reset();
      return;
    }

    status.textContent = 'Отправляем…';
    status.className = 'form__status';

    fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (res.ok) {
          status.textContent = 'Заявка отправлена! Свяжемся с вами в течение рабочего дня.';
          status.className = 'form__status form__status--ok';
          form.reset();
        } else {
          throw new Error('HTTP ' + res.status);
        }
      })
      .catch(function () {
        status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или напишите нам на почту.';
        status.className = 'form__status form__status--err';
      });
  });
}
