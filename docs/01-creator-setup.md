# Part 1: Zoho Creator (Internal Plant Vault)

Time needed: about 2–3 hours on your first try.

> **Data centre:** sign up from India and your account will be on the **.in** data centre
> (`creatorapp.zoho.in`, `commerce.zoho.in`). Use the **same Zoho account** for Creator and
> Commerce. Every URL in the scripts must match your data centre.

## 1. Create the app
1. Go to zoho.com/creator, start the free trial, then **Create Application → From scratch**.
2. Name it `JollyRx Vault`. Note the **app link name** in the URL (for example `jollyrx-vault`).

## 2. Form: `Plant_Vault`

Field names must match **exactly**, because the Deluge scripts use these link names.

> ⚠️ **Gotcha:** renaming a field does **not** update its *Field link name*. Set the link
> name by hand on every field. (This is what broke `Target_Qty` the first time.)

| Display name | Link name | Type | Tier | Notes |
|---|---|---|---|---|
| Real Plant Name | `Real_Plant_Name` | Single line | 🔒 Confidential | Mandatory |
| Factory Address | `Factory_Address` | Multi line | 🔒 Confidential | |
| Drug License No. | `Drug_License_No` | Single line | 🔒 Confidential | |
| Site Master File | `Site_Master_File` | File upload | 🔒 Confidential | Optional, a dummy PDF is fine |
| Region Code | `Region_Code` | Dropdown | Internal | Choices: `BD`, `GJ`, `SK` |
| Masked Node ID | `Masked_Node_ID` | Single line | 🌐 Public | Set **No duplicate values** |
| Molecule | `Molecule` | Single line | 🌐 Public spec | Not pushed to the storefront (see note) |
| Dosage Form | `Dosage_Form` | Dropdown | 🌐 Public | `Tablets`, `Capsules`, `Injectables`, `Oral Liquids` |
| Certification | `Certification` | Multi select | 🌐 Public | `WHO-GMP`, `Schedule M` |
| MOQ | `MOQ` | Number | 🌐 Public | |
| MOQ Unit | `MOQ_Unit` | Dropdown | 🌐 Public | `Tablets`, `Vials`, `Bottles` |
| Commerce Product ID | `Commerce_Product_ID` | Single line | System | Filled in by the sync |
| Commerce Variant ID | `Commerce_Variant_ID` | Single line | System | Filled in by the sync |
| Sync Status | `Sync_Status` | Single line | System | |

**Note on Molecule:** the brief lists Molecule as a public spec in Creator, but says the
storefront shows **only** Node ID, Dosage Form, Certification and MOQ. The sync function
follows that, and has a one-line `INCLUDE_MOLECULE` switch to change it. Mention this in
the video: it shows you read the brief carefully.

## 3. Form: `RFQ_Inquiry`

| Display name | Link name | Type | Notes |
|---|---|---|---|
| Node ID | `Node_ID` | Single line | Mandatory, pre-filled from the URL |
| Buyer Name | `Buyer_Name` | Name or single line | Mandatory |
| Email | `Email` | Email | Mandatory |
| Target Quantity | `Target_Qty` | Number | Mandatory |
| Company | `Company` | Single line | Optional, nice for B2B |
| Plant | `Plant` | **Lookup → Plant_Vault** | ⚠️ Set the lookup's **display field to `Masked_Node_ID`** |
| Status | `Status` | Dropdown | `New`, `Quoted`, `Closed` |
| Below MOQ | `Below_MOQ` | Decision box (checkbox) | |

> ⚠️ **Security detail:** if the lookup displays `Real_Plant_Name`, the public form could
> show real names in the dropdown. With `Masked_Node_ID` as the display field, plus `hide Plant;`,
> nothing confidential can leak.

## 4. Paste the workflows

Go to **Workflow → Form Workflows → New Workflow**, choose the form and event, and paste:

| Form | Record event | Action | File |
|---|---|---|---|
| Plant_Vault | Created or Edited | On Load | `creator/deluge/01_plant_vault_on_load.dg` |
| Plant_Vault | Created | On Validate | `02_plant_vault_on_validate.dg` |
| Plant_Vault | Created or Edited | On Success | `03_plant_vault_on_success.dg` |
| RFQ_Inquiry | Created | On Load | `06_rfq_on_load.dg` |
| RFQ_Inquiry | Created | On Validate | `07_rfq_on_validate.dg` |
| RFQ_Inquiry | Created | On Success | `08_rfq_on_success.dg` |

Paste the **body** of each script, without the comment header if the editor complains.

## 5. Connection + sync function
1. **Microservices → Connections → Create Connection**
   - Service: **Zoho Commerce** if listed, otherwise **Zoho OAuth**
   - Link name: `zcommerce`
   - Scopes: `ZohoCommerce.items.CREATE`, `ZohoCommerce.items.UPDATE`, `ZohoCommerce.items.READ`
   - Click **Connect** and allow access (this needs your Commerce store to exist first, see Part 2, step 1).
2. On the connection's page, turn **Connection Access → JollyRx Vault** on. Without it the
   function won't save ("Connection 'zcommerce' access is disabled for this application").
3. **Workflow → Functions → Create Function**, namespace **Default**, name `syncNode`,
   return type `void`, argument `recId (int)`. Paste `04_function_commerce_syncNode.dg`.
   It's called as `thisapp.syncNode(input.ID)`.
4. `STORE_ORG_ID` is the number in the Commerce admin URL (`commerce.zoho.in/app/<ORG_ID>#/...`).
4. Optional: add `05_custom_action_resync.dg` as a second function and attach it as a
   **custom action button** ("Sync to Commerce") on the Plant_Vault report.

> **Before you add the 3 plants, create the Commerce store (Part 2, steps 1–2)** so the
> sync has somewhere to send them.

## 6. Add the 3 dummy plants
Add them **through the form** using the values in `creator/data/plants_dummy.csv`. Imports may
skip workflows, and adding them by hand also lets you film the Node ID being generated.

Expected Node IDs: `NODE-BD-01`, `NODE-GJ-01`, `NODE-SK-01`.
Check **Sync Status = Synced** in the report. If you see `Error: …`, open
**Workflow → Logs**. The `info resp;` line shows Commerce's exact reply.

## 7. Lock down the vault
- Create a second report, `Public_Catalog`, that shows **only** Node ID, Dosage Form,
  Certification and MOQ. That's what a non-admin user would see.
- If your plan offers **field-level permissions** (Users & Permissions → profiles), hide the
  four 🔒 fields from every profile except Admin.
- **Never publish** Plant_Vault or its reports. Publish only `RFQ_Inquiry`.

## 8. Publish the RFQ form
1. In Creator 6 this lives in the **Creator home dashboard → Operations → Publish →
   Publish Component** → app `JollyRx Vault`, component `RFQ Inquiry`.
2. Copy the iframe `src` URL from the embed code. It looks like
   `https://creatorapp.zohopublic.in/<owner>/<app>/form-embed/RFQ_Inquiry/<long-key>`
3. Test it on its own: add `?Node_ID=NODE-BD-01` to the end of the URL and open it. The Node ID
   field should already be filled in and locked. Submit a test RFQ and check that it appears in the
   RFQ report, linked to the right plant.
4. Paste that URL into `CONFIG.creatorFormUrl` in `commerce/rfq-layer.js`, then run
   `./build-snippet.sh`.
