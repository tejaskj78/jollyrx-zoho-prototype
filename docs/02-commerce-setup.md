# Part 2: Zoho Commerce (Custom B2B Storefront)

Time needed: about 2 hours.

## 1. Create the store
1. Go to zoho.com/commerce and start the trial **with the same Zoho account** you used for Creator.
2. Create a store (any clean theme works), currency INR.

## 2. Find your organization ID
The Commerce API needs it in the `X-com-zoho-store-organizationid` header.
- It's usually the long number in the Commerce **admin URL** after you log in.
- If you can't find it, check the **Store / Organization** section of the Commerce API docs
  for the "get stores" call, and run it once from a Creator test function with the same
  connection.

Put it in `STORE_ORG_ID` inside `creator/deluge/04_function_commerce_syncNode.dg`, and in your Creator function.

## 3. Sync the products
Add the 3 plants in Creator (Part 1, step 6). Each one should show up under **Products** in
Commerce, named like `NODE-BD-01 · Tablets`, with:
- URL slug `node-bd-01`
- a spec table (Node ID, Dosage Form, Certification, MOQ) in the description
- price `0` (it's hidden on the storefront anyway)

If the products are created but not visible on the site, add them to a category or collection
and make sure that category is in the site navigation.

**Fallback if the API sync fights you:** create the 3 products by hand with exactly the same
names and slugs so the storefront part still works. Then **say so honestly in the video**:
show the sync function, the error from Workflow → Logs, and what you'd fix. Reviewers
respect a clear diagnosis far more than a hidden workaround.

## 4. Install the B2B layer (hides price and cart, adds the RFQ popup)
1. Make sure `CONFIG.creatorFormUrl` in `commerce/rfq-layer.js` is your published RFQ form URL,
   then run `./build-snippet.sh`.
2. In Commerce admin open **Settings** and search for **footer**, which leads to
   **Online Store → Code → Footer Code**.
3. Paste the whole of `commerce/PASTE-INTO-COMMERCE-FOOTER.html` into the **Footer** code box
   and save.
4. **Publish** the site, then open the live storefront in an incognito window.

### Check that it works
- [ ] No prices on listing or product pages; "Price on request" appears instead
- [ ] No Add to Cart, Buy Now, quantity picker or cart icon
- [ ] Opening `/cart` sends you back to the home page
- [ ] "Request Quote (RFQ)" opens the popup with the correct Node ID in the header
- [ ] Submitting creates a record in Creator's RFQ report, linked to the right plant
- [ ] **Leak test:** press Ctrl+U on the storefront and search for `Himgiri`, `Sabarmati`,
      `Kanchen`, `DUMMY-`. You should get **0 results**. Film this, it's your strongest proof.

### If a price or button still shows
Every theme uses different markup. Right-click the element → **Inspect**, copy its class or
`data-` attribute, and add it to the `body.jrx-b2b …` selector list at the top of
`rfq-layer.css`. Rebuild and paste again. The script already catches any button whose text is
"Add to Cart" or "Buy Now", and any price shaped like `₹ 0.00`, so this is rarely needed.

You can test changes locally first: open `preview/index.html` in a browser. It's a mock
storefront that loads the same CSS and JS.

### Caching
After you save the footer code, the live store can take **2–5 minutes** to pick it up.
Check with `window.JollyRxRFQ` in the browser console before assuming it's broken.

## 5. Get the preview URL
Commerce gives your store a public address once it's published (shown in the builder or
under the store's domain settings). That's deliverable **(a)**. Open it in incognito before you
send it.
