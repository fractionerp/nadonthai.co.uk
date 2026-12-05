for (const link of document.querySelectorAll('[data-picker]')) {
  const picker = document.getElementById(link.dataset.picker);
  if (typeof picker?.showModal !== 'function') continue;

  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    picker.toggleAttribute('data-delivery-only', link.hasAttribute('data-delivery-only'));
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

if (typeof GLightbox === 'function') GLightbox({ selector: '.gallery-lightbox' });
