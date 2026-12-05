(() => {
  const browser = document.getElementById('menu-browser');
  // Leave the native menus in place if the browser receives an older stylesheet.
  if (getComputedStyle(browser).getPropertyValue('--menu-browser-ready').trim() !== '1') return;

  const controls = browser.querySelector('.menu-controls');
  const categoryNav = controls.querySelector('.menu-category-nav');
  const menuSelect = document.getElementById('menu-type-select');
  const categorySelect = document.getElementById('menu-category-select');
  const status = controls.querySelector('[role="status"]');
  const selections = new Map();
  let active;

  const menus = Array.from(controls.querySelectorAll('.menu-nav a'), link => {
    const panel = document.getElementById(link.hash.slice(1));
    const nav = panel.querySelector('.section-nav');
    const sections = Array.from(panel.querySelectorAll('.dish-section'));
    const menu = { panel, sections, nav, link };

    menuSelect.add(new Option(link.textContent, panel.id));
    selections.set(panel.id, { menu, section: sections[0] });
    for (const section of sections) {
      selections.set(section.id, { menu, section });
      for (const dish of section.querySelectorAll('.dish[id]')) selections.set(dish.id, { menu, section, dish });
    }
    return menu;
  });

  function setCurrent(link, current) {
    if (current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }

  function show(selection) {
    const { menu, section } = selection;
    if (active?.menu !== menu) {
      for (const option of menus) {
        option.panel.hidden = option !== menu;
        setCurrent(option.link, option === menu);
      }

      menu.panel.open = true;
      categoryNav.replaceChildren(...(menu.nav ? [menu.nav] : []));
      menuSelect.value = menu.panel.id;
      categorySelect.replaceChildren(...menu.sections.map(category => (
        new Option(category.querySelector('h3').textContent, category.id)
      )));
      categorySelect.disabled = menu.sections.length === 1;
    }

    for (const category of menu.sections) category.hidden = category !== section;
    for (const link of menu.nav?.querySelectorAll('a') ?? []) {
      setCurrent(link, link.hash === '#' + section.id);
    }

    categorySelect.value = section.id;
    if (active && active.section !== section) {
      status.textContent = menu.link.textContent + ' menu, ' + categorySelect.selectedOptions[0].textContent;
    }
    active = selection;
  }

  function navigate(id, fromOutside = false) {
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const selection = selections.get(id);
    show(selection);
    if (selection.dish) selection.dish.scrollIntoView();
    else if (fromOutside || browser.getBoundingClientRect().top < 0) browser.scrollIntoView();
    if (fromOutside) active.section.querySelector('h3').focus({ preventScroll: true });
  }

  const defaultSelection = selections.get(menus[0].panel.id);
  const initialSelection = selections.get(location.hash.slice(1));
  show(initialSelection ?? defaultSelection);
  browser.classList.add('is-enhanced');
  controls.querySelector('.menu-selects').hidden = false;

  // Keep the content of a direct link visible below the sticky controls.
  function updateScrollMargin() {
    browser.style.setProperty('--menu-controls-height', controls.offsetHeight + 'px');
  }
  updateScrollMargin();
  new ResizeObserver(updateScrollMargin).observe(controls);

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    const id = link?.hash.slice(1);
    if (!selections.has(id)) return;

    event.preventDefault();
    navigate(id, !browser.contains(link));
  });

  for (const select of [menuSelect, categorySelect]) {
    select.addEventListener('change', () => navigate(select.value));
  }

  window.addEventListener('hashchange', () => {
    const selection = selections.get(location.hash.slice(1));
    if (selection) {
      show(selection);
      (selection.dish ?? browser).scrollIntoView();
    } else if (!location.hash || location.hash === '#menus') {
      show(defaultSelection);
    }
  });
})();
