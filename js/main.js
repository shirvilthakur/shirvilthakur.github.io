(function () {
  // 1. Mobile / Overlay Menu
  const menuTriggers = document.querySelectorAll('[data-menu-open]');
  const menuOverlay = document.getElementById('mobileMenu');
  const menuClose = document.getElementById('mobileMenuClose');

  if (menuOverlay) {
    const openMenu = () => {
      menuOverlay.classList.add('is-open');
      menuOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };
    const closeMenu = () => {
      menuOverlay.classList.remove('is-open');
      menuOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    menuTriggers.forEach((btn) => btn.addEventListener('click', openMenu));
    if (menuClose) menuClose.addEventListener('click', closeMenu);
    menuOverlay.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) closeMenu();
    });
  }

  // 2. Contact Modal (from Floating Dock)
  const contactModal = document.getElementById('contactModal');
  const contactOpenBtns = document.querySelectorAll('[data-contact-open]');
  const contactCloseBtn = document.getElementById('contactModalClose');

  if (contactModal) {
    const openModal = () => {
      contactModal.classList.add('is-open');
      contactModal.setAttribute('aria-hidden', 'false');
    };
    const closeModal = () => {
      contactModal.classList.remove('is-open');
      contactModal.setAttribute('aria-hidden', 'true');
    };

    contactOpenBtns.forEach((btn) => btn.addEventListener('click', openModal));
    if (contactCloseBtn) contactCloseBtn.addEventListener('click', closeModal);
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && contactModal.classList.contains('is-open')) closeModal();
    });
  }

  // 3. Copy Email Helper
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('thakurshirvil@gmail.com');
        const label = copyBtn.querySelector('[data-copy-label]');
        if (label) {
          const prev = label.textContent;
          label.textContent = 'Copied!';
          setTimeout(() => { label.textContent = prev; }, 1800);
        }
      } catch (_) {}
    });
  }

  // 4. Footer Word Cycle ("design" / "build" / "create")
  const cycleEl = document.getElementById('footerWordCycle');
  if (cycleEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const words = ['design', 'build', 'create'];
    let idx = 0;
    setInterval(() => {
      cycleEl.style.opacity = '0';
      cycleEl.style.transform = 'translateY(6px)';
      setTimeout(() => {
        idx = (idx + 1) % words.length;
        cycleEl.textContent = words[idx];
        cycleEl.style.opacity = '1';
        cycleEl.style.transform = 'translateY(0)';
      }, 220);
    }, 2400);
  }
})();
