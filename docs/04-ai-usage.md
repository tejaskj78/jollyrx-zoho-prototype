# How I used AI on this task

## Short version (paste into the Internshala "Add notes" box)

I built this with Claude (Anthropic) as an AI agent. I gave it the brief and diagram. It
designed the architecture, wrote the Deluge scripts and storefront JS/CSS, and then, with my
permission, operated my Chrome to build the Zoho Creator app and Commerce store. I did the
sign-ups, accepted Zoho's terms and approved the OAuth connection myself. I also built the
Plant Vault form field by field with its guidance. Key decisions: the RFQ popup embeds a
published Creator form (so no API keys sit in public JavaScript); Node IDs are resolved back to
plants server-side in Deluge; the Commerce sync sends a whitelisted payload. We hit and fixed
real issues along the way: field link names that didn't update on rename, the connection
needing to be enabled for the app, and a theme using data-zc-* attributes. It's tested end to
end, including a leak test of the storefront source. Code and notes: GitHub repo (link).

## Longer version

**Tools:** Claude (Anthropic), working as an agent with Claude in Chrome. Zoho's docs and
community forums, which Claude searched to verify API endpoints and settings.

**Split of work**
- **Me:** created the Zoho trials, accepted the terms, approved the OAuth consent for the
  Creator→Commerce connection, and built the Plant Vault form (14 fields) following Claude's
  instructions.
- **Claude:**
  - designed the masked architecture and wrote all the Deluge and storefront code
  - built the RFQ form, workflows and sync function in my browser
  - published the RFQ form and installed the footer code
  - added the dummy data and ran the end-to-end test

**What the AI got wrong, and how it was fixed**
- It assumed renaming a field updates its link name. It doesn't, so `Target_Qty` failed to
  compile until the link name was fixed.
- Its first guide put "Publish" under app Settings. In Creator 6 it's under Operations → Publish.
- The function wouldn't save until the zcommerce connection was enabled for the app.
- The storefront theme used `data-zc-*` attributes, not the guessed `data-zs-*`. Once CSS hid
  the button, the script couldn't find it by its text, so it was changed to find it by attribute.
- The store CDN caches pages for a few minutes, which first looked like a broken deploy.

**What I'd do differently:** learn the Creator editor basics first, then use AI for the
integration-heavy parts (OAuth, API payloads, storefront JS), where it saved the most time.
