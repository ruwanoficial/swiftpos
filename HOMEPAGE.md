# Ceylonra homepage

The public route in `app/page.js` uses the platform marketing logo if configured. With no custom logo it shows the Ceylonra wordmark. Plans come from `lib/billing-plans.mjs`. The interactive demo in `components/marketing/ShopDemo.js` uses temporary sample stock and resets on reload. It never creates POS transactions.

## Illustration

The built-in image generation tool created the original illustration. The bundled asset is `app/ceylonra-shop.webp`. Keep the static import so unauthenticated visitors receive it through Next.js static assets.

### Final prompt

Create one beautiful isolated editorial illustration, for a premium independent retail brand. Landscape 5:4, pure solid ivory background #faf9f3, entire scene within frame with very narrow clear margin. An atmospheric hand-drawn Sri Lankan neighborhood corner shop with a vivid cobalt blue and ivory striped scalloped awning, two storeys with a small terracotta clay tiled roof and shuttered windows, seen three quarters, a charming shopkeeper behind the counter using a modern point of sale screen, hanging pendant lights, many careful small details of shelves and goods, tiny potted plants, baskets of oranges outside and a classic bright orange three-wheeler tuk tuk parked in the right foreground. Slender curving coconut palm rising on left, two tiny flying birds, a flat orange sun disc, subtle ink hatching under the building. Compact harmonious slightly asymmetric silhouette, restrained negative space, strong readable clear shapes. Authentic vintage graphic travel poster meets contemporary pen and ink architectural sketch. Limited screenprint color palette of intense ultramarine blue #203fbd, ink navy outlines and shadows, warm orange #ff6937 accents, cream highlights. Fine tactile dry brush and fine crosshatching, very skilled, warm, detailed human artistry. No outer frame, no labels, no lettering anywhere except a single tiny hanging OPEN sign. No gradients, no 3D, no mockup.
