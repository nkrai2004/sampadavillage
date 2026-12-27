// Sampada Village — shared interactions
document.addEventListener('DOMContentLoaded', function () {

  // Sampada arrival: a pair of traditional timber doors opening on entry
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var arrival = document.createElement('div');
    arrival.className = 'village-arrival';
    arrival.setAttribute('aria-hidden', 'true');
    arrival.innerHTML = '<div class="arrival-door arrival-door-left"><span class="arrival-grain"></span><span class="arrival-brass"></span></div><div class="arrival-door arrival-door-right"><span class="arrival-grain"></span><span class="arrival-brass"></span></div><div class="arrival-threshold"></div>';
    document.body.appendChild(arrival);
    document.body.classList.add('arrival-in-progress');
    window.setTimeout(function () {
      arrival.classList.add('doors-open');
      document.body.classList.remove('arrival-in-progress');
    }, 180);
    window.setTimeout(function () {
      if (arrival.parentNode) arrival.parentNode.removeChild(arrival);
    }, 1900);
  }

  // Sticky header solid state
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('solid');
    else header.classList.remove('solid');
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      navLinks.classList.toggle('open');
      var expanded = navLinks.classList.contains('open');
      menuBtn.setAttribute('aria-expanded', expanded);
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { navLinks.classList.remove('open'); });
    });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Lightbox for gallery
  var lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var closeBtn = lightbox.querySelector('.lightbox-close');
    document.querySelectorAll('[data-lightbox]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        lbImg.src = link.getAttribute('href');
        lbImg.alt = link.querySelector('img') ? link.querySelector('img').alt : '';
        lightbox.classList.add('open');
      });
    });
    function closeLB() { lightbox.classList.remove('open'); lbImg.src = ''; }
    closeBtn.addEventListener('click', closeLB);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLB(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLB(); });
  }

  // Footer year
  var y = document.querySelector('#year');
  if (y) y.textContent = new Date().getFullYear();

});
