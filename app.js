/* ═══════════════════════════════════════════════════════════════
   SHIRVIL THAKUR — SNAPLINE PORTFOLIO (app.js)
   Resizable Hero Frame + 3D Sculpture + Case Drawer + Live Clock
   ═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── 1. RESIZABLE HERO FRAME (8 HANDLES) ───
  const frameEl = document.getElementById('resizable-frame');
  const dimsEl = document.getElementById('frame-dims');
  const hintEl = document.getElementById('resize-hint');
  const cursorDev = document.getElementById('cursor-dev');

  if (frameEl && dimsEl) {
    let isResizing = false;
    let activeDir = '';
    let startX = 0, startY = 0, startW = 0, startH = 0;

    function updateDims() {
      const w = Math.round(frameEl.offsetWidth);
      const h = Math.round(frameEl.offsetHeight);
      dimsEl.textContent = `${w} × ${h}`;
    }

    frameEl.querySelectorAll('.resize-handle').forEach((handle) => {
      handle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        isResizing = true;
        activeDir = handle.dataset.dir || 'br';
        startX = e.clientX;
        startY = e.clientY;
        startW = frameEl.offsetWidth;
        startH = frameEl.offsetHeight;
        if (hintEl) hintEl.textContent = 'Resizing frame...';
        if (cursorDev) cursorDev.style.opacity = '0.25';
      });
    });

    window.addEventListener('pointermove', (e) => {
      if (!isResizing) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      let newW = startW;
      let newH = startH;

      if (activeDir.includes('r')) newW = startW + dx;
      if (activeDir.includes('l')) newW = startW - dx;
      if (activeDir.includes('b')) newH = startH + dy;
      if (activeDir.includes('t')) newH = startH - dy;

      newW = Math.max(260, Math.min(560, newW));
      newH = Math.max(300, Math.min(600, newH));

      frameEl.style.width = `${newW}px`;
      frameEl.style.height = `${newH}px`;
      updateDims();
    });

    window.addEventListener('pointerup', () => {
      if (!isResizing) return;
      isResizing = false;
      if (hintEl) hintEl.textContent = 'Drag a handle to resize me';
      if (cursorDev) cursorDev.style.opacity = '1';
    });
  }

  // ─── 2. MULTI-LAYER CSS 3D TILT (2.5D) ───
  (function initHeroLayers() {
    const wrap = document.getElementById('frame-canvas-wrap');
    const stage25d = document.getElementById('stage-25d');
    const sheen = document.getElementById('layer-sheen');
    if (!wrap || !stage25d) return;

    let targetX = 0, targetY = 0;
    let curX = 0, curY = 0;

    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      targetX = (e.clientX - r.left) / r.width - 0.5;
      targetY = (e.clientY - r.top) / r.height - 0.5;
    });
    wrap.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
    });

    function render() {
      requestAnimationFrame(render);
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      stage25d.style.transform = `rotateY(${(curX * 14).toFixed(2)}deg) rotateX(${(-curY * 8).toFixed(2)}deg)`;
      if (sheen) {
        sheen.style.setProperty('--sx', `${(50 + curX * 45).toFixed(1)}%`);
        sheen.style.setProperty('--sy', `${(40 + curY * 45).toFixed(1)}%`);
      }
    }
    render();
  })();

  // ─── 2B. SHY / POINTER-AVOIDING ROLE CURSORS ───
  (function initShyCursors() {
    const stage = document.querySelector('.hero__frame-stage');
    const cursors = [
      { el: document.getElementById('cursor-pm'), phase: 0, ox: 0, oy: 0 },
      { el: document.getElementById('cursor-dev'), phase: 2.2, ox: 0, oy: 0 },
    ].filter((c) => c.el);
    if (!stage || !cursors.length) return;

    let pointer = null;
    window.addEventListener('mousemove', (e) => {
      pointer = { x: e.clientX, y: e.clientY };
    }, { passive: true });

    const clockStart = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      const t = (now - clockStart) / 1000;

      cursors.forEach((c) => {
        // Gentle ambient idle float
        const floatX = Math.sin(t * 1.1 + c.phase) * 8;
        const floatY = Math.cos(t * 0.9 + c.phase) * 10;

        let repelX = 0;
        let repelY = 0;
        if (pointer) {
          const r = c.el.getBoundingClientRect();
          const cx = r.left + r.width / 2 - c.ox;
          const cy = r.top + r.height / 2 - c.oy;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 150;
          if (dist < radius && dist > 0.1) {
            const force = Math.pow(1 - dist / radius, 1.4) * 95;
            repelX = (dx / dist) * force;
            repelY = (dy / dist) * force;
          }
        }

        c.ox += (repelX - c.ox) * 0.14;
        c.oy += (repelY - c.oy) * 0.14;
        c.el.style.transform = `translate3d(${(floatX + c.ox).toFixed(1)}px, ${(floatY + c.oy).toFixed(1)}px, 0)`;
      });
    }
    requestAnimationFrame(tick);
  })();

  // ─── 3. SELECTED WORKS VIEW TOGGLE (CAROUSEL DEFAULT | GRID) ───
  const toggleWorksBtn = document.getElementById('toggle-all-works');
  const extraWorks = document.querySelectorAll('.extra-work');
  const carouselBtn = document.getElementById('view-carousel-btn');
  const gridBtn = document.getElementById('view-grid-btn');
  const carouselPanel = document.getElementById('bend-carousel');
  const gridPanel = document.getElementById('work-grid-panel');
  let showingAll = false;

  function setWorkView(mode) {
    const isGrid = mode === 'grid';
    carouselBtn?.classList.toggle('active', !isGrid);
    gridBtn?.classList.toggle('active', isGrid);
    carouselBtn?.setAttribute('aria-selected', String(!isGrid));
    gridBtn?.setAttribute('aria-selected', String(isGrid));
    carouselPanel?.classList.toggle('is-hidden', isGrid);
    gridPanel?.classList.toggle('is-hidden', !isGrid);
    if (toggleWorksBtn) toggleWorksBtn.style.display = isGrid ? 'inline-flex' : 'none';
    if (!isGrid) window.dispatchEvent(new Event('resize'));
  }

  carouselBtn?.addEventListener('click', () => setWorkView('carousel'));
  gridBtn?.addEventListener('click', () => setWorkView('grid'));

  toggleWorksBtn?.addEventListener('click', () => {
    showingAll = !showingAll;
    extraWorks.forEach((el) => {
      el.style.display = showingAll ? 'flex' : 'none';
    });
    toggleWorksBtn.textContent = showingAll ? 'Show selected (4)' : 'Show all 6 works';
  });

  // ─── 4. CASE STUDY DATA & PAGE-FLIGHT EXPANSION TRANSITION ───
  const cases = {
    jzero: {
      title: 'JZero',
      subtitle: 'An engineering intelligence workspace turning live plant telemetry and 500-page manuals into fast diagnostics.',
      client: 'Tech Curve AI · Industrial Ops',
      role: 'Lead Product Designer',
      type: 'Industrial SaaS',
      year: '2025',
      duration: 'Ongoing · Live',
      img: 'assets/screen-jzero.jpg',
      gal1: 'assets/project-jzero.jpg',
      gal2: 'assets/project-als.jpg',
      overview: 'JZero helps plant engineers investigate equipment anomalies in minutes rather than hours by uniting live historian streams with technical documentation.',
      challenge: 'Operators previously had to cross-reference high-frequency sensor spikes in one tool against 500-page PDF maintenance manuals in another — causing slow triage and high cognitive load during critical incidents.',
      approach: 'We designed a synchronized split-pane diagnostics workspace. Clicking any anomaly spike on the time-series stream highlights the exact manual section and surfaces a guided root-cause checklist.',
      metrics: [
        { val: '−35%', desc: 'faster anomaly investigation time', lime: true },
        { val: '1-Click', desc: 'sensor-to-manual citation sync', lime: false },
        { val: 'Zero', desc: 'tab switching during triage', lime: false }
      ],
      quote: '"Bringing live telemetry and equipment manuals into one calm diagnostic flow completely changed how our plant operators respond to alerts."',
      author: 'Product & Engineering Team · JZero',
      next: 'magicwand'
    },
    magicwand: {
      title: 'ConQT MagicWand',
      subtitle: 'A visual no-code studio empowering non-technical teams to build full-stack web and mobile apps.',
      client: 'ConQT · TechCurve',
      role: 'Lead Product Designer',
      type: 'No-Code Builder',
      year: '2024',
      duration: 'Completed · Shipped',
      img: 'assets/screen-magicwand.jpg',
      gal1: 'assets/project-magicwand.jpg',
      gal2: 'assets/project-vms.jpg',
      overview: 'MagicWand lets operations and product teams design responsive interfaces, model relational databases, and wire API automations without writing boilerplate code.',
      challenge: 'Early prototypes exposed raw SQL concepts and complex webhook schemas upfront, overwhelming non-technical users before they could build their first screen.',
      approach: 'We unified the experience around a familiar drag-and-drop canvas, visual entity-relationship cards, and node-based trigger-action flows with progressive disclosure for advanced logic.',
      metrics: [
        { val: '3 mo', desc: 'shipped ahead of roadmap', lime: true },
        { val: '3-in-1', desc: 'UI, DB & workflow studio', lime: false },
        { val: '100%', desc: 'no-code deployment flow', lime: false }
      ],
      quote: '"Shirvil built the entire MagicWand visual node builder and database schema editor from zero. Exceptional developer handoff."',
      author: 'Ravi M. · CTO, TechCurve',
      next: 'superstarr'
    },
    superstarr: {
      title: 'Superstarr',
      subtitle: 'A social karaoke mobile app redesigned from heatmap and usability data to get singers on stage in two taps.',
      client: 'Superstarr Consumer App',
      role: 'UI/UX Designer',
      type: 'Mobile App',
      year: '2023',
      duration: '5 months',
      img: 'assets/screen-superstarr.jpg',
      gal1: 'assets/project-superstarr.jpg',
      gal2: 'assets/project-heartyhelper.jpg',
      overview: 'Superstarr combines solo singing, community duets, and live vocal challenges into a vibrant mobile social experience.',
      challenge: 'New users churned before singing their first track because song discovery, duet invites, and audio tuning controls were buried behind multiple nested tabs.',
      approach: 'Using Maze usability tests, A/B experiments, and Hotjar heatmaps, we simplified home navigation and surfaced trending one-tap duets right on launch.',
      metrics: [
        { val: '+25%', desc: 'user retention boost', lime: true },
        { val: '2 taps', desc: 'from launch to singing', lime: false },
        { val: 'Maze', desc: 'validated across user cohorts', lime: false }
      ],
      quote: '"Removing friction from the first 30 seconds turned casual browsers into daily duet creators."',
      author: 'Superstarr Product Team',
      next: 'vms'
    },
    vms: {
      title: 'ConQT VMS',
      subtitle: 'Modular vendor compliance and multi-tier procurement workflows built for enterprise teams.',
      client: 'BEC Chemicals & Bio E',
      role: 'UI/UX Designer',
      type: 'Enterprise B2B',
      year: '2024',
      duration: '10 months',
      img: 'assets/screen-vms.jpg',
      gal1: 'assets/project-vms.jpg',
      gal2: 'assets/project-als.jpg',
      overview: 'ConQT VMS centralizes vendor onboarding, compliance documentation, and multi-tier purchase approvals for enterprise manufacturing clients.',
      challenge: 'Procurement officers were juggling scattered email threads and spreadsheets to verify vendor documents and chase sign-offs across departments.',
      approach: 'We re-architected the ERP suite into modular status cards, clear compliance checklists, and automated multi-tier approval queues.',
      metrics: [
        { val: '+20%', desc: 'operational efficiency gain', lime: true },
        { val: '−18%', desc: 'dev handoff turnaround', lime: false },
        { val: 'Multi', desc: 'enterprise client rollouts', lime: false }
      ],
      quote: '"The ConQT VMS procurement overhaul cut approval friction by 20% for BEC Chemicals and Bio E. Clean, resilient architecture."',
      author: 'Alex T. · Enterprise PM',
      next: 'als'
    },
    als: {
      title: 'ALS Report Engine',
      subtitle: 'Automated SQL-to-WYSIWYG compliance reporting that replaced hours of error-prone manual copy-pasting.',
      client: 'ALS Enterprise SaaS',
      role: 'Product Designer',
      type: 'Automation SaaS',
      year: '2024',
      duration: '4 months',
      img: 'assets/screen-als.jpg',
      gal1: 'assets/project-als.jpg',
      gal2: 'assets/project-jzero.jpg',
      overview: 'ALS Report Generator connects directly to live batch databases so analysts can populate locked compliance templates and edit inline.',
      challenge: 'Analysts spent hours manually copying database records into Word documents, introducing formatting inconsistencies and compliance risks.',
      approach: 'We designed a live-data template binding interface with prebuilt audit blocks, real-time SQL field previews, and inline WYSIWYG editing.',
      metrics: [
        { val: '0', desc: 'manual copy-paste errors', lime: true },
        { val: 'Live', desc: 'SQL batch record sync', lime: false },
        { val: 'Instant', desc: 'compliance template export', lime: false }
      ],
      quote: '"Turning a manual copy-paste bottleneck into a one-click live report template saved our analysts hours every single week."',
      author: 'ALS Operations Team',
      next: 'heartyhelper'
    },
    heartyhelper: {
      title: 'HeartyHelper',
      subtitle: 'A trust-first domestic service marketplace with upfront verification badges and a 3-step booking flow.',
      client: 'HeartyHelper Platform',
      role: 'UI/UX Designer',
      type: 'Marketplace',
      year: '2023',
      duration: '2 months',
      img: 'assets/screen-heartyhelper.jpg',
      gal1: 'assets/project-heartyhelper.jpg',
      gal2: 'assets/project-superstarr.jpg',
      overview: 'HeartyHelper connects households with vetted domestic service providers through transparent profiles and predictable scheduling.',
      challenge: 'First-time visitors hesitated to complete bookings because verification details were hidden and the checkout funnel took six steps.',
      approach: 'We promoted background-check trust badges directly onto provider cards and collapsed scheduling and secure payment into three clear steps.',
      metrics: [
        { val: '−12%', desc: 'booking transaction time', lime: true },
        { val: '3 steps', desc: 'streamlined checkout flow', lime: false },
        { val: '100%', desc: 'verified provider badges', lime: false }
      ],
      quote: '"Surfacing trust signals upfront made households confident enough to book in half the steps."',
      author: 'HeartyHelper Team',
      next: 'jzero'
    }
  };

  let isFlying = false;
  function flyToCaseStudy(imgSrc, url, fromRect) {
    if (isFlying) return;
    if (!fromRect || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.location.href = url;
      return;
    }
    isFlying = true;
    const cover = document.createElement('div');
    cover.className = 'flight-cover';
    cover.style.left = `${fromRect.left}px`;
    cover.style.top = `${fromRect.top}px`;
    cover.style.width = `${fromRect.width}px`;
    cover.style.height = `${fromRect.height}px`;
    cover.style.borderRadius = '12px';
    cover.innerHTML = `<img src="${imgSrc}" alt=""><div class="flight-cover__scrim"></div>`;
    document.body.appendChild(cover);

    // Force layout before animating to full-viewport cover
    cover.getBoundingClientRect();
    cover.style.transition = 'left 0.58s cubic-bezier(0.7, 0, 0.2, 1), top 0.58s cubic-bezier(0.7, 0, 0.2, 1), width 0.58s cubic-bezier(0.7, 0, 0.2, 1), height 0.58s cubic-bezier(0.7, 0, 0.2, 1), border-radius 0.58s cubic-bezier(0.7, 0, 0.2, 1)';
    cover.classList.add('is-expanding');
    cover.style.left = '0px';
    cover.style.top = '0px';
    cover.style.width = '100vw';
    cover.style.height = '100vh';
    cover.style.borderRadius = '0px';

    window.setTimeout(() => {
      window.location.href = url;
    }, 560);
  }

  // Navigate from index.html Grid cards with expansion flight
  document.querySelectorAll('.work-card[data-case]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.case;
      const thumb = card.querySelector('.work-card__thumb');
      const img = card.querySelector('.work-card__thumb img');
      const rect = thumb ? thumb.getBoundingClientRect() : card.getBoundingClientRect();
      flyToCaseStudy(img ? img.src : `assets/screen-${id}.jpg`, `case-study.html?project=${encodeURIComponent(id)}`, rect);
    });
  });

  // Populate case-study.html if on case study page
  const csTitle = document.getElementById('cs-title');
  if (csTitle) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('project') || 'jzero';
    const c = cases[id] || cases.jzero;
    const next = cases[c.next] || cases.magicwand;

    document.title = `${c.title} — Case Study | Shirvil Thakur`;
    csTitle.textContent = c.title;
    document.getElementById('cs-subtitle').textContent = c.subtitle;
    document.getElementById('cs-client').textContent = c.client;
    document.getElementById('cs-role').textContent = c.role;
    document.getElementById('cs-type').textContent = c.type;
    document.getElementById('cs-year').textContent = c.year;
    document.getElementById('cs-duration').textContent = c.duration;
    document.getElementById('cs-hero-img').src = c.img;
    document.getElementById('cs-hero-img').alt = c.title;
    document.getElementById('cs-overview').textContent = c.overview;
    document.getElementById('cs-challenge').textContent = c.challenge;
    document.getElementById('cs-gal-1').src = c.gal1;
    document.getElementById('cs-gal-2').src = c.gal2;
    document.getElementById('cs-approach').textContent = c.approach;
    document.getElementById('cs-quote-text').textContent = c.quote;
    document.getElementById('cs-quote-author').textContent = c.author;

    document.getElementById('cs-metrics').innerHTML = c.metrics.map((m) => `
      <div class="cs-metric ${m.lime ? 'cs-metric--lime' : ''}">
        <div class="cs-metric__val">${m.val}</div>
        <div class="cs-metric__desc">${m.desc}</div>
      </div>
    `).join('');

    document.getElementById('cs-next').href = `case-study.html?project=${c.next}`;
    document.getElementById('cs-next-title').textContent = next.title;
    document.getElementById('cs-next-meta').textContent = `${next.type} · ${next.year}`;
    document.getElementById('cs-next-img').src = next.img;
  }

  // Scroll-direction-aware sticky topbar on case study page
  const stickyTopbar = document.getElementById('sticky-topbar');
  let prevScrollY = window.scrollY;
  if (stickyTopbar) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      stickyTopbar.classList.toggle('topbar--hidden', y > prevScrollY && y > 120);
      prevScrollY = y;
    }, { passive: true });
  }

  // ─── 5. FLOATING BOTTOM DOCK (ACTIVE SECTION HIGHLIGHT) ───
  const dock = document.getElementById('bottom-dock');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (dock) dock.classList.remove('hidden');

    // Active section link (only on index.html; keep Work active on case-study.html)
    if (!document.getElementById('cs-title')) {
      const sections = ['top', 'work', 'about', 'process', 'contact'];
      let current = 'top';
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el && y >= el.offsetTop - 260) current = id;
      });
      document.querySelectorAll('.dock-item').forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });
    }
  }, { passive: true });

  // ─── 6. LIVE NAGPUR CLOCK ───
  const clockEl = document.getElementById('nagpur-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const timeStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      clockEl.textContent = `${timeStr} in Nagpur, India`;
    } catch {
      clockEl.textContent = 'Nagpur, India';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  // ─── 7. COPY EMAIL & TOAST ───
  const copyBtn = document.getElementById('copy-email-btn');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('thakurshirvil@gmail.com');
      showToast('Copied thakurshirvil@gmail.com ✓');
    } catch {
      showToast('Email: thakurshirvil@gmail.com');
    }
  });

  // ─── 8. SNAPLINE CURSOR-ORIGIN BUTTON WIPE ([data-snp-fill]) ───
  document.querySelectorAll('[data-snp-fill]').forEach((btn) => {
    function setOrigin(e) {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const d = Math.max(rect.width, rect.height) * 2.4;
      btn.style.setProperty('--fx', `${x}px`);
      btn.style.setProperty('--fy', `${y}px`);
      btn.style.setProperty('--fd', `${d}px`);
    }
    btn.addEventListener('pointerenter', setOrigin);
    btn.addEventListener('pointermove', setOrigin);
  });

  // ─── 9. PROCESS PROTOTYPE SVG WIRES ("On click") ───
  function drawProcessWires() {
    const flow = document.getElementById('process-flow');
    const svg = document.getElementById('process-wires');
    if (!flow || !svg) return;

    if (window.innerWidth <= 900) {
      svg.innerHTML = '';
      return;
    }

    const flowRect = flow.getBoundingClientRect();
    const cards = [1, 2, 3, 4].map((n) => flow.querySelector(`.process-card[data-step="${n}"]`));
    if (cards.some((c) => !c)) return;

    svg.setAttribute('viewBox', `0 0 ${flowRect.width} ${flowRect.height}`);
    let markup = `
      <defs>
        <marker id="proto-arrow" viewBox="0 0 10 10" refX="5" refY="8" markerWidth="7" markerHeight="7" orient="0">
          <path d="M 1 2 L 5 9 L 9 2 Z" fill="#0a0a0a" />
        </marker>
        <marker id="proto-arrow-active" viewBox="0 0 10 10" refX="5" refY="8" markerWidth="7" markerHeight="7" orient="0">
          <path d="M 1 2 L 5 9 L 9 2 Z" fill="#d6ff3f" stroke="#0a0a0a" stroke-width="0.9" />
        </marker>
      </defs>
    `;

    for (let i = 0; i < 3; i++) {
      const fromRect = cards[i].getBoundingClientRect();
      const toRect = cards[i + 1].getBoundingClientRect();
      const fromIsLeft = i % 2 === 0;

      const x1 = (fromIsLeft ? fromRect.right : fromRect.left) - flowRect.left;
      const y1 = fromRect.top + fromRect.height / 2 - flowRect.top;

      // Target top edge above the text half of the destination card
      const x2 = (fromIsLeft
        ? toRect.left + toRect.width * 0.3
        : toRect.left + toRect.width * 0.28) - flowRect.left;
      const y2 = toRect.top - flowRect.top - 2;

      // Smooth organic cubic Bezier curve
      const cp1x = x1 + (x2 - x1) * 0.65;
      const cp1y = y1;
      const cp2x = x2;
      const cp2y = y1 + (y2 - y1) * 0.25;
      const d = `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`;

      const labelX = fromIsLeft ? x1 + 14 : x1 - 62;
      const labelY = y1 - 10;

      markup += `
        <g class="process-wire-group" data-wire-step="${i + 1}">
          <path d="${d}" fill="none" stroke="#0a0a0a" stroke-width="1.25" />
          <circle cx="${x1}" cy="${y1}" r="4.5" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.5" opacity="0" />
          <text x="${labelX}" y="${labelY}" fill="#605f5f" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" opacity="0">On click</text>
        </g>
      `;
    }

    svg.innerHTML = markup;

    // Store total path length for progressive scroll drawing
    svg.querySelectorAll('.process-wire-group path').forEach((path) => {
      const len = path.getTotalLength();
      path.dataset.len = String(len);
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
    });

    updateProcessScroll();
  }

  // Progressive scroll-driven reveal for Process cards + SVG prototype wires
  function updateProcessScroll() {
    const flow = document.getElementById('process-flow');
    if (!flow) return;
    const cards = [1, 2, 3, 4].map((n) => flow.querySelector(`.process-card[data-step="${n}"]`));
    const wires = [1, 2, 3].map((n) => flow.querySelector(`.process-wire-group[data-wire-step="${n}"]`));
    const vh = window.innerHeight || 800;

    // Reveal each card smoothly as it enters the lower 80% of the viewport,
    // and progressively draw the wire from card i -> card i+1 with scroll.
    cards.forEach((card, idx) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const triggerY = vh * 0.82;
      if (r.top <= triggerY) {
        card.classList.add('is-revealed');
      } else {
        card.classList.remove('is-revealed');
      }

      if (idx < 3) {
        const wire = wires[idx];
        const nextCard = cards[idx + 1];
        if (!wire || !nextCard) return;
        const p = wire.querySelector('path');
        const c = wire.querySelector('circle');
        const t = wire.querySelector('text');
        const nr = nextCard.getBoundingClientRect();

        // Progress 0..1 from when source card reveals (r.top = vh*0.78) to when next card reaches trigger
        const startY = vh * 0.78;
        const endY = vh * 0.72;
        const span = Math.max(120, (nr.top - r.top) + (startY - endY));
        const progress = Math.max(0, Math.min(1, (startY - r.top) / span));

        if (p) {
          const len = Number(p.dataset.len || 0);
          p.style.strokeDashoffset = `${(len * (1 - progress)).toFixed(1)}`;
          if (!wire.classList.contains('is-active')) {
            if (progress > 0.92) p.setAttribute('marker-end', 'url(#proto-arrow)');
            else p.removeAttribute('marker-end');
          }
        }
        const badgeOp = progress > 0.06 ? '1' : '0';
        if (c) c.setAttribute('opacity', badgeOp);
        if (t) t.setAttribute('opacity', badgeOp);
      }
    });
  }

  window.addEventListener('scroll', updateProcessScroll, { passive: true });

  // Highlight connected SVG prototype wire on process card hover
  document.querySelectorAll('.process-card[data-step]').forEach((card) => {
    const step = Number(card.dataset.step);
    card.addEventListener('mouseenter', () => {
      document.querySelectorAll('.process-wire-group').forEach((g) => {
        const ws = Number(g.dataset.wireStep);
        const active = ws === step || ws === step - 1;
        g.classList.toggle('is-active', active);
        const path = g.querySelector('path');
        if (path) path.setAttribute('marker-end', active ? 'url(#proto-arrow-active)' : 'url(#proto-arrow)');
      });
    });
    card.addEventListener('mouseleave', () => {
      document.querySelectorAll('.process-wire-group').forEach((g) => {
        g.classList.remove('is-active');
      });
      updateProcessScroll();
    });
  });

  drawProcessWires();
  window.addEventListener('resize', drawProcessWires);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawProcessWires);
  }

  // ─── 10. OPTIMIZED WEBGL STRIP LENS CAROUSEL ───
  (function initStripCarousel() {
    const root = document.getElementById('bend-carousel');
    const cv = document.getElementById('strip-gl');
    const rail = document.getElementById('strip-rail');
    const nameEl = document.getElementById('strip-name');
    const metaEl = document.getElementById('strip-meta');
    const countEl = document.getElementById('strip-count');
    const viewEl = document.getElementById('strip-view');
    if (!root || !cv) return;

    const items = [
      { src: 'assets/screen-jzero.jpg', title: 'JZero', summary: 'Industrial SaaS', year: '2025', link: 'case-study.html?project=jzero' },
      { src: 'assets/screen-magicwand.jpg', title: 'ConQT MagicWand', summary: 'No-Code Builder', year: '2024', link: 'case-study.html?project=magicwand' },
      { src: 'assets/screen-superstarr.jpg', title: 'Superstarr', summary: 'Mobile App', year: '2023', link: 'case-study.html?project=superstarr' },
      { src: 'assets/screen-vms.jpg', title: 'ConQT VMS', summary: 'Enterprise B2B', year: '2024', link: 'case-study.html?project=vms' },
      { src: 'assets/screen-als.jpg', title: 'ALS Report Engine', summary: 'Automation', year: '2024', link: 'case-study.html?project=als' },
      { src: 'assets/screen-heartyhelper.jpg', title: 'HeartyHelper', summary: 'Marketplace', year: '2023', link: 'case-study.html?project=heartyhelper' },
    ];
    const n = items.length;
    const mod = (a, b) => ((a % b) + b) % b;
    const pad = (v) => String(v).padStart(2, '0');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl = cv.getContext('webgl2', { antialias: true, alpha: true })
      || cv.getContext('webgl', { antialias: true, alpha: true });
    if (!gl) return;
    const gl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    gl.getExtension('OES_standard_derivatives');

    const VERT = `
      attribute vec2 aPos;
      uniform float uD, uA, uB, uC, uS, uVel, uTime, uCamY, uEdge, uHf, uLen, uFlat;
      uniform vec2 uView;
      varying vec2 vUv; varying float vOpen; varying float vEdge; varying float vDu; varying float vDv;
      void main() {
        vUv = aPos + 0.5;
        float yn = aPos.y;
        float d = uD + aPos.x * uLen;
        float ad = abs(d), e = max(0.0, ad - uFlat);
        float x = sign(d) * ((uA + uB) * min(ad, uFlat) + uA * e + uC / uS * (1.0 - exp(-uS * e)) + (uB - uC) * 0.07 * (1.0 - exp(-e / 0.07)));
        vOpen = exp(-e * 0.8);
        float h = uHf * (uA + uB) * (0.17 + 0.83 * exp(-e / 0.85));
        x -= uVel * (yn * yn) * 2.6;
        x += sin(yn * 5.0 + uTime * 2.0) * 0.05 * uVel;
        vec2 p = vec2(x, yn * h);
        float sc = e > 0.0 ? uA + uC * exp(-uS * e) + (uB - uC) * exp(-e / 0.07) : uA + uB;
        vDu = 1.0 / (uLen * sc);
        vDv = 1.0 / max(h, 0.001);
        float nx = p.x * 2.0 / uView.x;
        vEdge = sign(nx) * smoothstep(0.6, 1.0, abs(nx)) * uEdge;
        gl_Position = vec4(nx, (p.y - uCamY) * 2.0 / uView.y, 0.0, 1.0);
      }`;

    const FRAG_BASE = `
      precision highp float;
      uniform sampler2D uTex; uniform float uImg, uVel, uPa, uReady;
      varying vec2 vUv; varying float vOpen; varying float vEdge; varying float vDu;
      /*CORNER*/
      void main() {
        vec2 c = vUv - 0.5;
        float lens = 0.2 * (1.0 - vOpen) + min(1.2, abs(uVel) * 0.9);
        vec2 uv = 0.5 + c * (1.0 - lens * 0.42 * (0.25 - c.y * c.y) * 4.0);
        uv.x += uVel * 0.12 * (c.y * c.y);
        vec2 sc = uImg > uPa ? vec2(uPa / uImg, 1.0) : vec2(1.0, uImg / uPa);
        uv = (uv - 0.5) * sc + 0.5;
        vec3 col = vec3(0.0); float k = uVel * 0.02;
        float ob = min(0.6, abs(vEdge) * 0.7 * vDu), oc = ob * 0.35 * sign(vEdge);
        for (int i = 0; i < 15; i++) {
          float f = float(i) / 14.0 - 0.5, o = (k + ob) * f;
          col.r += texture2D(uTex, uv + vec2(o + oc, 0.0)).r;
          col.g += texture2D(uTex, uv + vec2(o, 0.0)).g;
          col.b += texture2D(uTex, uv + vec2(o - oc, 0.0)).b;
        }
        col /= 15.0;
        float g = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(g) * 0.92, col, 0.35 + 0.65 * vOpen);
        col *= mix(0.75, 1.0, vOpen);
        gl_FragColor = vec4(col * uReady, uReady) * corner();
      }`;

    const CORNER_ROUND = `uniform float uRad; varying float vDv;
      float corner(){ if (vDv <= 0.0) return 1.0; vec2 s = vec2(1.0 / max(vDu, 1e-6), 1.0 / vDv); float r = min(uRad, min(s.x, s.y) * 0.5); vec2 q = abs(vUv - 0.5) * s - (s * 0.5 - vec2(r)); float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; float px = uRad / 4.0; return 1.0 - smoothstep(-0.6 * px, 0.6 * px, d); }`;
    const FRAG_ROUND = FRAG_BASE.replace('/*CORNER*/', CORNER_ROUND);
    const FRAG_SQUARE = FRAG_BASE.replace('/*CORNER*/', 'float corner(){ return 1.0; }');

    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    let frag = sh(gl.FRAGMENT_SHADER, FRAG_ROUND);
    if (!gl.getShaderParameter(frag, gl.COMPILE_STATUS)) frag = sh(gl.FRAGMENT_SHADER, FRAG_SQUARE);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const U = {};
    ['uD', 'uA', 'uB', 'uC', 'uS', 'uVel', 'uTime', 'uCamY', 'uEdge', 'uHf', 'uLen', 'uFlat', 'uView', 'uTex', 'uImg', 'uPa', 'uReady', 'uRad']
      .forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });

    const SX = 40, SY = 24;
    const verts = [], idx = [];
    for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5);
    for (let j = 0; j < SY; j++) {
      for (let i = 0; i < SX; i++) {
        const a = j * (SX + 1) + i, b = a + 1, c = a + SX + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.uniform1i(U.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);

    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const pics = items.map((item) => ({ tex: null, asp: 1.42, at: 0, src: item.src }));
    let dirty = true;

    pics.forEach((p) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!img.naturalWidth) return;
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (gl2) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
        p.tex = t;
        p.asp = img.naturalWidth / Math.max(1, img.naturalHeight);
        p.at = performance.now();
        dirty = true;
      };
      img.src = p.src;
    });

    // Build ruler ticks
    if (rail) {
      rail.innerHTML = items.map((it, i) => `<button type="button" aria-label="${it.title}" data-tick="${i}"><i></i></button>`).join('');
      rail.querySelectorAll('button[data-tick]').forEach((btn) => {
        btn.addEventListener('click', () => go(Number(btn.dataset.tick)));
      });
    }

    let W = 1, H = 1, dpr = 1, phone = false, visW = 12.8, visH = 8, camY = -0.45;
    const S = { a: 0.16, b: 5.44, c: 2.0, s: 0.8 };
    const CORNER_PX = 8;

    function resize() {
      W = Math.max(1, root.clientWidth);
      H = Math.max(1, root.clientHeight);
      const asp = W / H;
      phone = asp < 0.95;
      dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      S.a = phone ? 0.1 : 0.16;
      S.b = phone ? 3.2 : 5.44;
      S.c = phone ? 1.1 : 2.0;
      S.s = phone ? 1.1 : 0.8;
      visW = Math.max(phone ? (S.a + S.b) * 1.5 : 12.8, 6.754 * asp);
      visH = visW / asp;
      camY = phone ? -0.55 : -0.45;
      dirty = true;
    }
    new ResizeObserver(resize).observe(root);
    resize();

    const gapOf = () => {
      const gpx = 26 * Math.min(1, Math.max(0.4, W / 1200));
      return Math.min(0.45, gpx / ((S.a + S.b) * (W / visW)));
    };
    const hfOf = () => {
      const cap = (0.58 * visH) / (S.a + S.b);
      return Math.min((1 - gapOf()) / 1.42, cap);
    };
    const lensX = (d, flat = 0.5) => {
      const ad = Math.abs(d), e = Math.max(0, ad - flat);
      return Math.sign(d) * ((S.a + S.b) * Math.min(ad, flat) + S.a * e + (S.c / S.s) * (1 - Math.exp(-S.s * e)) + (S.b - S.c) * 0.07 * (1 - Math.exp(-e / 0.07)));
    };

    let shown = -1;
    function setName(k, dir) {
      if (k === shown) return;
      const first = shown < 0;
      shown = k;
      const item = items[k];
      if (metaEl) metaEl.textContent = `${item.summary}, ${item.year}`;
      if (countEl) countEl.textContent = `${pad(k + 1)} / ${pad(n)}`;
      if (viewEl) viewEl.href = item.link;

      if (!nameEl) return;
      const rows = Array.from(nameEl.children);
      rows.slice(0, -1).forEach((r) => r.remove());
      rows.slice(-1).forEach((row) => {
        const cs = Array.from(row.children);
        cs.forEach((s, j) => s.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-110 * dir}%)` }], {
          duration: reduce ? 0 : 240, delay: j * 8, easing: 'cubic-bezier(.6,0,.8,.2)', fill: 'forwards',
        }));
        window.setTimeout(() => row.remove(), reduce ? 0 : 250 + cs.length * 8 + 30);
      });
      const wrap = document.createElement('div');
      wrap.setAttribute('data-row', '');
      nameEl.appendChild(wrap);
      Array.from(item.title).forEach((ch, j) => {
        const s = document.createElement('span');
        s.textContent = ch;
        wrap.appendChild(s);
        if (!first) {
          s.animate([{ transform: `translateY(${110 * dir}%)` }, { transform: 'translateY(0)' }], {
            duration: reduce ? 0 : 680, delay: 180 + j * 22, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards',
          });
        }
      });
    }

    let pos = 0, vel = 0, target = 0, velSm = 0, lock = 0;
    let drag = null, lay = [], flat = 0.5, lastK = -1;
    let pauseControl = false;
    let manualUntil = 0; // timestamp until which manual snap/drag settles before continuous drift resumes

    [rail, viewEl].forEach((el) => {
      if (!el) return;
      el.addEventListener('mouseenter', () => { pauseControl = true; });
      el.addEventListener('mouseleave', () => { pauseControl = false; });
    });

    function go(i) {
      const k = Math.round(target);
      target = k + (mod(i - k + n / 2, n) - n / 2);
      manualUntil = performance.now() + 2600;
      dirty = true;
    }

    const slotAt = (clientX) => {
      const r = cv.getBoundingClientRect();
      const u = ((clientX - r.left) / r.width - 0.5) * visW;
      for (const it of lay) {
        if (u >= lensX(it.d - it.L / 2, flat) && u < lensX(it.d + it.L / 2, flat)) return it.s;
      }
      return null;
    };

    // Horizontal swipe wheel moves 1 project; vertical wheel passes through to page scroll
    root.addEventListener('wheel', (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lock || Math.abs(e.deltaX) < 3) return;
      target = Math.round(target) + Math.sign(e.deltaX);
      lock = now + 420;
      manualUntil = now + 2600;
      dirty = true;
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return;
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      target = Math.round(target) + step;
      manualUntil = performance.now() + 2600;
      dirty = true;
    });

    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, p: pos, lx: e.clientX, lt: performance.now(), sp: 0, moved: 0 };
      cv.setAttribute('data-grab', '');
      try { cv.setPointerCapture(e.pointerId); } catch {}
    });

    cv.addEventListener('pointermove', (e) => {
      if (!drag) {
        if (e.pointerType === 'mouse') {
          cv.toggleAttribute('data-open', slotAt(e.clientX) === Math.round(pos) && Math.abs(pos - Math.round(pos)) < 0.2);
        }
        return;
      }
      const dx = e.clientX - drag.x;
      const now = performance.now();
      const per = W * (phone ? 0.5 : 0.28);
      target = drag.p - dx / per;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      drag.sp = (dx - (drag.lx - drag.x)) / Math.max(1, now - drag.lt);
      drag.lx = e.clientX;
      drag.lt = now;
      dirty = true;
    });

    const midBoxRect = () => {
      const r = cv.getBoundingClientRect();
      const unit = r.width / visW;
      const w = (S.a + S.b) * (1 - gapOf()) * unit;
      const h = hfOf() * (S.a + S.b) * unit;
      return {
        left: r.left + r.width / 2 - w / 2,
        top: r.top + r.height / 2 + camY * unit - h / 2,
        width: w,
        height: h,
      };
    };

    if (viewEl) {
      viewEl.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        const idx = mod(Math.round(pos), n);
        flyToCaseStudy(items[idx].src, items[idx].link, midBoxRect());
      });
    }

    const endDrag = (e) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      cv.removeAttribute('data-grab');
      manualUntil = performance.now() + 2600;
      if (d.moved < 6) {
        const s = slotAt(e.clientX);
        target = Math.round(target);
        if (s !== null) {
          if (s === Math.round(pos)) {
            const idx = mod(s, n);
            flyToCaseStudy(items[idx].src, items[idx].link, midBoxRect());
          } else {
            target = s;
          }
        }
      } else {
        target = Math.round(target - d.sp * 1.1);
      }
      dirty = true;
    };
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', () => {
      if (!drag) return;
      target = Math.round(target);
      drag = null;
      cv.removeAttribute('data-grab');
    });

    let raf = 0, last = performance.now(), visible = false;
    const K = 6;

    function frame(now) {
      raf = visible ? requestAnimationFrame(frame) : 0;
      if (!visible) return;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;

      // Continuous slow rotation (~0.11 projects/sec, 50% slower) using the same smooth lens/bend physics
      if (!drag && !pauseControl && now > manualUntil) {
        target += 0.11 * dt;
        dirty = true;
      }

      const k = drag ? 200 : 42, c = drag ? 27 : 10.4;
      if (reduce) {
        pos = target;
        vel = 0;
      } else {
        vel += (k * (target - pos) - c * vel) * dt;
        pos += vel * dt;
      }
      velSm += (vel - velSm) * (1 - Math.exp(-9 * dt));
      const moving = Math.abs(vel) > 0.0004 || Math.abs(target - pos) > 0.0004 || Math.abs(velSm) > 0.0004;
      const kk = mod(Math.round(pos), n);
      if (kk !== lastK) {
        setName(kk, Math.sign(target - pos) || 1);
        lastK = kk;
        dirty = true;
      }
      if (!moving && !drag && !dirty) return;
      dirty = false;

      if (rail) {
        const ticks = rail.querySelectorAll('i');
        const at = mod(pos, n);
        ticks.forEach((t, i) => {
          const far = Math.min(Math.abs(i - at), n - Math.abs(i - at));
          const g = Math.exp(-(far * far) / 0.9);
          t.style.transform = `scaleY(${(1 + 1.4 * g).toFixed(3)})`;
          t.style.opacity = (0.28 + 0.72 * g).toFixed(3);
        });
      }

      const uv = Math.max(-1, Math.min(1, velSm * 0.16));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.uView, visW, visH);
      gl.uniform1f(U.uRad, (CORNER_PX * visW) / Math.max(1, W));
      gl.uniform1f(U.uCamY, camY);
      gl.uniform1f(U.uA, S.a);
      gl.uniform1f(U.uB, S.b);
      gl.uniform1f(U.uC, S.c);
      gl.uniform1f(U.uS, S.s);
      gl.uniform1f(U.uTime, now / 1000);
      gl.uniform1f(U.uEdge, 1.0);

      const base = Math.round(pos);
      const i0 = Math.floor(pos), fr = pos - i0;
      const P = fr;
      flat = 0.5;
      lay = [];
      let cc = 0;
      for (let s = i0; s <= base + K; s++) {
        if (s > i0) cc += 1;
        lay.push({ s, d: cc - P, L: 1 });
      }
      cc = 0;
      for (let s = i0 - 1; s >= base - K; s--) {
        cc -= 1;
        lay.push({ s, d: cc - P, L: 1 });
      }
      gl.uniform1f(U.uFlat, flat);

      const gap = gapOf();
      const hf = hfOf();
      let fading = false;
      for (const it of lay) {
        const i = mod(it.s, n);
        const p = pics[i];
        if (!p.tex) continue;
        gl.uniform1f(U.uLen, it.L - gap);
        gl.bindTexture(gl.TEXTURE_2D, p.tex);
        const rd = reduce ? 1 : Math.min(1, (now - p.at) / 280);
        if (rd < 1) fading = true;
        gl.uniform1f(U.uReady, rd * rd * (3 - 2 * rd));
        gl.uniform1f(U.uImg, p.asp);
        gl.uniform1f(U.uD, it.d);
        gl.uniform1f(U.uVel, uv);
        gl.uniform1f(U.uHf, hf);
        gl.uniform1f(U.uPa, (it.L - gap) / hf);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
      if (fading) dirty = true;
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        dirty = true;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
  })();
})();
