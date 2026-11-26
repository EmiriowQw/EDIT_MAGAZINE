# Demonstration assets

The storefront uses Unsplash stock photography and three original generated campaign scenes to illustrate the demonstration assortment. Use owner-approved product and campaign photography before launch.

## 2026 editorial campaign

All three scenes were made with the built-in ImageGen tool and encoded as responsive source WebP files. The campaign and lookbook represent styling ideas. Product cards and galleries label the campaign frames and retain the separate demo product photos.

| WebP in `public/images/` | ImageGen brief                                                                                                                                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `winter-blue.webp`       | Photoreal fashion editorial, landscape 3:2. Central Asian woman in motion in a powder-blue belted wool coat, cream knit and black trousers. Warm limestone curves in a Bishkek-inspired courtyard, directional late-afternoon sunlight, fine film grain and deep shadow on the left. |
| `city-layers.webp`       | Photoreal fashion editorial, landscape 3:2. East Asian woman turning mid-stride in a caramel bomber, sleeveless off-white top and medium-wash straight jeans. Sand-colored concrete station, warm muted sun, cocoa shadows and right-central framing.                                |
| `red-evening.webp`       | Photoreal fashion editorial, landscape 3:2. Woman stepping through an espresso-colored gallery in a sleeveless oxblood dress with a flowing full skirt. Directional window light, diagonal movement and realistic fabric texture.                                                    |

The three briefs call for a single scene without visible logos, text, collage or watermarks.

## Stock product and category images

| Local asset     | Source                                                       |
| --------------- | ------------------------------------------------------------ |
| campaign.jpg    | https://images.unsplash.com/photo-1539109136881-3be0616acf4b |
| dress.jpg       | https://images.unsplash.com/photo-1539008835657-9e8e9680c956 |
| blazer.jpg      | https://images.unsplash.com/photo-1594633312681-425c7b97ccd1 |
| knit.jpg        | https://images.unsplash.com/photo-1434389677669-e08b4cac3105 |
| bag.jpg         | https://images.unsplash.com/photo-1548036328-c9fa89d128fa    |
| dress-black.jpg | https://images.unsplash.com/photo-1595777457583-95e059d581b8 |
| shirt.jpg       | https://images.unsplash.com/photo-1598554747436-c9293d6a588f |
| jacket.jpg      | https://images.unsplash.com/photo-1591047139829-d91aecb6caea |
| detail.jpg      | https://images.unsplash.com/photo-1551028719-00167b16eac5    |

Filenames retain the initial asset brief, while accurate captions describe the actual photograph. For example `blazer.jpg` depicts powder-coloured trousers, and `dress-black.jpg` depicts a red dress. Fonts are Cormorant Garamond and Manrope from Google Fonts, with Cyrillic coverage and local font-display: swap stylesheets. Their upstream families are available under the SIL Open Font License; see the included font license files.

`scripts/download-assets.mjs` records reproducible image endpoints and downloads the font CSS and local font files. Existing valid images are reused. Normal development and production builds do not invoke this script or require asset-download network access.
