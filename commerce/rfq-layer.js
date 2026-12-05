/* =========================================================
   JollyRx B2B layer for Zoho Commerce
   - hides retail prices, quantity pickers, the cart icon, "Add to Cart" and "Buy Now"
   - adds a "Request Quote (RFQ)" button that opens a popup
   - the popup holds the PUBLISHED Zoho Creator form RFQ_Inquiry, pre-filled
     with the product's Masked Node ID, so every inquiry is stored in Creator
     against that node.

   No API keys or OAuth tokens live in this file. The browser only knows the
   public form URL; Creator works out which plant sits behind a Node ID on its
   own server.
   ========================================================= */
(function () {
  "use strict";

  var CONFIG = {
    // Creator -> Settings -> Publish -> RFQ_Inquiry -> copy the embed URL
    // (looks like https://creatorapp.zohopublic.in/<owner>/<app>/form-embed/RFQ_Inquiry/<key>)
    creatorFormUrl: "https://creatorapp.zohopublic.in/tejaskj78/jollyrx-vault/form-embed/RFQ_Inquiry/fsCX3mAQOEqjxkuXaNHGf25k67nOmNjZXnBYCDPUSpS8TEV3Xht2SZAA2Ez7jtUJNujvV4fTReRZQem03dJ5txb195Ef9xq6KJsf",
    nodeField: "Node_ID",                       // Deluge link name of the field to pre-fill
    nodePattern: /NODE-[A-Z]{2}-\d{2,3}/,       // matches NODE-BD-01, NODE-GJ-02 ...
    cartWords: /^\s*(add to cart|add to bag|buy now|buy it now|add to basket)\s*$/i,
    priceText: /^\s*(₹|rs\.?|inr|\$|usd|€|£)\s?\d[\d,]*(\.\d+)?\s*$/i,
    blockCartPages: true                        // send /cart and /checkout visitors back home
  };

  // ---------- guard: no cart or checkout in a B2B RFQ store ----------
  if (CONFIG.blockCartPages && /^\/(cart|checkout)(\/|$)/i.test(location.pathname)) {
    location.replace("/");
    return;
  }

  var MARK = "data-jrx";                        // marks elements we've already handled
  var modal, frame, nodeLabel;

  // ---------- helpers ----------
  function textOf(el) {
    return (el.innerText || el.textContent || el.value || "").replace(/\s+/g, " ").trim();
  }

  function hide(el) {
    if (el && !el.classList.contains("jrx-hidden")) el.classList.add("jrx-hidden");
  }

  function insideOurUi(el) {
    return !!(el.closest && el.closest(".jrx-overlay, .jrx-rfq-btn, .jrx-por"));
  }

  /** Find the Masked Node ID for a product: nearest card, then the page URL, then the page H1. */
  function findNodeId(fromEl) {
    var el = fromEl, depth = 0, m;
    while (el && el !== document.body && depth < 12) {
      m = textOf(el).match(CONFIG.nodePattern);
      if (m) return m[0];
      el = el.parentElement; depth++;
    }
    m = location.pathname.toUpperCase().match(CONFIG.nodePattern);
    if (m) return m[0];
    var h1 = document.querySelector("h1");
    m = h1 && textOf(h1).match(CONFIG.nodePattern);
    return m ? m[0] : null;
  }

  function makeRfqButton(nodeId, block) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "jrx-rfq-btn" + (block ? " jrx-rfq-btn--block" : "");
    b.textContent = "Request Quote (RFQ)";
    b.setAttribute("data-node", nodeId || "");
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      openRfq(b.getAttribute("data-node") || findNodeId(b));
    });
    return b;
  }

  // ---------- 1. swap "Add to Cart" / "Buy Now" for one RFQ button ----------
  function replaceCartButtons(root) {
    var candidates = root.querySelectorAll('button, a, input[type="submit"], input[type="button"], [role="button"]');
    candidates.forEach(function (btn) {
      if (btn.hasAttribute(MARK) || insideOurUi(btn)) return;
      // match by Commerce's own attribute first (works even when CSS already hid the button),
      // then by visible text as a fallback for other themes
      var isCart = btn.matches('[data-zc-add-to-cart], [data-zs-add-to-cart], [data-zc-buy-now], [data-zs-buy-now]') ||
        CONFIG.cartWords.test(textOf(btn));
      if (!isCart) return;
      btn.setAttribute(MARK, "cart");
      hide(btn);

      var holder = btn.parentElement;
      if (!holder) return;

      // hide quantity pickers that sit next to the cart button
      holder.querySelectorAll('input[type="number"], [data-zs-quantity]').forEach(function (q) {
        hide(q.closest("[data-zs-quantity]") || q);
      });

      if (holder.querySelector(":scope > .jrx-rfq-btn")) return;   // one RFQ button per product
      var node = findNodeId(holder);
      holder.insertBefore(makeRfqButton(node, false), btn);
    });
  }

  // ---------- 2. hide prices and show "Price on request" ----------
  function hidePrices(root) {
    // only small "leaf-ish" elements (at most 3 children, and those children have none),
    // so "<span>₹</span><span>120</span>" is caught but a whole product card never is
    var all = root.querySelectorAll("span, div, p, strong, b, del, s, ins, bdi, small, label");
    all.forEach(function (el) {
      if (el.hasAttribute(MARK) || insideOurUi(el) || el.children.length > 3) return;
      for (var i = 0; i < el.children.length; i++) {
        if (el.children[i].children.length > 0) return;
      }
      if (!CONFIG.priceText.test(textOf(el))) return;
      el.setAttribute(MARK, "price");
      hide(el);
      var parent = el.parentElement;
      if (parent && !parent.querySelector(":scope > .jrx-por")) {
        var badge = document.createElement("span");
        badge.className = "jrx-por";
        badge.textContent = "Price on request";
        parent.insertBefore(badge, el);
      }
    });
  }

  // ---------- 3. remove cart icons and links ----------
  function hideCartLinks(root) {
    root.querySelectorAll('a[href*="/cart"], a[href*="/checkout"]').forEach(function (a) {
      if (a.hasAttribute(MARK) || insideOurUi(a)) return;
      a.setAttribute(MARK, "cartlink");
      hide(a);
    });
  }

  // ---------- 4. product page fallback: always offer an RFQ ----------
  function ensureDetailCta() {
    var h1 = document.querySelector("h1");
    if (!h1 || document.querySelector(".jrx-rfq-btn")) return;
    var m = textOf(h1).match(CONFIG.nodePattern);
    if (!m) return;
    var wrap = document.createElement("div");
    wrap.style.margin = "16px 0";
    wrap.appendChild(makeRfqButton(m[0], false));
    h1.parentElement.insertBefore(wrap, h1.nextSibling);
  }

  // ---------- RFQ modal ----------
  function buildModal() {
    var overlay = document.createElement("div");
    overlay.className = "jrx-overlay";
    overlay.innerHTML =
      '<div class="jrx-modal" role="dialog" aria-modal="true" aria-labelledby="jrx-title">' +
        '<div class="jrx-modal__head">' +
          '<h2 class="jrx-modal__title" id="jrx-title">Request a Quote</h2>' +
          '<p class="jrx-modal__sub">Product reference: <span class="jrx-node"></span></p>' +
          '<button type="button" class="jrx-modal__close" aria-label="Close">&times;</button>' +
        "</div>" +
        '<div class="jrx-modal__body"></div>' +
        '<p class="jrx-modal__note">Your inquiry goes straight to the JollyRx sourcing team. ' +
        "Manufacturer details are shared only after an NDA.</p>" +
      "</div>";
    document.body.appendChild(overlay);

    nodeLabel = overlay.querySelector(".jrx-node");
    overlay.querySelector(".jrx-modal__close").addEventListener("click", closeRfq);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeRfq(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) closeRfq();
    });
    return overlay;
  }

  function rfqUrl(nodeId) {
    var base = CONFIG.creatorFormUrl;
    var params = [
      encodeURIComponent(CONFIG.nodeField) + "=" + encodeURIComponent(nodeId),
      "zc_Header=false",
      "zc_SuccMsg=" + encodeURIComponent("Thanks! Your RFQ for " + nodeId + " has been received.")
    ];
    return base + (base.indexOf("?") === -1 ? "?" : "&") + params.join("&");
  }

  function openRfq(nodeId) {
    modal = modal || buildModal();
    var body = modal.querySelector(".jrx-modal__body");
    nodeLabel.textContent = nodeId || "unknown";
    body.innerHTML = "";

    if (nodeId && typeof CONFIG.renderForm === "function") {
      CONFIG.renderForm(body, nodeId, closeRfq);   // optional hook for local demos/tests
    } else if (!nodeId) {
      body.innerHTML = '<div class="jrx-config-warning">Could not detect this product\'s Node ID. ' +
        "Make sure the product name starts with NODE-XX-NN.</div>";
    } else if (/PASTE_/.test(CONFIG.creatorFormUrl)) {
      body.innerHTML = '<div class="jrx-config-warning"><b>Setup needed:</b> paste your published ' +
        "Creator RFQ form URL into <code>CONFIG.creatorFormUrl</code>.<br>Would open: <code>" +
        rfqUrl(nodeId).replace(/</g, "&lt;") + "</code></div>";
    } else {
      frame = document.createElement("iframe");
      frame.className = "jrx-modal__frame";
      frame.title = "Request a quote for " + nodeId;
      frame.src = rfqUrl(nodeId);
      body.appendChild(frame);
    }

    modal.classList.add("is-open");
    document.body.classList.add("jrx-modal-open");
    modal.querySelector(".jrx-modal__close").focus();
  }

  function closeRfq() {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("jrx-modal-open");
    modal.querySelector(".jrx-modal__body").innerHTML = "";   // reset the form next time
  }

  // ---------- run, and re-run while Commerce renders content on the fly ----------
  function apply() {
    replaceCartButtons(document.body);
    hidePrices(document.body);
    hideCartLinks(document.body);
    ensureDetailCta();
  }

  function start() {
    document.body.classList.add("jrx-b2b");
    apply();
    var timer;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(apply, 120);
    }).observe(document.body, { childList: true, subtree: true });
  }

  window.JollyRxRFQ = { open: openRfq, close: closeRfq, config: CONFIG };   // handy in the console while testing

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
