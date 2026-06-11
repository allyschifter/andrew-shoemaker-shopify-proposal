# Shopify × Andrew Shoemaker — gated proposal

A confidential, password-gated Shopify proposal for **Andrew Shoemaker Fine Art
Photography** (andrewshoemaker.com). Same template as the Zack White Leather
proposal, tailored to a fine-art print business: visual marketing channels
(Instagram, Facebook, Pinterest + email), print size/surface variants, the
Advanced plan, and Shopify POS for the Maui gallery.

## Files
| File           | What it is                                                        |
|----------------|-------------------------------------------------------------------|
| `index.html`   | The gate + decryption logic. **Generated** — holds the ciphertext.|
| `content.html` | The editable proposal content (source of truth).                  |
| `style.css`    | The design system.                                                |
| `encrypt.mjs`  | Encrypts `content.html` into `index.html`.                        |

## Edit & re-encrypt
```sh
node encrypt.mjs "your-access-code"
```

## Preview locally
```sh
python3 -m http.server 8001 --directory .
# open http://localhost:8001  and enter the access code
```

## Current access code
`mauiprints` — change it before sending anything real.

## Before sending — confirm against current Shopify pricing
- Advanced: $399/mo, or $299/mo billed annually (save 25%)
- Card rates (U.S. Shopify Payments): 2.5% + 30¢ online, 2.4% + 10¢ in person
