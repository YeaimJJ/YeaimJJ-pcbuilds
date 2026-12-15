// JJSPCBuilds shared scripts for every page: analytics, build links, budget slider, forms, nav.
// Buying is done through Stripe Payment Links (plain links on forsale.html), so there is no cart script.

// ---- Visitor analytics (Cloudflare Web Analytics, free, no cookies) ----
// Paste the token from Cloudflare (Web Analytics > your site > JS snippet, the "token" value).
// Left empty, nothing loads and nothing is tracked.
const CF_ANALYTICS_TOKEN = '';
if (CF_ANALYTICS_TOKEN) {
    const beacon = document.createElement('script');
    beacon.defer = true;
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_ANALYTICS_TOKEN }));
    document.head.appendChild(beacon);
}

const params = new URLSearchParams(window.location.search);

// ---- Budget slider on the custom PC form (custom.html) ----
const budget = document.getElementById('budget');
const budgetValue = document.getElementById('budgetValue');
function showBudget() {
    if (!budget || !budgetValue) return;
    const value = Number(budget.value);
    const atMax = value >= Number(budget.max);
    budgetValue.textContent = '$' + value.toLocaleString('en-US') + (atMax ? '+' : '');
}
if (budget) budget.addEventListener('input', showBudget);

// ---- Shop buttons link to custom.html?build=KEY and fill in the form ----
// Keep these names and prices the same as the cards in shop.html.
const builds = {
    'starter': { name: 'Starter Build ($600 to $700)', budget: 650 },
    'sweet-spot': { name: 'Sweet Spot Build ($700 to $950)', budget: 850 },
    '1440p': { name: '1440p Build ($950 to $1,300)', budget: 1100 }
};
const picked = builds[params.get('build')];
if (picked && budget) {
    budget.value = picked.budget;
    const tierField = document.getElementById('tierField');
    if (tierField) tierField.value = picked.name;
    const pickedNote = document.getElementById('pickedBuild');
    if (pickedNote) {
        pickedNote.textContent = 'You picked the ' + picked.name + '. Add anything else you want and send it.';
        pickedNote.hidden = false;
    }
}
showBudget();

// ---- Contact page: contact.html?topic=repair picks the topic for you ----
const topic = document.getElementById('topic');
if (topic && params.get('topic') && [...topic.options].some(o => o.value === params.get('topic'))) {
    topic.value = params.get('topic');
}

// ---- Formspree (@formspree/ajax loaded from CDN on each page) ----
window.formspree = window.formspree || function () { (formspree.q = formspree.q || []).push(arguments); };
['#customForm', '#tradeinForm', '#newsletterForm', '#contactForm'].forEach(selector => {
    if (document.querySelector(selector)) {
        formspree('initForm', { formElement: selector, formId: 'maqldgaw' });
    }
});

// ---- After a form is sent, bring the success message into view ----
document.querySelectorAll('[data-fs-success]').forEach(box => {
    new MutationObserver(() => {
        if (box.hasAttribute('data-fs-active')) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).observe(box, { attributes: true, attributeFilter: ['data-fs-active'] });
});

// ---- Mobile menu ----
const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');
if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('active');
        menuBtn.setAttribute('aria-expanded', String(open));
    });
    navLinks.addEventListener('click', e => {
        if (e.target.closest('a')) {
            navLinks.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
        }
    });
}

// Listing view: tapping a drop's photo or name opens a bigger view of that PC.
// It copies the card's own details, so adding or removing a listing needs no extra code.
// shop.html#pc-ID opens straight to that PC, which makes a good link for Instagram or Marketplace.
(function () {
    const dlg = document.getElementById('pcView');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    const photo = dlg.querySelector('.pc-view-photo img');
    const body = dlg.querySelector('.pc-view-body');
    let openedByClick = false;

    function cardFor(hash) {
        if (!/^#pc-[\w-]+$/.test(hash || '')) return null;
        const card = document.getElementById(hash.slice(1));
        return card && card.matches('.listing:not(.sold)') ? card : null;
    }

    function fill(card) {
        const img = card.querySelector('.listing-photo img');
        photo.src = img.dataset.full || img.src;
        photo.alt = img.alt;
        const title = card.querySelector('h3').textContent.trim();
        const pick = sel => { const el = card.querySelector(sel); return el ? el.cloneNode(true) : null; };
        const h2 = document.createElement('h2'); h2.id = 'pcViewTitle'; h2.textContent = title;
        const text = document.createElement('a');
        text.className = 'text-link';
        text.href = 'sms:+19569461849?&body=' + encodeURIComponent('Hi JJ, is the ' + title + ' still available?');
        text.textContent = 'Questions? Text me about this PC';
        body.replaceChildren(...[pick('.listing-status'), h2, pick('.price'), pick('.condition'), pick('.specs'), pick('.btn'), pick('.ship-note'), text].filter(Boolean));
    }

    function open(card, fromClick) {
        fill(card);
        openedByClick = fromClick;
        if (!dlg.open) { dlg.showModal(); document.body.classList.add('pc-view-open'); }
        dlg.scrollTop = 0;
    }

    function close() {
        if (dlg.open) dlg.close();
    }

    dlg.addEventListener('close', () => {
        document.body.classList.remove('pc-view-open');
        if (cardFor(location.hash)) {
            if (openedByClick) history.back();
            else history.replaceState(null, '', location.pathname + location.search);
        }
        openedByClick = false;
    });
    dlg.addEventListener('click', e => {
        if (e.target === dlg || e.target.closest('[data-close]')) close();
    });

    document.addEventListener('click', e => {
        const link = e.target.closest('[data-view]');
        if (!link) return;
        const hash = link.getAttribute('href');
        const card = cardFor(hash);
        if (!card) return;
        e.preventDefault();
        history.pushState(null, '', hash);
        open(card, true);
    });

    // Back button closes the view; a shared link opens it
    window.addEventListener('popstate', () => {
        const card = cardFor(location.hash);
        if (card) open(card, false); else if (dlg.open) { openedByClick = false; dlg.close(); }
    });
    const start = cardFor(location.hash);
    if (start) open(start, false);
})();

// Homepage "Ready now" row: copies the drops from shop.html so listings only live in one place.
(function () {
    const grid = document.getElementById('homeDropGrid');
    if (!grid || !window.fetch || !window.DOMParser) return;
    fetch('shop.html', { cache: 'no-cache' })
        .then(r => (r.ok ? r.text() : ''))
        .then(html => {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const cards = [...doc.querySelectorAll('#in-stock .listing:not(.sold)')];
            if (!cards.length) return;
            cards.forEach(card => {
                const img = card.querySelector('.listing-photo img');
                const title = card.querySelector('h3').textContent.trim();
                const price = card.querySelector('.price');
                const link = 'shop.html#' + card.id;
                const el = document.createElement('article');
                el.className = 'product-card';
                el.innerHTML = '<a class="product-img" href="" tabindex="-1" aria-hidden="true"><img alt="" loading="lazy"><span class="img-chip">Ready now</span></a>' +
                    '<div class="product-info"><h3></h3><div class="product-price"></div><p class="product-line">Porch pickup in San Antonio</p>' +
                    '<a class="btn btn-primary btn-block" href="">View this PC</a></div>';
                el.querySelectorAll('a').forEach(a => { a.href = link; });
                el.querySelector('img').src = img.getAttribute('src');
                el.querySelector('h3').textContent = title;
                el.querySelector('.product-price').textContent = price ? price.textContent.trim() : '';
                grid.appendChild(el);
            });
            document.getElementById('home-drops').hidden = false;
        })
        .catch(() => {});
})();
