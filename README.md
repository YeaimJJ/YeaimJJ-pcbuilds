# JJSPCBuilds

Static site for JJSPCBuilds (jjspcbuilds.com). It works on any static host. There is no server and no secret keys.

## Pages

The site has six pages, laid out like a simple store. They all share `home.css`, `site.js`, and the same announcement bar, header, and footer.

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | Short hero with Shop PCs and Contact Me buttons, trust badges, the three builds as product cards, and the customer video review |
| Shop | `shop.html` | Drops (finished PCs with Stripe Buy now links, or a notify form when empty), Why not just buy the parts?, Build to order (the three tiers), Recently sold, and How buying works (shipping and warranty, `#shipping`) |
| Custom PC | `custom.html` | How it works, the custom build request form, FAQ |
| Sell &amp; Repair | `sell-repair.html` | The sell-your-PC form (`#sell`) and the repair price list (`#repairs`) |
| Warranty &amp; Returns | `warranty.html` | What the 14-day warranty covers and doesn't, and how a return works. Linked from the footer, Shop, and the Custom PC FAQ |
| Contact | `contact.html` | Message form, direct contact links, and the About JJ story with stats |

The header has three links (Shop, Custom PC, Sell &amp; Repair) and a blue Contact button.

Things to keep the same everywhere:

- **Nav, announcement bar, and footer** are copied into each page. If you change one, change all six. The only difference between pages is which nav link is marked active.
- **Build names and prices** are on the product cards in `index.html` and `shop.html`, and in the `builds` list in `site.js`. Keep all three the same. The shop buttons link to `custom.html?build=starter` (or `sweet-spot`, `1440p`), which fills in the form.
- **Shipping price and warranty** show up on `warranty.html`, in the announcement bar (every page), the hero badges (`index.html`), the shipping section (`shop.html`), and the FAQ (`custom.html`).
- **Cache:** the pages load `home.css?v=17` and `site.js?v=17`. Bump that number on every page when you change the CSS or JS, so visitors get the new version right away.

Old links (`forsale.html`, `Builds.html`, `Pricing.html`, `Services.html`) redirect to the new pages, and `404.html` sends any other dead link to the homepage. All forms go to Formspree.

## Listing a PC for sale

Finished PCs go in the "Drops" section of `shop.html`. Each PC's "Buy now" button is a Stripe Payment Link: the buyer taps it and pays on Stripe's checkout. Ready PCs are porch pickup only, by appointment: you text the buyer your address and a pickup time within 24 hours. The homepage "Ready now" row copies these listings automatically. There is no cart and no monthly fee; Stripe takes its normal card fee on each sale. When the page has no listings it shows a "Nothing for sale right now" message with a notify form, which hides itself as soon as a listing is added.

### 1. Make the Stripe Payment Link (one per PC)

In the Stripe dashboard, go to Payment Links and create a new link:
- **Product:** the PC's name (for example "Ryzen 7 3700X + RTX 3070 Gaming PC"), its price, and a photo.
- **Limit the number of payments:** 1. The link turns itself off after the first payment, so two people can't buy the same PC.
- **Optional item:** "Windows 11 Activation (add-on)", $50, so buyers can add activation at checkout.
- **No shipping:** ready PCs are porch pickup only.
- **Require customers to provide a phone number:** on, so you can text pickup buyers.
- **After payment:** custom message: "Thanks for your order! Your PC is reserved. I'll text you within 24 hours with my address and a pickup time. Please wait for my text before coming by. - JJ"

Copy the link (it starts with `https://buy.stripe.com/`).

### 2. Add the listing

Paste this inside the first `<div class="listing-grid">` (under "Drops") in `shop.html`, with the PC's details, a real photo in `assets/forsale/`, and the Payment Link in the button. Delete the whole `<article>` when the PC sells.

```html
<article class="listing" id="pc-CHANGE-ME">
    <a class="listing-photo" href="#pc-CHANGE-ME" data-view aria-label="View photos and details"><img src="assets/forsale/CHANGE-ME.jpg" data-full="assets/forsale/CHANGE-ME-full.jpg" alt="CPU NAME and GPU NAME gaming PC" loading="lazy"><span class="view-chip">View</span></a>
    <div class="listing-body">
        <span class="listing-status">Ready now</span>
        <h3><a href="#pc-CHANGE-ME" data-view>CPU NAME + GPU NAME</a></h3>
        <div class="price">$000</div>
        <p class="condition">Tested and stress tested. Used and new parts, Windows 11 installed.</p>
        <ul class="specs">
            <li><span>CPU</span>...</li>
            <li><span>GPU</span>...</li>
            <li><span>RAM</span>...</li>
            <li><span>Storage</span>...</li>
            <li><span>PSU</span>...</li>
            <li><span>Case</span>...</li>
        </ul>
        <a class="btn btn-primary btn-block" href="https://buy.stripe.com/CHANGE-ME">Buy now</a>
        <p class="ship-note">Free pickup in San Antonio or $99 insured shipping</p>
    </div>
</article>
```

The price on the page and the price in Stripe must match, since the buyer sees both.

Tapping a listing's photo or name opens a bigger view of that PC (the pop-up at the bottom of `shop.html`, run by `site.js`). It copies the card's details, so there's nothing else to edit. Use the same ID in `id="pc-..."` and both `href="#pc-..."` links. `data-full` points to a bigger, uncropped photo for the pop-up (about 1400 px tall); leave it out and the card photo is used. To share one PC on Instagram or Marketplace, link to `https://jjspcbuilds.com/shop.html#pc-ID` and it opens straight to that PC.

## Analytics

`site.js` loads Cloudflare Web Analytics (free, no cookies) when `CF_ANALYTICS_TOKEN` at the top of the file has a value. Get the token from Cloudflare: Web Analytics, add jjspcbuilds.com, and copy the `token` value from the JS snippet. Form submissions are counted in the Formspree dashboard.

## Text me button

Every page has a "Text me" button (`.text-me`) that shows on phones only and opens a text to (956) 946-1849. If the number changes, update it there and in the Contact links.

## Recently sold and reviews

- `shop.html#recently-sold` shows past sales as proof, with photos in `assets/sold/`. When a listed PC sells, move its card here: change the status chip to `<span class="listing-status sold">Sold</span>`, swap the price for `<p class="sold-price">Sold for $___</p>`, and remove the Buy now button. Keep 4 to 8 cards, newest first.
- The homepage `#reviews` section plays a customer's Instagram story video from `assets/reviews/`. Videos are H.264 MP4 with no sound, about 540 px wide, so they load fast on phones.
