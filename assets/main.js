(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  // typing effect
  const roles = ['Full Stack Developer', 'Frontend Enthusiast', 'Laravel & PHP Builder', 'B.Sc IT Student'];
  const typed = $('#typed');
  if (reduce) typed.textContent = roles[0];
  else {
    let r = 0, i = 0, del = false;
    (function tick() {
      const word = roles[r];
      typed.textContent = word.slice(0, i);
      if (!del && i === word.length) { del = true; return setTimeout(tick, 1600); }
      if (del && i === 0) { del = false; r = (r + 1) % roles.length; }
      i += del ? -1 : 1;
      setTimeout(tick, del ? 35 : 80);
    })();
  }

  // ---- scroll reveal (Intersection Observer) - plays every time, scrolling down AND up ----
  // 1) mark extra elements so lists and the footer animate too
  $$('.slist li, .features li').forEach(el => el.classList.add('reveal', 'sm'));
  $$('.footer').forEach(el => el.classList.add('reveal', 'sm'));

  // 1b) choose an entrance style: slide from the left / right, or zoom in; everything else rises
  const anim = {
    left:  ['.ab__intro > .reveal', '.contact__col:first-child .reveal', '.sgroup:first-child'],
    right: ['.edu', '.contact__col:last-child .reveal', '.sgroup:last-child'],
    zoom:  ['.pcard', '.dobox', '.glance', '.mini']
  };
  Object.entries(anim).forEach(([kind, sels]) => sels.forEach(sel => $$(sel).forEach(el => el.dataset.anim = kind)));

  // 2) automatic stagger: children of a group appear one after another
  const groups = ['.skills', '.projects', '.ab__do', '.contact__col', '.slist', '.features'];
  groups.forEach(sel => $$(sel).forEach(group => {
    const kids = [...group.children].filter(k => k.classList.contains('reveal'));
    const step = group.matches('.slist, .features') ? .07 : .12;
    kids.forEach((k, i) => k.style.setProperty('--d', Math.min(i * step, .6) + 's'));
  }));

  // 3) the observer
  //    - enters (12% visible)  -> add .in            (fade in + slide into place)
  //    - fully out of view     -> remove .in         (reset, ready to play again)
  //      and remember on which side it left: above = it will slide DOWN into view when you scroll up,
  //      below = it will slide UP into view when you scroll down.
  const items = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      if (e.intersectionRatio >= .12) {
        el.classList.add('in');
      } else if (!e.isIntersecting) {
        el.classList.toggle('up', e.boundingClientRect.top < 0);
        el.classList.remove('in');
      }
    }), { threshold: [0, .12], rootMargin: '0px 0px -6% 0px' });
    items.forEach(el => io.observe(el));
  }

  // project thumbnails: show assets/projects/<name>.png only if the file exists
  $$('.thumb img').forEach(img => {
    img.addEventListener('load', () => { img.hidden = false; });
    img.src = img.getAttribute('src');
  });

  // project filters (All / Website / Web App)
  const cards = $$('.pcard');
  $$('.filters button').forEach(btn => btn.addEventListener('click', () => {
    $$('.filters button').forEach(b => b.classList.toggle('active', b === btn));
    const f = btn.dataset.f;
    cards.forEach(c => { c.hidden = !(f === 'all' || c.dataset.cat === f); });
  }));

  // project details dialog
  const dlg = $('#pdlg');
  cards.forEach(card => $('.pmore', card).addEventListener('click', () => {
    $('#pdlg-title').textContent = $('h3', card).textContent;
    $('#pdlg-body').innerHTML = $('.pdetail', card).innerHTML;
    dlg.showModal();
  }));
  $('.pdlg__close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // theme toggle
  $('#theme').addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  });

  // dock: highlight the section in view
  const links = $$('.dock__link[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => spy.observe($(l.getAttribute('href'))));

  // photo frame: shows assets/profile.jpg only if that file exists
  const img = $('#frame-img');
  img.addEventListener('load', () => {
    img.hidden = false; $('.frame__ph').hidden = true;
    // wide picture (e.g. a transparent cut-out) -> show it whole; tall portrait photo -> fill the frame
    if (img.naturalWidth / img.naturalHeight > .8) $('#frame').classList.add('is-cutout');
  });
  img.src = img.getAttribute('src');

  // smooth eased scrolling for every in-page link
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const goTo = (y, ms = 1000) => {
    if (reduce) return scrollTo(0, y);
    const from = scrollY, dist = y - from, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / ms);
      scrollTo(0, from + dist * ease(p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#home' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    goTo(id === '#home' ? 0 : target.getBoundingClientRect().top + scrollY);
    history.replaceState(null, '', id);
  }));

  // gentle fade of the hero content while scrolling away
  const heroText = $('.hero__grid');
  let tick = false;
  addEventListener('scroll', () => {
    if (tick || reduce) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      if (heroText) { const k = Math.min(1, y / innerHeight); heroText.style.opacity = 1 - k * .8; }
      tick = false;
    });
  }, { passive: true });

  // fixed name: add a glass background once the page is scrolled
  const mark = $('.mark');
  const markState = () => mark.classList.toggle('stuck', scrollY > 30);
  addEventListener('scroll', markState, { passive: true }); markState();

  // scroll progress
  const bar = $('#progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

// ---------------------------------------------------------------
// Contact form - validates the fields, then opens the visitor's default
// email app (Gmail, Outlook, Apple Mail ...) with the recipient, subject
// and body already filled in. The visitor only has to press Send there.
// ---------------------------------------------------------------
const MAIL_TO = 'vishwa10408@gmail.com';
const MAX_MAILTO_LENGTH = 1900;   // very long links are cut off by some email apps

// Builds the mailto: link. Every value goes through encodeURIComponent so
// characters such as & ? # + % and non-English text arrive unchanged.
// Line breaks use %0D%0A (CRLF) as the mailto standard requires.
function buildMailto(to, name, email, subject, message) {
  const body = [
    'Name: ' + name,
    'Email: ' + email,
    '',
    'Message:',
    message
  ].join('\r\n');
  return 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}

(() => {
  const form = document.getElementById('form');
  const status = document.getElementById('status');

  const say = (html, cls) => { status.innerHTML = html; status.className = 'form__status ' + (cls || ''); };
  const fieldOf = el => el.closest('.field');
  const setError = (el, msg) => {
    const f = fieldOf(el);
    f.classList.toggle('invalid', !!msg);
    f.querySelector('.err').textContent = msg || '';
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  // returns an error message, or '' when the field is fine
  const check = el => {
    const v = el.value.trim();
    if (!v) return 'This field is required.';
    if (el.name === 'name' && v.length < 2) return 'Please enter your full name.';
    if (el.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email address.';
    if (el.name === 'subject' && v.length < 3) return 'Subject is too short.';
    if (el.name === 'message' && v.length < 10) return 'Message must be at least 10 characters.';
    return '';
  };
  const fields = [...form.querySelectorAll('input[name=name], input[name=email], input[name=subject], textarea')];

  // live validation: after a field has been touched, re-check as the visitor types
  fields.forEach(el => {
    el.addEventListener('blur', () => setError(el, check(el)));
    el.addEventListener('input', () => { if (fieldOf(el).classList.contains('invalid')) setError(el, check(el)); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    let firstBad = null;
    fields.forEach(el => { const m = check(el); setError(el, m); if (m && !firstBad) firstBad = el; });
    if (firstBad) { say('Please fix the highlighted fields.', 'err'); firstBad.focus(); return; }
    if (form.elements._honey.value) return;    // spam bots fill the hidden field

    // values are sent exactly as typed (only leading/trailing spaces are trimmed)
    const link = buildMailto(MAIL_TO,
      form.elements.name.value.trim(),
      form.elements.email.value.trim(),
      form.elements.subject.value.trim(),
      form.elements.message.value.trim());

    if (link.length > MAX_MAILTO_LENGTH) {
      setError(form.elements.message, 'Message is too long to open in an email app. Please shorten it a little.');
      say('Your message is too long for the email link. Please shorten it, or email me directly at <a href="mailto:' + MAIL_TO + '">' + MAIL_TO + '</a>.', 'err');
      form.elements.message.focus();
      return;
    }

    window.location.href = link;               // opens the default email application
    say('Your email app should now be open with your message ready. <strong>Please press Send there to deliver it.</strong> '
      + 'If nothing opened, write to me at <a href="mailto:' + MAIL_TO + '">' + MAIL_TO + '</a>.', 'ok');
    // the form is NOT cleared, so nothing is lost if the email app did not open
  });
})();
