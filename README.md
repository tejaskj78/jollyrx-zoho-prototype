# JollyRx: B2B Pharma CDMO Prototype (Zoho Creator + Zoho Commerce)

A masked marketplace for pharmaceutical contract manufacturing. Partner plants' real
identities live in a **private Zoho Creator vault**. Buyers browse a **Zoho Commerce
storefront** that shows only an anonymous **Node ID** and public specs, and every
**Request for Quote (RFQ)** is routed back to the right plant through that Node ID.

> All plant names, addresses and licence numbers in this repo are **fictional dummy data**.

## Architecture

```mermaid
flowchart LR
  subgraph Creator["Zoho Creator (private vault)"]
    PV["Plant_Vault<br/>🔒 Real name · Address · Licence · SMF<br/>🌐 Node ID · Dosage · Cert · MOQ"]
    RFQ["RFQ_Inquiry<br/>(published form)"]
    FN["Deluge: commerce.syncNode()<br/>whitelist-only payload"]
  end
  subgraph Commerce["Zoho Commerce (public storefront)"]
    P["Products<br/>NODE-BD-01 · Tablets"]
    JS["Footer JS/CSS layer<br/>hide price + cart · RFQ popup"]
  end
  PV -- "On Success" --> FN
  FN -- "POST/PUT /store/api/v1/products" --> P
  P --> JS
  JS -- "iframe ?Node_ID=NODE-BD-01" --> RFQ
  RFQ -- "On Validate: Node ID → Plant lookup" --> PV
```

**Flow**
1. An admin adds a plant to `Plant_Vault`. Deluge generates `NODE-<REGION>-<NN>`.
2. `syncNode()` sends **only** Node ID, Dosage Form, Certification and MOQ to Commerce.
3. The storefront's footer script hides prices, Add to Cart, quantity and the cart, and adds a
   **Request Quote (RFQ)** button.
4. The RFQ popup embeds Creator's published `RFQ_Inquiry` form, pre-filled and locked to
   that product's Node ID.
5. On submit, Creator resolves the Node ID back to the private plant on its own server, flags
   quantities below MOQ, alerts the team, and sends the buyer a masked acknowledgement.

## Live build
- **Storefront:** https://demo-60099250374.zohoecommerce.in/
  (e.g. `/products/node-bd-01`, `/products/node-gj-01`, `/products/node-sk-01`)
- **Creator app:** JollyRx Vault (Plant Vault + RFQ Inquiry); only `RFQ_Inquiry` is published.
- **Tested end to end:** plant added → `NODE-BD-01` generated → synced to Commerce →
  RFQ submitted on the store → logged in Creator against the plant, flagged Below MOQ.
  A leak test on the storefront HTML found none of the real names, addresses, licence
  numbers or molecules.

## Design decisions
| Decision | Why |
|---|---|
| Whitelist payload in `syncNode()` | Confidential fields are never read by the sync, so they can't leak by mistake. |
| RFQ = published Creator form in an iframe | No OAuth token or API key in public JavaScript, and Creator's own validation applies. |
| Node ID resolved in `On Validate` (server-side) | The browser only ever knows the alias. |
| Lookup display field = `Masked_Node_ID` | Even the lookup on the public form can't show a real name. |
| Product URL slug = lowercase Node ID | The storefront script can identify the product from the URL as a fallback. |
| MutationObserver in the storefront script | Commerce renders content dynamically, so the layer re-applies itself. |
| Molecule kept in the vault | The brief says the storefront shows *only* Node ID, Dosage Form, Certification and MOQ. It's a one-line switch (`INCLUDE_MOLECULE`). |

## Repo layout
```
creator/
  data/plants_dummy.csv               3 fictional plants
  deluge/01–03_plant_vault_*.dg       Node ID generation + sync trigger
  deluge/04_function_commerce_syncNode.dg   Creator → Commerce sync (create/update)
  deluge/05_custom_action_resync.dg   "Sync to Commerce" report button
  deluge/06–08_rfq_*.dg               RFQ routing, MOQ check, emails
commerce/
  rfq-layer.css / rfq-layer.js        storefront B2B layer (source)
  PASTE-INTO-COMMERCE-FOOTER.html     generated, paste into Commerce
preview/index.html                    local mock storefront for testing the layer
docs/                                 setup guides, video shot list, AI-usage write-up
build-snippet.sh                      rebuilds the paste file
```

## Setup
1. [Creator setup](docs/01-creator-setup.md)
2. [Commerce setup](docs/02-commerce-setup.md)
3. [Video shot list](docs/03-video-script.md)
4. [How I used AI](docs/04-ai-usage.md)

Local test of the storefront layer: open `preview/index.html` in a browser.

## Known limitations / next steps
- CSS hiding is a presentation layer: Commerce still holds a ₹0 price internally. In
  production, B2B pricing would sit behind buyer login, and quotes would live in Zoho CRM.
- Theme selectors can differ, so the script also detects cart buttons by their text.
- Next steps: NDA-gated reveal of plant details per approved buyer, a quote-status portal,
  and RFQ → Zoho CRM deal sync.
