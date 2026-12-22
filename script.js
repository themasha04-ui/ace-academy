/* ================= Ace Academy — interactions ================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Hero title: letter-by-letter entrance ---------- */
  let delay = 0.15;
  $$('.hero-title .word').forEach(word => {
    const text = word.textContent;
    word.textContent = '';
    [...text].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch;
      s.style.animationDelay = `${delay}s`; delay += 0.06;
      word.appendChild(s);
    });
  });

  /* ---------- 2. Header: solid on scroll, hides when scrolling down ---------- */
  const header = $('.header');
  const progress = $('.progress span');
  const toTop = $('.to-top');
  const player = $('.hero-player');
  const ball = $('.hero-ball');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop.classList.toggle('show', y > 900);
    if (!reduce && y < innerHeight * 1.2) player.style.translate = `0 ${y * 0.18}px`;   // parallax
    scrollBall = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 3. Mobile menu ---------- */
  const burger = $('.burger'), menu = $('.mobile-menu');
  const setMenu = open => {
    burger.classList.toggle('open', open); menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open); menu.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- 4. Active nav link while scrolling ---------- */
  const links = $$('.header .nav a');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'programs', 'coaches', 'events', 'contacts'].forEach(id => document.getElementById(id) && spy.observe(document.getElementById(id)));

  /* ---------- 5. Reveal on scroll + count-up numbers ---------- */
  const countUp = el => {
    const to = +el.dataset.to, dur = 1600, t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = to) : requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      // stagger siblings that appear together
      const sibs = $$('.reveal', el.parentElement).filter(s => !s.classList.contains('in'));
      el.style.transitionDelay = `${Math.max(0, sibs.indexOf(el)) * 0.08}s`;
      el.classList.add('in');
      $$('.count', el).forEach(countUp);
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$('.reveal, .label').forEach(el => io.observe(el));

  /* ---------- 6. Hero slider (caption + colour mood) ---------- */
  const slides = [
    { t: 'Tennis<br>Academy', tint: 'linear-gradient(180deg,rgba(10,40,90,.45) 0%,rgba(10,40,90,0) 22%),linear-gradient(0deg,rgba(0,0,0,.25),transparent 30%)' },
    { t: 'Junior<br>Camps', tint: 'linear-gradient(180deg,rgba(10,40,90,.45) 0%,rgba(10,40,90,0) 22%),linear-gradient(120deg,rgba(212,240,30,.28),transparent 55%)' },
    { t: 'Pro<br>Training', tint: 'linear-gradient(180deg,rgba(10,40,90,.55) 0%,rgba(10,40,90,0) 22%),linear-gradient(0deg,rgba(8,20,60,.55),transparent 60%)' },
  ];
  let slide = 0;
  const cap = $('.hero-caption'), tint = $('.hero-tint');
  const showSlide = i => {
    slide = (i + slides.length) % slides.length;
    cap.innerHTML = `<p class="cap-line">${slides[slide].t}</p>`;
    tint.style.background = slides[slide].tint;
  };
  $$('.hero-arrows .sq-btn').forEach(b => b.addEventListener('click', () => { showSlide(slide + +b.dataset.dir); restartAuto(); }));
  let auto; const restartAuto = () => { clearInterval(auto); if (!reduce) auto = setInterval(() => showSlide(slide + 1), 6000); };
  restartAuto();

  /* ---------- 7. Tennis ball: floats, follows the mouse, bounces on click ---------- */
  let mx = 0, my = 0, cx = 0, cy = 0, scrollBall = 0, hits = 0;
  const hero = $('.hero');
  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
  });
  hero.addEventListener('mouseleave', () => { mx = my = 0; });
  const loop = t => {
    cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
    const bob = reduce ? 0 : Math.sin(t / 700) * 10;
    ball.style.transform = `translate(${cx * 60}px, ${cy * 40 + bob - scrollBall * 0.45}px) rotate(${cx * 40 + scrollBall * 0.2}deg)`;
    player.style.transform = `translate(${cx * -18}px, ${cy * -10}px)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  ball.addEventListener('click', () => {
    ball.classList.remove('bounce'); void ball.offsetWidth; ball.classList.add('bounce');
    hits++;
    toast(hits === 1 ? 'Nice shot! 🎾' : hits < 5 ? `Rally: ${hits} hits` : `${hits} hits — time to book a trial!`);
  });

  /* ---------- 8. Custom cursor ---------- */
  const cur = $('.cursor-ball');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, { passive: true });
    document.addEventListener('mouseover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.program,.thumb,.tile,.hero-ball')));
  }

  /* ---------- 9. Image tilt on hover ---------- */
  $$('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      if (reduce) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ---------- 10. "More about us" expand ---------- */
  const moreBtn = $('.js-more'), more = $('.more');
  moreBtn.addEventListener('click', () => {
    const open = more.hidden;
    more.hidden = !open;
    if (open) more.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' });
    moreBtn.firstChild.textContent = open ? 'Show less ' : 'More about us ';
  });

  /* ---------- 11. Modals ---------- */
  const openModal = m => {
    m.hidden = false; requestAnimationFrame(() => m.classList.add('open'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => (m.querySelector('input,button.modal-close') || m).focus(), 50);
  };
  const closeModal = m => {
    m.classList.remove('open'); document.body.style.overflow = '';
    setTimeout(() => { m.hidden = true; }, 350);
  };
  $$('.modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.modal-close')) closeModal(m); });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.modal.open').forEach(closeModal); setMenu(false); } });

  /* booking */
  const booking = $('#booking'), form = $('.booking-form');
  const openBooking = program => {
    $('.booking-form-wrap', booking).hidden = false; $('.booking-done', booking).hidden = true;
    if (program) form.program.value = program;
    form.date.min = new Date().toISOString().slice(0, 10);
    setMenu(false); openModal(booking);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.js-open-booking');
    if (b) openBooking(b.dataset.program);
  });
  form.phone.addEventListener('input', () => {           // simple phone mask
    let d = form.phone.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
    form.phone.value = '+7' + (p[0] ? ` (${p[0]}` : '') + (p[0].length === 3 ? ')' : '') + (p[1] ? ` ${p[1]}` : '') + (p[2] ? `-${p[2]}` : '') + (p[3] ? `-${p[3]}` : '');
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const checks = [
      [form.name, form.name.value.trim().length >= 2, 'Please enter your name'],
      [form.phone, form.phone.value.replace(/\D/g, '').length === 11, 'Please enter a full phone number'],
      [form.date, !!form.date.value, 'Choose a date'],
    ];
    let ok = true;
    checks.forEach(([input, valid, msg]) => {
      const lab = input.closest('label');
      lab.classList.toggle('bad', !valid); lab.querySelector('em').textContent = valid ? '' : msg;
      if (!valid) ok = false;
    });
    if (!ok) return;
    $('.done-name', booking).textContent = form.name.value.trim();
    $('.booking-form-wrap', booking).hidden = true; $('.booking-done', booking).hidden = false;
    form.reset();
    setTimeout(() => closeModal(booking), 2600);
  });

  /* programs info */
  const PROGRAMS = [
    { name: 'Beginner Program', price: '4 900 ₽', per: '/ month', items: ['2 group lessons a week', 'Racket provided', 'Basic strokes & rules'] },
    { name: 'Intermediate Program', price: '7 400 ₽', per: '/ month', items: ['3 lessons a week', 'Video analysis of technique', 'Match play sessions'] },
    { name: 'Advanced Program', price: '11 900 ₽', per: '/ month', items: ['5 sessions + fitness', 'Personal training plan', 'Tournament support'] },
  ];
  const info = $('#info'), infoBox = $('.info-content', info);
  const renderPrograms = highlight => {
    infoBox.innerHTML = `<h3 class="h3">Training programs</h3><p class="muted">Pick the level that fits you — you can switch any time.</p>
      <div class="info-grid">${PROGRAMS.map((p, i) => `
        <div class="info-card" style="${i === highlight ? 'border-color:#111;background:#fff' : ''}">
          <b>${p.name}</b><div class="price">${p.price}<small class="muted" style="font-family:var(--body);font-size:13px"> ${p.per}</small></div>
          <ul>${p.items.map(t => `<li>${t}</li>`).join('')}</ul>
          <button class="btn-pill btn-lime js-open-booking" data-program="${p.name}">Book a trial</button>
        </div>`).join('')}</div>`;
    openModal(info);
  };
  $('.js-all-programs').addEventListener('click', () => renderPrograms(-1));
  $$('.program').forEach(p => {
    const go = () => renderPrograms(+p.dataset.program);
    p.addEventListener('click', go);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  info.addEventListener('click', e => { if (e.target.closest('.js-open-booking')) closeModal(info); });

  /* ---------- 12. Coaches carousel ---------- */
  const racket = '<svg viewBox="0 0 48 48"><ellipse cx="30" cy="17" rx="11" ry="13" transform="rotate(45 30 17)"/><path d="M22 17l13-8m-16 15 18-11M24 27l11-6M23 10l9 15m-15-9 9 14M17 28 5 41l3 3 13-12"/></svg>';
  const COACHES = [
    { name: 'Daniel Sokolov', role: 'Head coach', img: 'assets/coach_daniel.jpg', bio: 'Former national player with 10+ years of coaching experience. Specializes in technique, strategy and tournament prep.' },
    { name: 'Elena Morozova', role: 'Junior coach', initials: 'EM', color: '#d4f01e', bio: 'Works with kids from 5 years old. Turns first lessons into a game and builds strong basics.' },
    { name: 'Marco Rossi', role: 'Fitness & conditioning', initials: 'MR', color: '#9cc4ff', bio: 'Movement, footwork and injury prevention. Keeps players fast and healthy all season.' },
    { name: 'Anna Kim', role: 'Tactics coach', initials: 'AK', color: '#ffd7a8', bio: 'Match analysis and game plans for competitive players. Ex-college champion.' },
  ];
  const visual = c => c.img
    ? `<img src="${c.img}" alt="${c.name}">`
    : `<div class="avatar" style="background:${c.color}">${racket}<b>${c.initials}</b></div>`;
  let coach = 0;
  const photo = $('.coach-photo'), infoEl = $('.coach-info'), thumbs = $('.coach-thumbs');
  const renderCoach = (i, first) => {
    coach = (i + COACHES.length) % COACHES.length;
    const c = COACHES[coach];
    const old = photo.firstElementChild;
    photo.insertAdjacentHTML('beforeend', visual(c));
    if (old) { old.classList.add('leaving'); setTimeout(() => old.remove(), 600); }
    const fill = () => {
      $('.coach-name', infoEl).innerHTML = c.name.replace(' ', '<br>');
      $('.coach-role', infoEl).textContent = c.role;
      $('.coach-bio', infoEl).textContent = c.bio;
    };
    if (first) fill();
    else { infoEl.classList.add('swap'); setTimeout(() => { fill(); infoEl.classList.remove('swap'); }, 300); }
    thumbs.innerHTML = [1, 2].map(k => {
      const j = (coach + k) % COACHES.length, t = COACHES[j];
      return `<button class="thumb" data-j="${j}" aria-label="Show ${t.name}">${visual(t)}<span>${t.name}<br><small>${t.role}</small></span></button>`;
    }).join('');
  };
  renderCoach(0, true);
  $$('[data-coach]').forEach(b => b.addEventListener('click', () => renderCoach(coach + +b.dataset.coach)));
  thumbs.addEventListener('click', e => { const t = e.target.closest('.thumb'); if (t) renderCoach(+t.dataset.j); });
  // swipe on touch screens
  let sx = null;
  $('.coaches').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  $('.coaches').addEventListener('touchend', e => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) renderCoach(coach + (dx < 0 ? 1 : -1)); sx = null;
  });
  $('.js-profile').addEventListener('click', () => {
    const c = COACHES[coach];
    infoBox.innerHTML = `<h3 class="h3">${c.name}</h3><p class="muted">${c.role}</p><p style="margin:16px 0 22px;font-size:17px">${c.bio}</p>
      <div class="info-grid"><div class="info-card"><b>Experience</b>${8 + coach * 2}+ years</div><div class="info-card"><b>Groups</b>${['All levels', 'Kids 5–12', 'All levels', 'Advanced'][coach]}</div><div class="info-card"><b>Languages</b>Russian, English</div></div>
      <button class="btn-pill btn-lime js-open-booking" style="margin-top:20px" data-program="Beginner Program">Train with ${c.name.split(' ')[0]} <span class="arrow-dot outline"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></span></button>`;
    openModal(info);
  });

  /* ---------- 13. Facilities: tiles switch the big picture ---------- */
  const FAC = [
    { img: 'assets/facility_court.jpg', t: '6 courts', d: 'Hard courts under a glass roof plus outdoor clay — training all year round.' },
    { img: 'assets/prog_advanced.jpg', t: 'Fitness zone', d: 'Strength & cardio area with a coach-designed program for tennis players.' },
    { img: 'assets/about_balls.jpg', t: 'Cafe & lounge', d: 'Smoothies, coffee and a terrace overlooking the center court.' },
    { img: 'assets/about_court.jpg', t: 'Lockers rooms & showers', d: 'Personal lockers, showers and towels for every member.' },
  ];
  const fview = $('.facility-view'), fimg = $('img', fview), fcap = $('.facility-caption', fview);
  $$('.tile').forEach(tile => tile.addEventListener('click', () => {
    $$('.tile').forEach(t => t.classList.toggle('active', t === tile));
    const f = FAC[+tile.dataset.i];
    fimg.classList.add('fade');
    setTimeout(() => {
      fimg.src = f.img; fimg.alt = f.t;
      fcap.innerHTML = `<b>${f.t}</b><span>${f.d}</span>`;
      fimg.onload = () => fimg.classList.remove('fade');
      if (fimg.complete) fimg.classList.remove('fade');
      fview.classList.add('show'); clearTimeout(fview._t); fview._t = setTimeout(() => fview.classList.remove('show'), 3500);
    }, 250);
  }));

  /* ---------- misc ---------- */
  const toastEl = $('.toast');
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }
  $$('.socials a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('Social links will be added soon'); }));
  $('.year').textContent = new Date().getFullYear();
  onScroll();
})();
