# Bloomie Website Plan

## 1. Project Goal

Create a distinctive, mobile-first website for Bloomie that showcases handmade bouquets, lets customers add products to a cart, and hands the order to WhatsApp Business for confirmation. Include a private admin area so one business owner can add and update products without editing code.

## Current Implementation Status

- The mobile storefront, four-product catalog, persistent cart, and prefilled WhatsApp order handoff are implemented locally.
- The admin interface and Supabase schema/policies are implemented, but product management stays disabled until the owner configures a Supabase project, adds the authorized admin account, and provides local/Vercel environment settings.
- Responsive WebP copies of the supplied photos and logo are generated under `public/`; the original images remain unchanged.
- The production build passes. Browser visual verification was skipped, and Vercel deployment has not been configured.
- Remaining launch details are listed in Section 10.

## 2. What Is In The Workspace

- `Logo.jpeg`: Bloomie wordmark on a light ivory background with floral artwork, mauve lettering, and gold geometric details.
- Four bouquet photos, currently named `Rs600.jpeg`, `Rs1200 (1).jpeg`, `Rs1200 (2).jpeg`, and `Rs1500 (1).jpeg`. These are the four initial products and the filenames indicate their LKR prices.
- The portrait-oriented photos show the actual handmade products, but use different backgrounds, lighting, and settings. The site should favor these genuine images over generic stock photography. Before launch, gather clean, consistently lit product photos where possible.

Bloomie sells handmade bouquets. Suggested names and short descriptions are included in Section 11 for the owner to approve or adjust before publishing.

## 3. Recommended Creative Direction

**Direction: Bloomie, in full bloom.** Build a warm, polished boutique identity around the real bouquets and the delight of gifting. The site should feel personal and crafted, not like a generic flower-shop template.

- Use the existing logo as a reference for the brand's floral, soft, celebratory character.
- Use pink as an accent, not as the only color. Pair a restrained rose pink with warm ivory, deep berry or mauve, and a quiet botanical green; use the bouquet colors as lively image-led accents.
- Give product photography the strongest visual role. Use intentional crops, consistent image ratios, and generous breathing room without cropping important bouquet details.
- Pair an expressive display face for a few headings with a highly readable body face. Keep text concise and product-focused.
- Add small, purposeful transitions and a gentle floral detail only where it supports the product. Avoid excessive petals, decorative gradients, generic icon rows, and motion that gets in the way.
- Treat the logo's square ivory artwork as an asset, not necessarily as the website's entire color or layout system. A transparent or horizontal logo variant would be useful if the owner has one.

## 4. Customer-Facing Website

### Main pages and sections

1. **Home**
   - Compact navigation with Bloomie identity and a clear Shop / Browse Bouquets action.
   - A distinctive first screen led by a real Bloomie bouquet photo, a short brand message, and one primary action to browse bouquets.
   - A small selection of featured or popular products.
   - A brief explanation that Bloomie makes handmade bouquets.
   - Occasion browsing or prompts for birthdays, weddings, proposals, and other celebrations.
   - Customer reviews or social proof only when real material is available.
   - A practical footer with contact, social links, delivery information, and business details.

2. **Shop / Catalog**
   - Browse the four launch bouquets; keep the catalog simple until it grows enough to need categories or filters.
   - Product tiles showing a clear photo, owner-approved name, fixed LKR price, and an Add to cart action.
   - Keep search and sorting out of the first release unless the catalog grows enough to need them.

3. **Product detail**
   - Larger product photos, name, accurate description, fixed LKR price, and availability.
   - An Add to cart action, plus delivery and customization details where relevant.
   - Related products only if there are enough items to make the suggestions meaningful.

4. **About Bloomie**
   - A short, genuine story about the maker and the products. Use the owner's own words and photographs rather than invented brand claims.

5. **Contact / Ordering information**
   - The WhatsApp Business contact and any additional phone or social contact the owner wants displayed.
   - State that home delivery is available and direct customers to confirm delivery details in WhatsApp. Do not list a delivery area on the site.

6. **Cart and order handoff**
   - Let customers review the products, change quantities, and remove items before ordering.
   - Show each item price, quantity, and the LKR subtotal/total clearly.
   - On Order via WhatsApp, open WhatsApp Business with a prefilled message containing product names, quantities, prices, and the order total, plus prompts for the customer's name, phone, and delivery address.
   - The customer reviews the details and manually taps Send in WhatsApp. The website does not send a message or place a confirmed order automatically.

