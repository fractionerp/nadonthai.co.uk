// Usage: node tests/newsite.cjs [Jekyll build directory]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || '_site');
const read = filename => fs.readFileSync(path.join(root, filename), 'utf8');
const home = read('index.html');
const assetVersion = home.match(/\/assets\/newsite\/style\.css\?v=(\d{14})"/)?.[1];
assert.ok(assetVersion, 'Site stylesheet is versioned to avoid stale styles');
assert.match(home, /<link rel="preload" as="image" type="image\/webp"/);
assert.match(home, /<meta property="og:image" content="[^"]+\/assets\/newsite\/home-hero\.webp"/);
assert.match(home, /<dialog id="book-picker"/);
assert.match(home, /<dialog id="menus-picker"/);
assert.match(home, /<dialog id="takeaway-lunchboxes-picker"/);
assert.match(home, /12:00–14:30\. Collection from £8\.50\./);
for (const image of ['home-hero.webp', 'home-hero-mobile.webp', 'newcastle-pad-thai.webp', 'newcastle-pad-thai-mobile.webp', 'newcastle-pad-thai.jpg']) {
  assert.ok(fs.statSync(path.join(root, 'assets/newsite', image)).size < 200_000);
}
assert.doesNotMatch(home, /Preview heading font/);
assert.doesNotMatch(home, /class="google-review-link"/, 'Reviews live on the branch pages');
const festiveBanner = home.match(/<section class="festive-banner"[^>]*>([\s\S]*?)<\/section>/)?.[1];
const christmasPdf = /\/assets\/menus\/christmas-menu\.pdf[^"]*"/;
if (festiveBanner) {
  assert.equal((festiveBanner.match(/<a /g) || []).length, 1, 'There is one shared Christmas menu link');
  assert.match(festiveBanner, christmasPdf);
  assert.match(festiveBanner, /target="_blank" rel="noopener"/);
}
const signatures = home.match(/<section class="wrap section signatures"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert.ok(signatures);
assert.equal((signatures.match(/class="signature-card"/g) || []).length, 3);
assert.doesNotMatch(signatures, /<(a|button)\b/);
assert.match(home, /Pad Thai<\/h3><span>From £15\.00/);
assert.match(home, /Red curry<\/h3><span>From £14\.50/);
assert.match(home, /Weeping tiger<\/h3><span>£21\.00/);
for (const photo of ['pad-thai.webp', 'red-curry.webp', 'weeping-tiger.webp']) {
  assert.ok(home.includes(`/assets/newsite/${photo}?v=${assetVersion}"`));
  assert.ok(fs.statSync(path.join(root, 'assets/newsite', photo)).size < 100_000);
}
const menus = {};
const reviews = { newcastle: '4.6 from 560', durham: '4.5 from 621', morpeth: '4.7 from 357' };
const cards = [...home.matchAll(/<article class="restaurant-card">([\s\S]*?)<\/article>/g)];
const collectionOrder = /href="https:\/\/nadon-thai\.square\.site\/"/;
const orderPicker = home.match(/<dialog id="order-picker"[\s\S]*?<\/dialog>/)?.[0];
assert.match(orderPicker, /href="https:\/\/nadon-thai\.square\.site\/">\s*<strong>Morpeth<\/strong><span>Order online for collection/);

for (const [index, location] of ['newcastle', 'durham', 'morpeth'].entries()) {
  assert.match(home, new RegExp('/nadon-thai-' + location + '/#menus'));
  assert.match(home, new RegExp('/nadon-thai-' + location + '/#book'));
  assert.match(home, new RegExp('/nadon-thai-' + location + '/#takeaway-lunchboxes'));
  const page = read('nadon-thai-' + location + '/index.html');
  assert.ok(page.includes(`/assets/newsite/menu-browser.js?v=${assetVersion}"`), 'Menu script uses the same asset version');
  assert.doesNotMatch(page, /<meta name="robots" content="noindex/);
  assert.match(page, new RegExp('<h1>Thai restaurant in ' + location, 'i'));
  assert.match(page, /<link rel="canonical"/);
  assert.match(page, /<meta property="og:image"/);
  assert.match(page, /<meta name="twitter:image"/);
  assert.match(page, /aria-label="Read Google reviews for Nadon Thai /);
  assert.ok(page.includes(reviews[location] + ' Google reviews'));
  assert.match(page, /href="https:\/\/search\.google\.com\/local\/reviews\?placeid=ChIJ/);
  assert.doesNotMatch(page, /data-picker="order-picker"/);
  assert.match(page, /id="book"/);
  for (const bookingPage of [page, read('book-a-table-' + location + '/index.html')]) {
    assert.ok(bookingPage.includes(`For larger groups, email <a href="mailto:${location}@nadonthai.co.uk">`));
  }
  assert.doesNotMatch(page, /\/book-a-table-(morpeth|newcastle|durham)\//);
  if (location === 'morpeth') {
    assert.match(page, /href="https:\/\/nadon-thai\.square\.site\/">Order<\/a>/);
    assert.match(page, /href="https:\/\/nadon-thai\.square\.site\/">Order online for collection/);
    assert.match(page, /<form action="https:\/\/formspree.io\//);
    assert.match(cards[index][1], collectionOrder);
    assert.match(cards[index][1], /href="tel:01670641431"/);
    assert.doesNotMatch(page, /class="visit-delivery"/);
  } else {
    assert.doesNotMatch(page, collectionOrder);
    assert.match(page, /href="https:\/\/www\.just-eat\.co\.uk\/rest[^"]+">Order<\/a>/);
    assert.match(page, /<iframe class="booking-frame" src="https:\/\/[^"]+\.resos\.com\/widget\/booking\?lang=en&amp;consent_analytics=false&amp;consent_ads=false"/);
    assert.match(page, /href="https:\/\/www.just-eat.co.uk\/[^"]+">Order on Just Eat/);
    assert.match(page, /href="https:\/\/deliveroo\.co\.uk\/menu\/[^"]+">Deliveroo/);
    assert.match(page, /href="https:\/\/www\.ubereats\.com\/gb\/store\/[^"]+">Uber Eats/);
    assert.match(cards[index][1], /class="button secondary card-order" href="https:\/\/www\.just-eat\.co\.uk\//);
  }
  assert.ok(cards[index][1].includes('/nadon-thai-' + location + '/#menus'));
  if (location === 'newcastle') {
    assert.match(page, /og:image" content="[^"]+\/newcastle-pad-thai\.webp"/);
    assert.match(page, /type="image\/webp" srcset="[^"]+\/newcastle-pad-thai-mobile\.webp"/);
  }
  assert.match(page, new RegExp('/assets/menus/menu-' + location + '-takeaway.pdf'));
  assert.match(page, /\/assets\/menus\/menu-allergies\.pdf/);
  assert.doesNotMatch(page, /"price"=>|Liquid error|<dd>\s*<\/dd>/);
  menus[location] = Object.fromEntries(
    [...page.matchAll(/<details class="service-menu" id="menu-([\w-]+)"[^>]*>([\s\S]*?)<\/details>/g)]
      .map(([, service, markup]) => [service, markup])
  );
  assert.deepEqual(Object.keys(menus[location]), ['evening', 'lunch', 'takeaway', 'happy-hour', 'childrens', 'dessert', 'christmas']);
  assert.match(menus[location].christmas, christmasPdf);
  assert.match(menus[location].christmas, /target="_blank" rel="noopener"/);
  const lunchboxes = menus[location].takeaway.match(/<section class="dish-section" id="takeaway-lunchboxes"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(lunchboxes, 'Lunchboxes are listed under Takeaway');
  assert.match(lunchboxes, /Pad Thai with vegetables and tofu<\/h4><span>£8\.50/);
  assert.match(lunchboxes, /Chicken Pad Thai<\/h4><span>£9\.50/);
  if (location === 'morpeth') {
    assert.match(menus[location].takeaway, collectionOrder);
    assert.match(menus[location].takeaway, /Choose your collection time/);
    assert.match(menus[location].takeaway, /href="tel:01670641431">Call to order/);
    assert.doesNotMatch(menus[location].takeaway, /just-eat/);
  } else {
    assert.match(lunchboxes, /href="https:\/\/www\.just-eat\.co\.uk\/[^"]+">Order delivery on Just Eat/);
    assert.match(lunchboxes, /href="tel:\d+">Call to collect/);
  }
}

for (const service of Object.keys(menus.newcastle)) {
  const removeLocalLinks = markup => markup
    .replace(/<a class="print-menu"[^>]*>[^<]*<\/a>/, '')
    .replace(/<div class="actions lunchbox-order">[\s\S]*?<\/div>/, '');
  assert.equal(removeLocalLinks(menus.newcastle[service]), removeLocalLinks(menus.durham[service]), service);
  assert.match(menus.newcastle[service], /class="print-menu"/);
  assert.match(menus.morpeth[service], /class="print-menu"/);
}

assert.match(menus.newcastle.evening, /Lamb shank massaman<\/h4><span>£21\.00/);
assert.doesNotMatch(menus.morpeth.evening, /Lamb shank massaman/);
assert.match(menus.morpeth.evening, /Three-flavoured prawns<\/h4><span>£17\.00/);
assert.doesNotMatch(menus.newcastle.evening, /Three-flavoured prawns/);
assert.match(menus.morpeth.evening, /Vegetables and tofu<\/dt><dd>£14\.25/);
assert.match(menus.newcastle.lunch, /Tapas sets/);
assert.match(menus.morpeth.lunch, /One course<\/dt><dd>£12\.00/);
assert.match(menus.morpeth.takeaway, /Spare ribs in red wine sauce<\/h4><span>£7\.50/);
assert.doesNotMatch(menus.newcastle.takeaway, /Spare ribs in red wine sauce/);
assert.doesNotMatch(read('sitemap.xml'), /\/newsite\//);
assert.ok(!fs.existsSync(path.join(root, '_brand')));

const sitemap = read('sitemap.xml');
const canonicalRoot = home.match(/<link rel="canonical" href="([^"]+)"/)[1];
const titles = new Set();
const descriptions = new Set();
for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const relative = url.slice(canonicalRoot.length);
  const html = read(relative + 'index.html');
  assert.match(html, /class="site-header"/, relative);
  assert.match(html, /class="site-footer"/, relative);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title?.includes('Nadon Thai') && !titles.has(title), relative);
  assert.ok(description && !descriptions.has(description), relative);
  titles.add(title);
  descriptions.add(description);
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), relative);
  assert.doesNotMatch(html, /noindex|Liquid error/, relative);
}
for (const [source, destination] of [
  ['newsite/index.html', ''], ['menu.html', 'menu/'], ['menus/index.html', 'menu/'],
  ...['newcastle', 'durham', 'morpeth'].flatMap(branch => [
    ['newsite/' + branch + '/index.html', 'nadon-thai-' + branch + '/'],
    ['newsite/' + branch + '.html', 'nadon-thai-' + branch + '/'],
    ['nadon-thai-' + branch + '.html', 'nadon-thai-' + branch + '/'],
    ['location-' + branch + '/index.html', 'nadon-thai-' + branch + '/'],
    [branch + '/index.html', 'nadon-thai-' + branch + '/'],
    ['book-a-table-' + branch + '.html', 'book-a-table-' + branch + '/']
  ])
]) {
  const html = read(source);
  assert.match(html, /http-equiv="refresh"/, source);
  assert.ok(html.includes('rel="canonical" href="' + canonicalRoot + destination + '"'), source);
  assert.match(html, /content="noindex, follow"/, source);
}
assert.match(read('llms.txt'), /Collection prices from £8\.50/i);
assert.match(read('llms.txt'), /12A Newgate Street, Morpeth, NE61 1BA/);
assert.match(read('llms.txt'), /Order takeaway online for collection\]\(https:\/\/nadon-thai\.square\.site\/\)/);
console.log('Menus, redesigned public pages, canonical URLs, aliases and llms.txt passed.');
