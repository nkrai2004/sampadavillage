// Sampada Village — shared interactions
document.addEventListener('DOMContentLoaded', function () {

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
    navLinks.id = navLinks.id || 'navLinks';
    menuBtn.setAttribute('aria-controls', navLinks.id);
    function setMenu(open) {
      navLinks.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.body.classList.toggle('mobile-menu-open', open);
    }
    menuBtn.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('open'));
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 880) setMenu(false);
    }, { passive: true });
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


  // Brijghat documentary slideshow — five real, openly licensed Wikimedia photographs
  var riverShow = document.querySelector('[data-nearby-slideshow]');
  if (riverShow) {
    var slideImages = [
      {src:'https://commons.wikimedia.org/wiki/Special:FilePath/Clock_tower_and_ghat,_Garhmukteshwar.jpg?width=1600', alt:'Clock tower and Ganga ghat at Garhmukteshwar'},
      {src:'https://commons.wikimedia.org/wiki/Special:FilePath/Ganga_river_Brajghat.jpg?width=1600', alt:'Ganga river and railway bridge at Brijghat'},
      {src:'https://commons.wikimedia.org/wiki/Special:FilePath/Brajghat_02.jpg?width=1600', alt:'Brijghat and Garhmukteshwar riverfront'},
      {src:'https://commons.wikimedia.org/wiki/Special:FilePath/Brajghat_03.jpg?width=1600', alt:'Brijghat riverfront and ghats'},
      {src:'https://commons.wikimedia.org/wiki/Special:FilePath/Brajghat,_Garhmukteshwar.jpg?width=1600', alt:'Brajghat on the bank of the Ganges'}
    ];
    var slides = riverShow.querySelectorAll('.nearby-slide');
    var dots = riverShow.querySelectorAll('.slideshow-dots button');
    var counter = riverShow.querySelector('.slideshow-counter');
    var pause = riverShow.querySelector('.slideshow-pause');
    var active = 0, paused = false, timer = null;
    var preload = slideImages.map(function (item) {
      var image = new Image();
      image.src = item.src;
      return image;
    });
    function showRiverSlide(next) {
      var incoming = 1 - active;
      var item = slideImages[next];
      slides[incoming].src = item.src;
      slides[incoming].alt = item.alt;
      slides[incoming].setAttribute('aria-hidden', 'false');
      slides[active].classList.remove('is-active');
      slides[incoming].classList.add('is-active');
      slides[active].setAttribute('aria-hidden', 'true');
      active = incoming;
      var index = slideImages.findIndex(function (entry) { return entry.src === item.src; });
      if (counter) counter.textContent = String(index + 1).padStart(2, '0') + ' / 05';
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      riverShow.dataset.currentSlide = String(index);
    }
    var currentIndex = 0;
    function goToRiverSlide(index) {
      currentIndex = (index + slideImages.length) % slideImages.length;
      showRiverSlide(currentIndex);
    }
    function stopRiverTimer() { if (timer) window.clearInterval(timer); timer = null; }
    function startRiverTimer() {
      stopRiverTimer();
      if (!paused) timer = window.setInterval(function () {
        currentIndex = (currentIndex + 1) % slideImages.length;
        goToRiverSlide(currentIndex);
      }, 4000);
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goToRiverSlide(i); startRiverTimer(); });
    });
    if (pause) pause.addEventListener('click', function () {
      paused = !paused;
      pause.textContent = paused ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pause.title = paused ? 'Play slideshow' : 'Pause slideshow';
      if (paused) stopRiverTimer(); else startRiverTimer();
    });
    riverShow.addEventListener('mouseenter', stopRiverTimer);
    riverShow.addEventListener('mouseleave', startRiverTimer);
    riverShow.addEventListener('focusin', stopRiverTimer);
    riverShow.addEventListener('focusout', startRiverTimer);
    startRiverTimer();
  }

  // Footer year
  var y = document.querySelector('#year');
  if (y) y.textContent = new Date().getFullYear();

});


/* Sampada Village TV: play selected library video in the single TV screen. */
document.addEventListener('click', function (event) {
  const thumb = event.target.closest('.sampada-tv-thumb');
  if (!thumb) return;
  const section = thumb.closest('.sampada-tv');
  const player = section && section.querySelector('.sampada-tv-player');
  if (!player) return;
  const videoId = thumb.getAttribute('data-video-id');
  if (!videoId) return;
  section.querySelectorAll('.sampada-tv-thumb').forEach(function (item) {
    const active = item === thumb;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  player.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0&modestbranding=1';
  player.title = 'Sampada Village TV — ' + (thumb.getAttribute('data-video-title') || 'selected video');
});