### Mobile-first behavior

- Design for a narrow phone screen first, then expand for tablet and desktop.
- Keep navigation, product photos, prices, cart access, and the order action easy to reach with a thumb.
- Use readable type, comfortable tap targets, fast-loading responsive images, and avoid horizontal scrolling.
- Check the menu, catalog, product details, and enquiry/order flow at common phone widths as well as desktop sizes.

## 5. Product Management Admin

A password-protected admin area should let the owner manage the catalog from a phone or computer.

### Product fields to support

- Product name and URL-friendly identifier.
- Short and full description.
- One or more product photos, with a chosen cover image.
- Fixed product price in LKR.
- Category/occasion, if useful.
- Options such as size, color, or personalization only if the owner offers them.
- Availability state: visible, hidden, or sold out.
- Optional featured status and display order.
- Optional estimated preparation time and inventory/stock count, if the owner wants to manage these.

### Admin tasks

- Sign in and sign out securely.
- View products and their status.
- Add, edit, publish/unpublish, and remove products, with a confirmation before destructive actions.
- Upload, replace, reorder, and remove product photos, with useful validation and progress/error feedback.
- Preview the public-facing product before publishing.
- Update a small set of business contact/order details, if appropriate for the chosen implementation.

The owner should not need to touch code to perform routine catalog updates. There will be one admin account initially. Set up its username and password through a private, secure setup process when the app is implemented; do not put credentials in frontend source code, the repository, or this plan, and do not send passwords in chat. Use a reputable authentication provider or a correctly implemented server-side authentication system with hashed passwords and protected sessions.

## 6. Ordering Approach

**Confirmed first release:** a cart-to-WhatsApp order handoff. Customers add one or more bouquets, adjust quantities, review the LKR total, then click Order via WhatsApp. The site opens a prefilled WhatsApp Business message with the itemized order and prompts for customer and delivery details. The customer checks the message and taps Send; the owner confirms availability, delivery fee, address, and payment directly with them.

A WhatsApp link requires the business number in international format, including Sri Lanka's country code (+94), and without spaces or punctuation in the link. The supplied contact `0772170750` becomes `94772170750` in a `wa.me` link. This approach does not require online payment or store customer details on the website. A full checkout can be considered later only if the business needs on-site payment and order management.

Make clear that sending a WhatsApp order request is not an automatic payment or confirmed delivery booking. The owner confirms the order and delivery details in WhatsApp.

## 7. Technical Plan and Security Recommendation

**Recommended setup:** Next.js hosted on Vercel, with Supabase for the product database, admin authentication, and product-image storage. Vercel is the owner's chosen hosting direction. Supabase keeps the small catalog manageable without building and maintaining a separate custom server. The site does not need to store customer orders or addresses for the WhatsApp handoff.

Recommended security boundaries:

- Use Supabase Auth for one owner account, disable public sign-up, and require authentication for every admin action. A private invite/setup is safer than a shared default login. Use a strong unique password and enable multi-factor authentication if available.
- Supabase Auth uses an email address with a password by default. Use the owner's admin email as the login identifier unless a username-only login is specifically required; do not implement a homemade password system just to avoid using an email identifier.
- Enable Row Level Security on every database table. Public visitors should only be able to read published product fields; only the authenticated owner should be able to create, edit, publish, or delete products.
- Keep image storage private to writes by the owner; allow public reads only for product images intended for the storefront.
- Never expose a Supabase service-role/secret key in browser code. Store server secrets in Vercel's environment-variable settings, not in source control; use the least-privileged public client for storefront reads with database policies in place.
- Validate product fields, price values, file type, and image size on upload. Keep admin routes out of search results and protect them with server-validated sessions, not only hidden links or client-side checks.
- The WhatsApp handoff opens a prefilled message; it does not persist the customer's address or create an order record in the site database.

Confirm Vercel and Supabase plan limits, image-storage capacity, backup availability, and any ongoing costs before launch. The exact tiers and pricing can change. Keep the product-image originals separately backed up.

## 8. Quality, Accessibility, and Discoverability

