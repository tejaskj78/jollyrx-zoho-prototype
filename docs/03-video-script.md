# 3-minute recording: read-along script

**Setup (2 min):** Chrome has the tabs open in order (1→6). Close everything else.
Press **Win + Alt + R** to start recording (Xbox Game Bar) and press it again to stop. The file
lands in `Videos/Captures` as an .mp4. Turn your mic on in Game Bar settings first.

Read the **bold lines** out loud. *Italics* are what to click. If you stumble, keep going:
a natural recording is fine.

---

### Tab 1: Plant Vault form (0:00–0:40)
*Show the Plant Vault form with its fields.*

**"Hi, I'm Tejas. This is JollyRx: a private vault in Zoho Creator and a masked public storefront
in Zoho Commerce. This Plant Vault form holds the confidential data: real plant name, factory
address, drug licence and site master file. I marked those as personal data and encrypted the
name and licence. The public specs are dosage form, certification and MOQ."**

*Click All Plant Vaults in the left menu and point at the Masked Node ID column.*

**"When a plant is saved, a Deluge validation script generates a Masked Node ID from the region
code, like NODE-BD-01, and blocks duplicates."**

### Tab 2: syncNode function (0:40–1:15)
*Scroll slowly through the function.*

**"On successful submit, this Deluge function pushes the plant to Commerce through the products
API, using a Zoho OAuth connection. The payload is built from a whitelist: only Node ID, dosage
form, certification and MOQ. The confidential fields are never even read here. It saves the
Commerce product ID back, so later edits update the same product."**

### Tab 3: Commerce items (1:15–1:25)
**"Here are the three synced products in Commerce: named only by Node ID."**

### Tab 4: Storefront product page (1:25–2:10)
**"On the storefront, the retail price, quantity and Add to Cart are gone. That's custom JavaScript
and CSS in the store's footer code. It hides cart elements and adds this RFQ button."**

*Click Request Quote (RFQ). Fill in Buyer Name, Email, Target Quantity 50000, then Submit.*

**"The popup embeds my published Creator form, pre-filled and locked to this product's Node ID.
No API keys are in the browser."**

### Tab 5: All Rfq Inquiries (2:10–2:35)
*Refresh the page so the new row appears.*

**"The inquiry lands in Creator. A server-side script matched the Node ID back to the private plant,
set the status to New and flagged that the quantity is below MOQ. The team gets an email with
the real plant; the buyer only gets a masked acknowledgement."**

### Tab 6: Storefront again, leak test (2:35–2:50)
*Press Ctrl+U, then Ctrl+F, and type "Himgiri".*

**"Leak test: the real plant name appears nowhere in the storefront source."**

### Close (2:50–3:00)
**"I built this with Claude as an AI agent driving my browser, then reviewed and tested each step.
Next I'd add NDA-gated plant disclosure and CRM quoting. Thanks!"**
