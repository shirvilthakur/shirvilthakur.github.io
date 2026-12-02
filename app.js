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

  // ─── 4. CASE STUDY DATA & PAGE NAVIGATION ───
  const cases = {
    jzero: {
      title: 'JZero',
      subtitle: 'An engineering intelligence workspace turning live plant telemetry and 500-page manuals into fast diagnostics.',
      client: 'TechCurve · Industrial Ops',
      role: 'Lead Product Designer',
      type: 'Industrial SaaS',
      year: '2025',
      duration: 'Ongoing · Live',
      img: 'assets/project-jzero.jpg',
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
      img: 'assets/project-magicwand.jpg',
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
      img: 'assets/project-superstarr.jpg',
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
      img: 'assets/project-vms.jpg',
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
      img: 'assets/project-als.jpg',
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
      img: 'assets/project-heartyhelper.jpg',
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

  // Navigate from index.html cards to case-study.html?project=<id>
  document.querySelectorAll('.work-card[data-case]').forEach((card) => {
    card.addEventListener('click', () => {
      window.location.href = `case-study.html?project=${encodeURIComponent(card.dataset.case)}`;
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
          <path d="${d}" fill="none" stroke="#0a0a0a" stroke-width="1.25" marker-end="url(#proto-arrow)" />
          <circle cx="${x1}" cy="${y1}" r="4.5" fill="#ffffff" stroke="#0a0a0a" stroke-width="1.5" />
          <text x="${labelX}" y="${labelY}" fill="#605f5f" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500">On click</text>
        </g>
      `;
    }

    svg.innerHTML = markup;
  }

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
        const path = g.querySelector('path');
        if (path) path.setAttribute('marker-end', 'url(#proto-arrow)');
      });
    });
  });

  drawProcessWires();
  window.addEventListener('resize', drawProcessWires);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawProcessWires);
  }

  // ─── 10. WEBGL2 BEND CAROUSEL GALLERY ───
  (function initBendCarousel() {
    const root = document.getElementById('bend-carousel');
    const canvas = document.getElementById('bend-canvas');
    const top = document.getElementById('bend-canvas-top');
    const pill = document.getElementById('bend-pill');
    const captionBox = document.getElementById('bend-caption');
    const titleEl = document.getElementById('bend-title');
    const tagEl = document.getElementById('bend-tag');
    const indexEl = document.getElementById('bend-index');
    if (!root || !canvas) return;

    const items = [
      { src: 'assets/screen-jzero.jpg', fallback: 'assets/project-jzero.jpg', title: 'JZero', tag: 'Industrial SaaS, 2025', link: 'case-study.html?project=jzero' },
      { src: 'assets/screen-magicwand.jpg', fallback: 'assets/project-magicwand.jpg', title: 'ConQT MagicWand', tag: 'No-Code Builder, 2024', link: 'case-study.html?project=magicwand' },
      { src: 'assets/screen-superstarr.jpg', fallback: 'assets/project-superstarr.jpg', title: 'Superstarr', tag: 'Mobile App, 2023', link: 'case-study.html?project=superstarr' },
      { src: 'assets/screen-vms.jpg', fallback: 'assets/project-vms.jpg', title: 'ConQT VMS', tag: 'Enterprise B2B, 2024', link: 'case-study.html?project=vms' },
      { src: 'assets/screen-als.jpg', fallback: 'assets/project-als.jpg', title: 'ALS Report Engine', tag: 'Automation, 2024', link: 'case-study.html?project=als' },
      { src: 'assets/screen-heartyhelper.jpg', fallback: 'assets/project-heartyhelper.jpg', title: 'HeartyHelper', tag: 'Marketplace, 2023', link: 'case-study.html?project=heartyhelper' },
    ];

    const VERT = `#version 300 es
in vec2 aPos;
in vec2 aUV;
in float aA;
uniform vec2 uRes;
out vec2 vUV;
out float vA;
void main() {
    vUV = aUV;
    vA = aA;
    gl_Position = vec4(aPos.x / uRes.x * 2.0 - 1.0, 1.0 - aPos.y / uRes.y * 2.0, 0.0, 1.0);
}`;
    const FRAG = `#version 300 es
precision mediump float;
uniform sampler2D uTex;
uniform float uGray;
uniform float uBright;
uniform float uAlpha;
in vec2 vUV;
in float vA;
out vec4 outColor;
void main() {
    vec4 c = texture(uTex, vUV);
    float g = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
    vec3 rgb = mix(c.rgb, vec3(g), uGray) * uBright;
    float a = vA * uAlpha;
    outColor = vec4(rgb * a, a);
}`;

    function createGLRenderer(cv) {
      let gl = null;
      try {
        gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true, alpha: true });
      } catch {
        gl = null;
      }
      if (!gl) return null;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const stride = 5 * 4;
      const attr = (name, size, offset) => {
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
      };
      attr('aPos', 2, 0);
      attr('aUV', 2, 8);
      attr('aA', 1, 16);
      const uRes = gl.getUniformLocation(prog, 'uRes');
      const uGray = gl.getUniformLocation(prog, 'uGray');
      const uBright = gl.getUniformLocation(prog, 'uBright');
      const uAlpha = gl.getUniformLocation(prog, 'uAlpha');
      gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const textures = new Map();

      return {
        setSource(i, src) {
          let tex = textures.get(i) || gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          try {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
          } catch {
            gl.deleteTexture(tex);
            textures.delete(i);
            return;
          }
          textures.set(i, tex);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        },
        hasSource: (i) => textures.has(i),
        resize: (w, h) => gl.viewport(0, 0, w, h),
        begin(W, H) {
          gl.uniform2f(uRes, W, H);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        },
        card(i, verts, count, gray, bright, alpha) {
          const tex = textures.get(i);
          if (!tex || count < 4) return;
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.uniform1f(uGray, gray);
          gl.uniform1f(uBright, bright);
          gl.uniform1f(uAlpha, alpha);
          gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, count * 5), gl.DYNAMIC_DRAW);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);
        },
      };
    }

    const glr = createGLRenderer(canvas);
    const baseCtx = glr ? null : canvas.getContext('2d');
    if (!glr && !baseCtx) return;
    let ctx = baseCtx;
    const topCtx = top ? top.getContext('2d') : null;

    // BendCarousel parameters (horizontal 4:3 cards matching Grid)
    const BASE_W = 1260;
    const BASE_H = 720;
    const cardWidth = 340;
    const cardHeight = 240;
    const gap = 14;
    const bend = 0.72;
    const bendReach = 1;
    const edgeZone = 0.1;
    const edgeStretch = 2.5;
    const edgeFade = true;
    const introSpeed = 1600;
    const introLength = 0.9;
    const speed = 42;
    const dimAmount = 0.6;
    const scrollSpeed = 0.55;
    const scrollWeight = 0.55;
    const insetBottom = 46;

    const loaded = items.map((item) => {
      const el = new Image();
      el.decoding = 'async';
      el.onerror = () => {
        if (item.fallback && !el.dataset.fellback) {
          el.dataset.fellback = '1';
          el.src = item.fallback;
        }
      };
      el.src = item.src;
      return el;
    });

    let W = 0, H = 0, dpr = 1;
    const ar = cardWidth / cardHeight;
    const sources = loaded.map(() => null);
    let sourceH = 0;

    const maxCardH = () => {
      const s = Math.min(Math.max(H - insetBottom, 1) / BASE_H, W / 560);
      const hMax = (cardHeight + 0.94 * bend * Math.exp(0.0045 * bendReach * BASE_W)) * s;
      return Math.min(hMax, H);
    };

    const buildSource = (i) => {
      const im = loaded[i];
      if (!im.complete || !im.naturalWidth || !sourceH) return;
      const iw = im.naturalWidth;
      const ih = im.naturalHeight;
      let sw = iw, sh = ih;
      if (iw / ih > ar) sw = ih * ar;
      else sh = iw / ar;
      const th = Math.max(1, Math.round(Math.min(sh, sourceH)));
      const tw = Math.max(1, Math.round(th * ar));
      const c = sources[i] || document.createElement('canvas');
      c.width = tw;
      c.height = th;
      const cx = c.getContext('2d');
      if (!cx) return;
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, tw, th);
      sources[i] = c;
      glr?.setSource(i, c);
    };

    const rebuildSources = () => {
      const want = Math.ceil(maxCardH() * dpr);
      if (sourceH && Math.abs(want - sourceH) / sourceH < 0.15) return;
      sourceH = want;
      loaded.forEach((_, i) => buildSource(i));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = root.clientWidth;
      H = root.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      glr?.resize(canvas.width, canvas.height);
      if (top) {
        top.width = canvas.width;
        top.height = canvas.height;
      }
      rebuildSources();
    };
    resize();

    let pointer = null;
    let hoverK = null;
    let geom = null;
    let verts = new Float32Array(8192);

    const hitTest = (x, y) => {
      if (!geom || x < 0 || x >= W) return null;
      const { warp, hAt, offset, step, cw, cy } = geom;
      const rel = (warp(x) + warp(x + 1)) / 2 - offset;
      const i = Math.floor(rel / step);
      return (rel - i * step) / cw < 1 && Math.abs(y - cy) < hAt(x) / 2 ? i : null;
    };

    const draw = (offset, dim = 0, litK = null) => {
      if (!glr) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
      }
      if (!W || !H) return;
      const DH = Math.max(H - insetBottom, 1);
      const s = Math.min(DH / BASE_H, W / 560);
      const cw = cardWidth * s;
      const step = (cardWidth + gap) * s;
      const n = loaded.length;
      const cy = (DH * 359) / BASE_H;
      const k = 0.0045 * bendReach;
      const hAt = (x) => (cardHeight + 0.94 * bend * Math.exp(k * BASE_W * (x / W))) * s;

      const Z = edgeZone * W;
      const Zc = Z / Math.max(edgeStretch, 1);
      const p = Math.max(edgeStretch, 1);
      const warp = (x) => {
        if (Z <= 0) return x;
        if (x < Z) return Z - Zc * (1 - Math.pow(x / Z, p));
        if (x > W - Z) return W - Z + Zc * (1 - Math.pow((W - x) / Z, p));
        return x;
      };

      geom = { warp, hAt, offset, step, cw, cy };
      hoverK = null;
      if (pointer && pointer.x >= 0 && pointer.x < W) {
        const rel = (warp(pointer.x) + warp(pointer.x + 1)) / 2 - offset;
        const i = Math.floor(rel / step);
        const h = hAt(pointer.x);
        if ((rel - i * step) / cw < 1 && Math.abs(pointer.y - cy) < h / 2) hoverK = i;
      }

      const edgeAlpha = (x) =>
        edgeFade && Z > 0 ? Math.min(1, Math.pow(Math.max(Math.min(x, W - x), 0) / (Z * 0.45), 1.5)) : 1;

      if (glr) {
        glr.begin(W, H);
        const lo = warp(0);
        const hi = warp(W);
        const unwarp = (v) => {
          if (v <= lo) return 0;
          if (v >= hi) return W;
          let a = 0, b = W;
          for (let it = 0; it < 22; it++) {
            const m = (a + b) / 2;
            if (warp(m) < v) a = m;
            else b = m;
          }
          return (a + b) / 2;
        };
        const first = Math.floor((lo - offset) / step);
        const last = Math.floor((hi - offset) / step);
        for (let i = first; i <= last; i++) {
          const idx = ((i % n) + n) % n;
          if (!glr.hasSource(idx)) continue;
          const start = offset + i * step;
          const xs = unwarp(start);
          const xe = unwarp(start + cw);
          if (xe - xs < 0.01) continue;
          const need = (Math.ceil((xe - xs) / 3) + 3) * 10;
          if (verts.length < need) verts = new Float32Array(need * 2);
          let c = 0;
          const push = (x) => {
            const u = Math.min(Math.max((warp(x) - start) / cw, 0), 1);
            const h = hAt(x);
            const a = edgeAlpha(x);
            const o = c * 5;
            verts[o] = x;
            verts[o + 1] = cy - h / 2;
            verts[o + 2] = u;
            verts[o + 3] = 0;
            verts[o + 4] = a;
            verts[o + 5] = x;
            verts[o + 6] = cy + h / 2;
            verts[o + 7] = u;
            verts[o + 8] = 1;
            verts[o + 9] = a;
            c += 2;
          };
          push(xs);
          for (let x = Math.floor(xs / 3) * 3 + 3; x < xe; x += 3) push(x);
          push(xe);
          const lit = litK !== null && i === litK;
          const g = lit ? 0 : dim;
          const fall = lit ? 1 : 1 - dim * dimAmount;
          glr.card(idx, verts, c, g, 1, fall);
        }
        return;
      }

      // 2D Canvas Fallback
      const drawColumns = (only) => {
        for (let x = 0; x < W; x++) {
          const rel = (warp(x) + warp(x + 1)) / 2 - offset;
          const i = Math.floor(rel / step);
          const u = (rel - i * step) / cw;
          if (u >= 1 || (only !== null && i !== only)) continue;
          const idx = ((i % n) + n) % n;
          const src = sources[idx];
          if (!src) continue;
          const h = hAt(x + 0.5);
          ctx.globalAlpha = edgeAlpha(x);
          ctx.drawImage(src, Math.min(u * src.width, src.width - 0.5), 0, 1, src.height, x, cy - h / 2, 1.3, h);
        }
        ctx.globalAlpha = 1;
      };
      drawColumns(null);
      canvas.style.filter = dim > 0.001 ? `grayscale(${dim.toFixed(3)})` : '';
      canvas.style.opacity = String((1 - dim * dimAmount).toFixed(3));
      if (top && topCtx) {
        topCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        topCtx.clearRect(0, 0, W, H);
        if (dim > 0.001 && litK !== null) {
          const base = ctx;
          ctx = topCtx;
          drawColumns(litK);
          ctx = base;
        }
      }
    };

    const distance = (t) => speed * t + Math.max(introSpeed - speed, 0) * introLength * (1 - Math.exp(-t / introLength));
    let raf = 0, start = -1, visible = false, target = 0, current = 0, lastNow = -1;
    let dim = 0, litK = null, captionK = null;
    let pillX = 0, pillY = 0, pillS = 0;
    let dragging = false, lastX = 0, lastT = 0, vx = 0, travel = 0, downX = 0;

    const updateCaption = () => {
      if (!captionBox) return;
      captionBox.style.opacity = hoverK !== null ? '1' : '0';
      if (hoverK === null || hoverK === captionK) return;
      captionK = hoverK;
      const n = items.length;
      const idx = ((hoverK % n) + n) % n;
      if (titleEl) titleEl.textContent = items[idx].title;
      if (tagEl) tagEl.textContent = items[idx].tag;
      if (indexEl) indexEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    };

    const frame = (now) => {
      if (start < 0) start = now;
      const dt = lastNow < 0 ? 0 : Math.min((now - lastNow) / 1000, 0.1);
      lastNow = now;
      current += (target - current) * (1 - Math.exp(-dt / scrollWeight));
      const t = (now - start) / 1000;
      const s = Math.min(Math.max(H - insetBottom, 1) / BASE_H, W / 560);

      if (hoverK !== null) litK = hoverK;
      const want = hoverK !== null ? 1 : 0;
      dim += (want - dim) * (1 - Math.exp(-dt / 0.18));
      if (dim < 0.001) litK = null;

      draw(-distance(t) * s + current, dim, litK);

      const showPill = !!pill && hoverK !== null && !dragging;
      root.style.cursor = dragging ? 'grabbing' : showPill ? 'none' : hoverK !== null ? 'pointer' : 'grab';
      if (pill) {
        if (pointer) {
          pillX += (pointer.x - pillX) * (1 - Math.exp(-dt / 0.06));
          pillY += (pointer.y - pillY) * (1 - Math.exp(-dt / 0.06));
        }
        pillS += ((showPill ? 1 : 0) - pillS) * (1 - Math.exp(-dt / 0.12));
        pill.style.transform = `translate3d(${pillX + 14}px, ${pillY + 14}px, 0) scale(${pillS})`;
        pill.style.opacity = String(Math.min(1, pillS * 1.4));
      }
      updateCaption();
      raf = visible ? requestAnimationFrame(frame) : 0;
      if (!raf) lastNow = -1;
    };

    loaded.forEach((im, i) => {
      im.onload = () => buildSource(i);
      if (im.complete) buildSource(i);
    });

    new ResizeObserver(() => resize()).observe(root);

    root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && !dragging) return;
      const r = root.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      travel = Math.max(travel, Math.abs(e.clientX - downX));
      target += dx;
      const dtm = Math.max(now - lastT, 16);
      const v = Math.max(-2500, Math.min(2500, (dx / dtm) * 1000));
      vx = vx * 0.6 + v * 0.4;
      lastX = e.clientX;
      lastT = now;
    });

    root.addEventListener('pointerleave', () => {
      pointer = null;
    });

    root.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      travel = 0;
      downX = e.clientX;
      lastX = e.clientX;
      lastT = performance.now();
      vx = 0;
      root.setPointerCapture(e.pointerId);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      if (performance.now() - lastT < 80) target += vx * 0.35 * scrollSpeed;
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    root.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target -= e.deltaX * scrollSpeed;
    }, { passive: false });

    root.addEventListener('click', (e) => {
      if (travel > 6) return;
      const r = root.getBoundingClientRect();
      const k = hitTest(e.clientX - r.left, e.clientY - r.top);
      if (k !== null) {
        const idx = ((k % items.length) + items.length) % items.length;
        window.location.href = items[idx].link;
      }
    });

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(root);
  })();
})();
