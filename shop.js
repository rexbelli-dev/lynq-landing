<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Order a LYNQ card | LYNQ</title>
<meta name="description" content="Order your LYNQ NFC card. Pay by GCash, delivered nationwide from Davao City.">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/assets/icon-96.png"><link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png">
<meta name="theme-color" content="#09090C">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/shop/shop.css">
</head>
<body>
<header class="hd"><div class="wrap hd-in">
  <a href="/" class="logo" aria-label="LYNQ home"><span class="wm"></span></a>
  <div class="hd-r"><a class="back" href="/">Back to site</a><button class="cartbtn" id="cartBtn" type="button" aria-label="Open cart">Cart <b id="cartN">0</b></button></div>
</div></header>

<main>
<section id="vShop">
  <div class="wrap">
    <div class="intro"><h1>Order your LYNQ card</h1><p>One tap shares your whole profile. One-time price, no subscription. Pay with GCash and we deliver anywhere in the Philippines.</p></div>
    <div class="rules" id="rules"></div>
    <div class="grid" id="grid"></div>
    <p class="fine">Designs shown are samples. Delivery usually starts after we confirm your GCash payment.</p>
  </div>
</section>

<section id="vCheckout" hidden>
  <div class="wrap narrow">
    <button class="linkbtn" id="backShop" type="button">&larr; Back to cards</button>
    <h1 class="h1s">Checkout</h1>
    <form id="form" novalidate>
      <div class="box"><h2>1. Your order</h2><div id="lines"></div></div>

      <div class="box" id="customBox" hidden><h2>Your design</h2>
        <p class="hint">Upload your artwork (JPG, PNG or WebP). We will contact you by email to confirm the design before printing. Minimum <span class="cmin"></span> cards.</p>
        <label class="up"><input type="file" id="designFile" accept="image/png,image/jpeg,image/webp"><span id="designTxt">Choose your design image</span></label>
        <img id="designPrev" class="prev" alt="" hidden>
        <label class="f"><span>Notes about your design (optional)</span><textarea id="designNotes" maxlength="500" rows="2" placeholder="Colors, text, anything we should know"></textarea></label>
      </div>

      <div class="box"><h2>2. Contact</h2>
        <div class="row2"><label class="f"><span>Full name</span><input id="name" autocomplete="name" required></label>
        <label class="f"><span>Mobile number</span><input id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX" required></label></div>
        <label class="f"><span id="emailLbl">Email (optional)</span><input id="email" type="email" autocomplete="email" placeholder="you@example.com"></label>
      </div>

      <div class="box"><h2>3. Delivery address</h2>
        <div class="row2"><label class="f"><span>Region</span><select id="region" required></select></label>
        <label class="f"><span>Province</span><input id="province" list="dlProv" autocomplete="off" placeholder="Start typing..."><datalist id="dlProv"></datalist></label></div>
        <div class="row2"><label class="f"><span>City / Municipality</span><input id="city" list="dlCity" autocomplete="off" placeholder="Start typing..." required><datalist id="dlCity"></datalist></label>
        <label class="f"><span>Barangay</span><input id="brgy" list="dlBrgy" autocomplete="off" placeholder="Start typing..."><datalist id="dlBrgy"></datalist></label></div>
        <div class="row2"><label class="f"><span>Street, building, house no.</span><input id="street" autocomplete="street-address" required></label>
        <label class="f"><span>Postal code</span><input id="zip" inputmode="numeric" maxlength="4" placeholder="e.g. 8000"></label></div>
        <p class="hint" id="addrHint">Pick from the suggestions as you type. If your place is not listed, type it in.</p>
      </div>

      <div class="box"><h2>4. Referral code <em>(optional)</em></h2>
        <div class="refrow"><input id="ref" maxlength="12" placeholder="Enter code" autocapitalize="characters"><button type="button" class="btn ghost" id="refBtn">Apply</button></div>
        <p class="hint" id="refMsg"></p>
      </div>

      <div class="box"><h2>5. Pay with GCash</h2>
        <div class="pay"><img id="qr" alt="GCash QR code"><div>
          <p>Scan the QR in your GCash app and send exactly:</p><div class="due" id="due">&#8369;0</div>
          <p class="hint" id="gname"></p></div></div>
        <label class="up"><input type="file" id="proofFile" accept="image/png,image/jpeg,image/webp"><span id="proofTxt">Upload your payment screenshot</span></label>
        <img id="proofPrev" class="prev" alt="" hidden>
        <label class="f"><span>GCash reference number (optional)</span><input id="payref" inputmode="numeric" maxlength="30" placeholder="13-digit reference"></label>
      </div>

      <div class="box sum"><h2>Total</h2><div id="sum"></div></div>
      <p class="err" id="err" role="alert"></p>
      <button class="btn pink big" id="placeBtn" type="submit">Place order</button>
      <p class="fine">By placing your order you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p>
    </form>
  </div>
</section>

<section id="vDone" hidden>
  <div class="wrap narrow done">
    <div class="tick">&#10003;</div><h1 class="h1s">Order received</h1>
    <p>Your order number is <b id="doneNo"></b>. Total paid: <b id="doneTotal"></b>.</p>
    <p>We will check your GCash payment and message you about delivery. Please keep your order number.</p>
    <p id="doneCustom" class="hint" hidden>Because you chose a customized design, we will email you to confirm the artwork.</p>
    <div class="sum2" id="doneSum"></div>
    <div class="acts"><a class="btn pink" id="doneMsg" target="_blank" rel="noopener">Message us</a><a class="btn ghost" href="/">Back to LYNQ</a></div>
  </div>
</section>
</main>

<aside class="drawer" id="drawer" hidden>
  <div class="dim" id="dim"></div>
  <div class="panel"><div class="ph"><h2>Your cart</h2><button class="x" id="closeCart" type="button" aria-label="Close">&times;</button></div>
    <div class="pb" id="cartBody"></div>
    <div class="pf" id="cartFoot"></div></div>
</aside>
<div class="toast" id="toast" role="status"></div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="/shop/config.js"></script>
<script src="/shop/products.js"></script>
<script src="/shop/shop.js"></script>
</body>
</html>
