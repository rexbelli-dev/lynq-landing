/* shop/config.js - the things you may want to change.
   Prices and shipping rules are REALLY set in the database (table shop_settings, see README.txt).
   The numbers below are only a backup shown if the database cannot be reached. */
const SHOP={
  SUPABASE_URL:'https://cmiuramqfgwyumniedfv.supabase.co',
  SUPABASE_KEY:'sb_publishable_yegka1PYoQm-U1dpEJJJHA_qbb1ujc6',   // public key, safe to keep here
  QR_IMAGE:'/shop/assets/gcash-qr.png',        // your GCash QR picture
  CONTACT_URL:'https://m.me/cm/o9AXOlYLAw4_DUXC/',  // where customers can message you
  DEFAULTS:{price:250,custom_price:250,ship_fee:100,ship_mindanao:60,ship_davao:30,ship_davao_free_qty:2,ship_half_qty:3,ship_half_pct:50,ship_free_qty:5,custom_min:5,referral_off:10,gcash_name:'LYNQ',gcash_number:''},
  /* ZIP code suggestions. Typing a city that contains one of these words fills in the ZIP.
     Add more lines in the same style. */
  ZIP:{'davao city':'8000','manila':'1000','quezon city':'1100','makati':'1200','pasig':'1600','cebu city':'6000','cagayan de oro':'9000','iloilo city':'5000','baguio':'2600','zamboanga city':'7000','general santos':'9500','butuan':'8600','tagum':'8100'}
};
