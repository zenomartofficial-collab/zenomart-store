# ZENO MART Business Card

A mobile-first digital business card for Zeno Mart’s store and social accounts, based on the supplied screenshots. Visitors can choose a photo to preview in the owner badge, share the card link, or scan and save its QR code.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npx netlify dev --port 8889
```

The site uses semantic HTML, CSS, browser JavaScript, and Vite. QR codes are generated on the device by `qrcode`. Netlify hosts the static output; no server or database is required.

## Brand destinations

The TikTok, Instagram, and YouTube URLs use the handles visible in the screenshots. Daraz and Facebook use brand search because the screenshots do not reveal exact destinations. Replace those links in `index.html` when the official URLs are available. The WhatsApp chat and channel cards link directly to their destinations in new tabs.

Gallery photos are previewed on the current page only. They are not uploaded, saved, or included when sharing the card link.
