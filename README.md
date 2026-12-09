# JJSPCBuilds

Static site for JJSPCBuilds (jjspcbuilds.com). It works on any static host. There is no server and no secret keys.

## Pages

The site has four pages. They all share `home.css`, `site.js`, and the same nav, announcement bar, and footer.

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | Hero, the three paths (buy, custom, sell), gallery, sell-your-PC form, repairs, stats |
| Shop | `shop.html` | The three budget builds, the "notify me" signup, shipping, pickup, and warranty |
| Custom PC | `custom.html` | How it works, the custom build request form, FAQ |
| For Sale | `forsale.html` | Finished PCs to buy online, how buying works, and a notify form when nothing is listed |
| Contact | `contact.html` | Message form and direct contact links |

Things to keep the same everywhere:

- **Nav, announcement bar, and footer** are copied into each page. If you change one, change all four. The only difference between pages is which nav link has `class="active"`.
- **Build names and prices** are on the cards in `shop.html` and in the `builds` list at the top of `site.js`. Keep both the same. The shop buttons link to `custom.html?build=starter` (or `sweet-spot`, `1440p`), which fills in the form.
- **Shipping price and warranty** show up in the announcement bar (every page), the hero badges (`index.html`), the shipping section (`shop.html`), and the FAQ (`custom.html`).
- **Cache:** the pages load `home.css?v=6` and `site.js?v=6`. Bump that number on every page when you change the CSS or JS, so visitors get the new version right away.

Old links (`Builds.html`, `Pricing.html`, `Services.html`) redirect to the new pages, and `404.html` sends any other dead link to the homepage. All forms go to Formspree.

## Listing a PC for sale

Finished PCs go on `forsale.html`, where buyers pay online through Snipcart and pick free local pickup or $99 shipping at checkout. When the page has no listings it shows a "Nothing for sale right now" message with a notify form; that message hides itself as soon as a listing is added.

To list a PC, paste this inside `<div class="listing-grid">` in `forsale.html`. Delete the whole `<article>` when the PC sells.

Rules, because Snipcart checks every order against this page:
- Write the listing straight into the HTML. Snipcart reads the plain page, so a listing added by a script fails at checkout.
- `data-item-id` must be unique for each PC, and never reused.
- `data-item-price` must match the price shown, with no `$` or commas.
- `data-item-url` stays `/forsale.html`, and the listing must stay on that page until the order is done.
- `data-item-max-quantity="1"` keeps anyone from adding two. To stop two people buying the same PC at once, also set its stock to 1 in Snipcart (Products, after the first order, or Inventory).
- Use a real photo of that PC: upload it to `assets/forsale/` and use the full https URL in `data-item-image`.

```html
<article class="listing" id="pc-CHANGE-ME">
    <div class="listing-photo"><img src="assets/forsale/CHANGE-ME.jpg" alt="CPU NAME and GPU NAME gaming PC" loading="lazy"></div>
    <div class="listing-body">
        <span class="listing-status">Ready now</span>
        <h3>CPU NAME + GPU NAME</h3>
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
        <button class="btn btn-primary btn-block snipcart-add-item"
            data-item-id="pc-CHANGE-ME"
            data-item-price="000"
            data-item-url="/forsale.html"
            data-item-name="CPU NAME + GPU NAME Gaming PC"
            data-item-description="Tested gaming PC: CPU, GPU, RAM, storage."
            data-item-image="https://jjspcbuilds.com/assets/forsale/CHANGE-ME.jpg"
            data-item-max-quantity="1">Buy now</button>
        <p class="ship-note">Free pickup in San Antonio or $99 insured shipping</p>
    </div>
</article>
```

## Enable Snipcart checkout

1. Create a Snipcart account and add the production domain in the Snipcart dashboard.
2. Copy the **public API key** from the dashboard.
3. The production public API key is configured in `snipcart.js` and the page containers. It is intentionally client-side; never add a private key, webhook secret, or payment credential to this repository.
4. Deploy the site over HTTPS and open the storefront once so Snipcart can validate the domain.
5. In the Snipcart dashboard, configure payment providers, taxes, shipping/pickup rules, order emails, and inventory before accepting orders. Adding the loader and buttons alone does not enable checkout.
6. Add `jjspcbuilds.com` as the production domain in Snipcart's dashboard/domain settings before accepting live orders. The site uses the official Snipcart v3.7.1 settings bootstrap; if the cart remains on “Getting your cart ready,” verify that the dashboard key is the public key for this site and that the domain is enabled.

## Shipping in Snipcart

The site advertises free local pickup in San Antonio and $99 flat insured shipping to the lower 48. For cart orders, both must also exist in the Snipcart dashboard under Store configurations → Shipping → Custom shipping methods, or checkout will not show them. Snipcart needs a business address saved before shipping can be turned on.

## Analytics

`site.js` loads Cloudflare Web Analytics (free, no cookies) when `CF_ANALYTICS_TOKEN` at the top of the file has a value. Get the token from Cloudflare: Web Analytics, add jjspcbuilds.com, and copy the `token` value from the JS snippet. Form submissions are counted in the Formspree dashboard.

## Text me button

Every page has a "Text me" button (`.text-me`) that shows on phones only and opens a text to (956) 946-1849. If the number changes, update it there and in the Contact links.
