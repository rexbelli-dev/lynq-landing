LYNQ SHOP - where to change what
================================
shop/products.js     card designs (name, description, picture)
shop/assets/         pictures: card-1..6.webp, custom.webp, gcash-qr.png (keep the file names)
shop/config.js       GCash QR path, contact link, ZIP suggestions, backup prices
shop.html (next to index.html), shop/shop.css, shop.js    the page itself (no need to touch)

PRICES AND RULES (live, no upload needed)
In Admin > Orders > Shop settings (founders only), or in Supabase > Table Editor > shop_settings:
  price 250            price per card
  custom_price 250     price per card, customized design
  ship_fee 100         shipping outside Mindanao (Mindanao = free shipping)
  ship_half_qty 3      this many cards or more = shipping discount
  ship_half_pct 50     the discount, in percent
  ship_free_qty 5      this many cards or more = free shipping
  custom_min 5         minimum cards for a customized design
  referral_off 10      pesos off when a valid referral code is used
  gcash_name / gcash_number   shown beside the QR
The server calculates the final price again, so nobody can change it from their browser.
