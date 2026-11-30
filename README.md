# Central Nassar — Store (split edition)

Static site: open `index.html` through any web server (not as `file://`, the browser blocks some features there).

```
index.html                 page structure only (HTML)
assets/css/                styles, one file per area
  base.css                 global look, home film, sections
  door.css                 3D storefront door
  store.css / store-rtl.css  menu, cart, checkout (+ Arabic layout)
  shop.css                 shop page v2
  typography-en.css, language-switch.css, saqr-assistant.css
assets/js/
  media-loader.js          image path helper + frame unpacking
  home-experience.js       home page: loader, scroll film, reveals
  door-lazy.js             loads the 3D door AFTER the home page is visible (mobile speed)
  door-assets.js, inside-tour.js, door-intro.js   3D door and interior
  vendor/three.min.js      three.js library
  store.js                 menu, cart, checkout, WhatsApp + orders
  site-language.js         applies Arabic/English page copy, metadata and accessibility labels
  language-switch.js       AR/EN switch animation
  saqr-guard.js, saqr-assistant.js, saqr-shop-guide.js, saqr-bubble.js   "Saqr" assistant
assets/data/
  store-config.js          EDIT HERE: products, prices, delivery zones, promo codes, WhatsApp,
                           opening hours, orders-dashboard connection (url + publishable key),
                           Arabic/English product, cart and checkout copy
  site-content.js          EDIT HERE: Arabic/English home, door, story, reels, visit and footer copy
  server-config.js         Saqr assistant server address (SAQR_API)
  saqr-data.js             Saqr knowledge, poses, sprites
  media-frames.js          list of film/door frame images
assets/img/                all images (webp)
```

Servers / dashboard:
- Orders: `store-config.js → supabase { url, anonKey, table }`. Each order is inserted into the `orders` table (insert only — orders cannot be read from the website). Leave url empty to use WhatsApp only.
- Saqr chat + voice: `server-config.js → SAQR_API` (endpoints `saqr-chat`, `saqr-tts`).

Arabic / English:
- Edit home, door, story, reels, visit and footer copy in `assets/data/site-content.js`.
- Edit products, cart and checkout copy in `assets/data/store-config.js`; additional category copy is in `assets/js/store.js`.
- The language switch updates visible copy, page direction, metadata, WhatsApp messages and accessibility labels.
- `src/test/storefront-content.test.ts` in the Lovable project checks that both languages are complete and every copy selector matches a real element.

Speed notes: the home page shows after the first 6 film frames (the rest stream in the background), the 3D door
(three.js) loads after first paint or first scroll, scripts are `defer`, secondary fonts load non-blocking,
images below the fold use `loading="lazy"`.

## Menu photos
Product and category photos live in `assets/img/menu/*.webp`; each product in `assets/data/store-config.js` points to one with `photo:`.
