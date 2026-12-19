# QADAM · قدم: Handmade Footwear, Lahore

A premium e-commerce storefront for **Qadam**, a fictional handmade-shoe brand from Lahore. Built for **CS439 Cloud Computing, Assignment 2**: the site is developed and deployed on AWS.

> *Qadam* means **"step"** in Urdu. Tagline: *Every step, a signature.*

## Features
- **Homepage**: editorial hero, featured collection, brand story, craft process
- **Catalogue**: 6 products with images, descriptions and prices (PKR), filtered by category (Formal / Casual / Boots)
- **Product page**: image gallery, EU size selector (sold-out sizes disabled), quantity, details accordion
- **Bag**: slide-out drawer and full cart page (update quantity, remove items, free-delivery progress bar)
- **Checkout**: validated form (Pakistani mobile format) with simulated *Cash on Delivery* or *Card* payment
- **Order confirmation**: order ID, estimated delivery date and itemised summary
- Responsive layout (desktop, tablet, mobile), scroll animations, self-hosted fonts

## Tech
Plain **HTML5, CSS3 and vanilla JavaScript**. No framework and no build step. The cart is stored in the browser's `localStorage`. As the assignment allows, there is no database or real payment.

```
qadam/
├── index.html          Homepage
├── shop.html           Catalogue
├── product.html        Product detail (?id=...)
├── cart.html           Bag
├── checkout.html       Checkout
├── confirmation.html   Order confirmation
├── css/style.css
├── js/config.js        ← IMAGE_BASE_URL (switch to S3 here)
├── js/products.js      Product data
├── js/app.js           Cart, pages, checkout logic
├── fonts/              Fraunces, Manrope, Noto Nastaliq Urdu (self-hosted, OFL)
└── images/             Product images (upload these to S3)
```

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy on AWS EC2 (Ubuntu + Apache)
```bash
sudo apt update && sudo apt install apache2 git -y
cd /tmp && git clone https://github.com/Saif-Hashmi/Qadam-Store.git
sudo rm -rf /var/www/html/*
sudo cp -r /tmp/Qadam-Store/* /var/www/html/
sudo systemctl restart apache2
# open http://<EC2-public-IP>
```

## Serve images from Amazon S3
1. Create a bucket (for example `qadam-store-assets`) in **ap-south-1 (Mumbai)**.
2. Upload the `images/` folder.
3. Allow public read on `images/*` with a bucket policy.
4. In `js/config.js`, set:
   ```js
   const IMAGE_BASE_URL = "https://qadam-store-assets.s3.ap-south-1.amazonaws.com/images/";
   ```
After this, every product, hero and craft image loads from S3.

## Images
Product, hero and craft photos are from [Unsplash](https://unsplash.com) and are free to use under the [Unsplash License](https://unsplash.com/license). Each file is cropped to the size the layout expects: **1200×1500** (4:5) for products and `craft.jpg`, and **1800×1400** for `hero.jpg`. To use your own photos, keep the **same file names** and sizes.

| File | Unsplash photo |
|---|---|
| badshahi-oxford.jpg | [2nST4hbvTkc](https://unsplash.com/photos/2nST4hbvTkc) |
| badshahi-oxford-2.jpg | [-sqLfB5b-c8](https://unsplash.com/photos/-sqLfB5b-c8) |
| anarkali-loafer.jpg | [LkuH3Txi_gs](https://unsplash.com/photos/LkuH3Txi_gs) |
| anarkali-loafer-2.jpg | [Cpip61Lp28Q](https://unsplash.com/photos/Cpip61Lp28Q) |
| ravi-chelsea.jpg | [miNo_SFAcws](https://unsplash.com/photos/miNo_SFAcws) |
| ravi-chelsea-2.jpg | [ju-B5nlGXzE](https://unsplash.com/photos/ju-B5nlGXzE) |
| shalimar-monk.jpg, hero.jpg | [erHlzWCN6zQ](https://unsplash.com/photos/erHlzWCN6zQ) |
| shalimar-monk-2.jpg | [WlB8TsI_th0](https://unsplash.com/photos/WlB8TsI_th0) |
| mallroad-sneaker.jpg | [oX5pCZd7ua8](https://unsplash.com/photos/oX5pCZd7ua8) |
| mallroad-sneaker-2.jpg | [uIWfpSURyeM](https://unsplash.com/photos/uIWfpSURyeM) |
| walledcity-derby.jpg | [L_M6oxGOG9o](https://unsplash.com/photos/L_M6oxGOG9o) |
| walledcity-derby-2.jpg | [6V-vJpPzvh8](https://unsplash.com/photos/6V-vJpPzvh8) |
| craft.jpg | [XWb9XxtMucY](https://unsplash.com/photos/XWb9XxtMucY) |

## Changelog

### December 2026: polish and performance pass
**Images**
- Replaced the 14 illustrated placeholders in `images/` with real Unsplash photos, using the same file names (see [Images](#images)).
- Renamed two product colours to match their new photos: Shalimar Double Monk is now *Chestnut Calf* (was Oxblood), and Ravi Chelsea Boot is now *Tobacco Suede* (was Chocolate Suede).

**Performance (lag when scrolling and hovering)**
- Removed the full-screen SVG grain overlay (`body::after`). The browser repainted it on every scroll and hover, and it was the main cause of the lag.
- Removed `backdrop-filter: blur` from the sticky header, which now has a near-solid background.
- The homepage header's dark/light switch now uses an `IntersectionObserver` instead of a scroll listener that measured the page every frame.
- Shortened the product-card hover animation and animate only `opacity` and `transform`.
- Replaced `transition: all` on filter chips and size buttons with only the properties that change.
- Removed the CSS `filter` from the hero image.
- Product-card images decode asynchronously (`decoding="async"`).

**Layout and text fixes**
- Hero headline: the letters "y", "p" and "g" in *Every step, a signature.* are no longer clipped at the bottom.
- Story section: the Urdu word قدم no longer overlaps "The Qadam workshop, Lahore" below it. The empty-bag message got the same spacing.
- Product cards: the *Quick view & add* button used to hang below each card and cover the next row. It is now wrapped in `.card-visual`, so it stays inside the photo and slides up on hover.
- Product cards: the "Nº 01" labels now have a light background, so they can be read on dark photos.
- Removed the large decorative Urdu watermarks behind the homepage hero and the red "Take your next step" banner.

**Checked:** every page at desktop, tablet and phone widths, with a script that flags overlapping or clipped text.

---
University project for CS439 Cloud Computing, UMT. Demo store: no real orders or payments.
