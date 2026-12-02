/* ═══════════════════════════════════════════════════════════════
   SAVED COMPONENT: WebGL2 BendCarousel
   Archived before replacing with the WebGL Strip Lens Carousel.
   ═══════════════════════════════════════════════════════════════ */

export function initBendCarousel() {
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

  // Horizontal 4:3 geometry: cardWidth=340, cardHeight=240, gap=14, bend=0.72
  // Full WebGL2 TRIANGLE_STRIP renderer with edge smear, hover dim, and cursor pill.
  return { root, canvas, top, pill, captionBox, titleEl, tagEl, indexEl, items };
}
