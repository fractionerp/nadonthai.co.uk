for (const link of document.querySelectorAll('[data-picker]')) {
  const picker = document.getElementById(link.dataset.picker);
  if (typeof picker?.showModal !== 'function') continue;

  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    picker.showModal();
  });
}

const mobileNav = document.querySelector('.mobile-nav');
document.addEventListener('click', event => {
  if (mobileNav.open && (!mobileNav.contains(event.target) || event.target.closest('a'))) mobileNav.open = false;
});
mobileNav.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !mobileNav.open) return;
  mobileNav.open = false;
  mobileNav.querySelector('summary').focus();
});

const seasonalNotices = document.querySelectorAll('[data-visible-until]');
if (seasonalNotices.length) {
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  for (const notice of seasonalNotices) notice.hidden = today > notice.dataset.visibleUntil;
}

const bookingFrame = document.querySelector('.booking-frame');
if (bookingFrame) {
  const bookingOrigin = new URL(bookingFrame.src).origin;
  window.addEventListener('message', event => {
    if (event.origin !== bookingOrigin || event.source !== bookingFrame.contentWindow) return;
    const data = event.data;
    if (data?.type !== 'WIDGET_RESIZE' || !Number.isFinite(data.height) || data.height <= 0) return;

    // Resos reports the inner height. Include the frame's border in its box.
    bookingFrame.style.height = `${Math.ceil(data.height) + bookingFrame.offsetHeight - bookingFrame.clientHeight}px`;
  });
}

if (typeof GLightbox === 'function') GLightbox({ selector: '.gallery-lightbox' });
