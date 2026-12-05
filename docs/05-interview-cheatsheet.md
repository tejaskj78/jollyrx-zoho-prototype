# 5-minute interview cheat sheet

**Q: How does the masking work?**
The real data lives only in Creator's `Plant_Vault`. The On Validate script makes
`NODE-<region>-<NN>`. The sync function builds the Commerce payload from a **whitelist**
(Node ID, dosage, certification, MOQ), so confidential fields are never read.

**Q: How does Creator talk to Commerce?**
Deluge `invokeurl` → `POST/PUT https://commerce.zoho.in/store/api/v1/products`, with the header
`X-com-zoho-store-organizationid` and a Zoho OAuth **connection** (`zcommerce`; scopes
`ZohoCommerce.items.CREATE/UPDATE/READ`). The returned `product_id` is stored, so edits do a PUT.

**Q: How does an RFQ get back to the right plant?**
The storefront popup iframes the **published** RFQ form with `?Node_ID=NODE-BD-01`. The On Load
script locks that field. On Validate (server-side) looks up `Plant_Vault[Masked_Node_ID == input.Node_ID]`
and sets the hidden `Plant` lookup, `Status = New` and `Below_MOQ`.

**Q: Why not call Creator's API from the browser?**
That would mean putting OAuth tokens in public JavaScript. A published form needs no secrets,
and the mapping stays on the server.

**Q: Could the lookup leak the real name?**
The lookup's display field is `Masked_Node_ID`, and the field is hidden on the public form.

**Q: How did you hide price and Add to Cart?**
Commerce → Settings → Code → Footer: CSS on the theme's `data-zc-*` hooks, plus JS that
swaps the cart button for an RFQ button, replaces prices with "Price on request", hides cart
links, redirects `/cart`, and re-runs through a `MutationObserver` because the theme renders dynamically.

**Q: Weaknesses / next steps?**
CSS hiding is presentation-level: Commerce still holds a ₹0 price. In production I'd use buyer login or
B2B price lists, push quotes into Zoho CRM, and add an NDA-gated reveal of plant details.

**Q: Why not use Commerce's built-in Quote Requests?**
The brief needed RFQs logged in Creator against the Node ID, so I used a custom flow.
(The built-in option exists under Online Store → Preferences.)