- Use semantic page structure, keyboard-accessible navigation and controls, visible focus states, and descriptive alternative text for meaningful product images.
- Maintain sufficient text contrast and honor reduced-motion preferences.
- Create optimized web-size copies of the four product photos and logo while keeping the original files unchanged. Use responsive image sizes and appropriate crops without cutting off important bouquet details; do not substitute generated flowers for the real products.
- Add page titles, descriptions, social sharing metadata, and clear product names. Add local business details only when accurate and approved.
- Include an appropriate privacy notice if collecting customer information through a form, analytics, or checkout.
- Ensure admin pages are excluded from search indexing and public product data cannot be changed without authentication.

## 9. Suggested Delivery Phases

1. **Confirm remaining business content**: suggested product names/descriptions are in place; confirm how delivery fees and preparation time are handled in WhatsApp.
2. **Shape the catalog and visual direction**: initial catalog and visual direction are implemented from the supplied images; improve photography when new originals are available.
3. **Build the public storefront**: implemented locally with responsive home, catalog, cart, WhatsApp ordering, and metadata.
4. **Build product administration**: admin UI and Supabase schema/policies are implemented; connect and verify the owner's private Supabase project before use.
5. **Verify and launch**: production build passes. Complete browser/device review, verify Supabase policies and owner product updates, configure Vercel, then deploy and document routine admin tasks.
6. **Optional later phase**: online payments, order tracking, promotions, or analytics only if they solve a real business need. The cart and WhatsApp handoff are part of the first release.

## 10. Questions To Answer Before Building

### Confirmed Requirements

- Products are handmade bouquets.
- Four products to start, with fixed prices in LKR; current image filenames indicate Rs600, Rs1200, Rs1200, and Rs1500.
- Customers add products to a cart and submit the itemized order through a prefilled WhatsApp Business message to `0772170750`.
- Instagram (`bloom_ie26`), TikTok (`@bloomie406`), and the supplied Facebook share URL are connected in the footer.
- Bloomie delivers to customer addresses.
- Do not publish a delivery-area list on the site; confirm delivery details directly with customers in WhatsApp.
- Birthday, wedding, proposal, and celebration gifting are key occasions to feature.
- One admin will manage products.

### Still Needed Before Launch

1. Approve or adjust the suggested product names and descriptions in Section 11.
2. Decide whether delivery has a fixed fee or is confirmed per order; the website will not show a delivery-area list.
3. Confirm the preparation-time wording and what information the WhatsApp order template should request (recommended: customer name, contact number, delivery address, and delivery note).
4. Choose the private admin login email. Set the password directly through the authentication provider during setup; do not send it in chat or commit it to the project.

### Helpful for a More Distinctive Result

5. What is the story behind Bloomie, and what should customers remember about it?
6. Does Bloomie have real customer reviews, social accounts, or other content to feature?
7. Is there a transparent or horizontal logo variant, or any brand guidance beyond the current logo?

## 11. Suggestions Before Launch

- Take a consistent set of product photos: one clean hero/cover angle per bouquet, a close-up showing craft detail, and a scale/context photo. Use soft daylight and a plain background so the products remain the focus.
- Four products are enough for the first release. Suggested customer-facing names and descriptions, based on the photos, are:
  - `Rs600.jpeg` — **Crimson Rose Bouquet**: Handmade red roses wrapped in ivory paper with gold details.
  - `Rs1200 (1).jpeg` — **Blue Daydream Bouquet**: Handmade blue and pale-blue blooms with green accents and gold-edged wrapping.
  - `Rs1200 (2).jpeg` — **Blush Celebration Bouquet**: A full, bright pink, blush, and ivory handmade bouquet.
  - `Rs1500 (1).jpeg` — **Ruby & Ivory Bouquet**: A red-and-white handmade arrangement with bold lily-style blooms and green accents.
- These descriptions are visual drafts, not verified material or flower-species claims; have the owner approve them before publishing.
- Feature birthdays, weddings, proposals, and celebrations as gifting occasions. Keep delivery-area details off the public site and confirm delivery availability and fees in WhatsApp.
- Prepare web-optimized copies of the supplied photos and logo in appropriate responsive sizes. Preserve the originals and avoid cropping key product details or altering the logo artwork.
- Ask permission before publishing customer faces, private messages, or review names/photos.
- Decide how often availability is updated. Keep sold-out items from being added to the cart.
- Keep the first release focused: compelling product imagery, clear fixed prices, a reliable cart, and a simple WhatsApp order handoff will do more than a crowded feature list.
