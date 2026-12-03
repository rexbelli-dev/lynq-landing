/* shop/config.js - the things you may want to change.
   Prices and shipping rules are REALLY set in the database (table shop_settings, see README.txt).
   The numbers below are only a backup shown if the database cannot be reached. */
const SHOP={
  /* MAIN project = cards and profiles (only used to check referral codes).
     ADMIN project = the shop itself: prices, catalog, orders, payment screenshots. Paste its values after creating it. */
  MAIN_URL:'https://cmiuramqfgwyumniedfv.supabase.co',
  MAIN_KEY:'sb_publishable_yegka1PYoQm-U1dpEJJJHA_qbb1ujc6',   // public keys, safe to keep here
  ADMIN_URL:'PASTE_NEW_ADMIN_PROJECT_URL',
  ADMIN_KEY:'PASTE_NEW_ADMIN_PROJECT_PUBLISHABLE_KEY',
  QR_IMAGE:'/shop/assets/gcash-qr.png',        // your GCash QR picture
  CONTACT_URL:'https://m.me/cm/o9AXOlYLAw4_DUXC/',  // where customers can message you
  DEFAULTS:{price:250,custom_price:250,ship_fee:100,ship_mindanao:60,ship_davao:30,ship_davao_free_qty:2,ship_half_qty:3,ship_half_pct:50,ship_free_qty:5,custom_min:5,referral_off:10,plan_business_add:100,plan_premium_add:200,gcash_name:'LYNQ',gcash_number:''},
  /* ZIP code suggestions. Typing a city that contains one of these words fills in the ZIP.
     Add more lines in the same style. */
  ZIP:{'davao city':'8000','manila':'1000','quezon city':'1100','makati':'1200','pasig':'1600','cebu city':'6000','cagayan de oro':'9000','iloilo city':'5000','baguio':'2600','zamboanga city':'7000','general santos':'9500','butuan':'8600','tagum':'8100'}
};
/* until the ADMIN values are pasted, the shop keeps using the main project like before */
(function(){const ok=!/PASTE/.test(SHOP.ADMIN_URL+SHOP.ADMIN_KEY);SHOP.SUPABASE_URL=ok?SHOP.ADMIN_URL:SHOP.MAIN_URL;SHOP.SUPABASE_KEY=ok?SHOP.ADMIN_KEY:SHOP.MAIN_KEY})();
