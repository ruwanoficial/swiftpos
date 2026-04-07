-- ============================================================
-- CEYLON POS — Demo Product Seed
-- Run this in your Supabase SQL Editor
-- It auto-finds your shop from the database
-- ============================================================

DO $$
DECLARE
  v_shop_id      UUID;
  v_cat_bev      UUID;
  v_cat_food     UUID;
  v_cat_dairy    UUID;
  v_cat_clean    UUID;
  v_cat_care     UUID;
  v_prod         UUID;
BEGIN

  -- ── Find your shop ──────────────────────────────────────────────
  SELECT id INTO v_shop_id FROM shops ORDER BY created_at LIMIT 1;

  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'No shop found. Register your account first.';
  END IF;

  RAISE NOTICE 'Seeding shop: %', v_shop_id;

  -- ── Categories ──────────────────────────────────────────────────
  INSERT INTO categories (shop_id, name, slug, description, sort_order, is_active, show_on_storefront)
  VALUES
    (v_shop_id, 'Beverages',     'beverages',    'Drinks, juices and hot beverages',      1, true, true),
    (v_shop_id, 'Food & Snacks', 'food-snacks',  'Biscuits, bread, rice and daily food',  2, true, true),
    (v_shop_id, 'Dairy & Eggs',  'dairy-eggs',   'Milk, butter, eggs and dairy products', 3, true, true),
    (v_shop_id, 'Cleaning',      'cleaning',     'Detergents and household cleaners',     4, true, true),
    (v_shop_id, 'Personal Care', 'personal-care','Soap, toothpaste, shampoo and hygiene', 5, true, true)
  ON CONFLICT (shop_id, slug) DO NOTHING;

  SELECT id INTO v_cat_bev   FROM categories WHERE shop_id = v_shop_id AND slug = 'beverages';
  SELECT id INTO v_cat_food  FROM categories WHERE shop_id = v_shop_id AND slug = 'food-snacks';
  SELECT id INTO v_cat_dairy FROM categories WHERE shop_id = v_shop_id AND slug = 'dairy-eggs';
  SELECT id INTO v_cat_clean FROM categories WHERE shop_id = v_shop_id AND slug = 'cleaning';
  SELECT id INTO v_cat_care  FROM categories WHERE shop_id = v_shop_id AND slug = 'personal-care';

  -- ── BEVERAGES ───────────────────────────────────────────────────

  -- 1. Coca-Cola 330ml
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, compare_at_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_bev, 'Coca-Cola 330ml Can', 'coca-cola-330ml',
    'Classic Coke in a chilled can',
    'The world''s favourite cola. Ice cold Coca-Cola in a 330ml can. Perfect for any occasion.',
    85.00, 120.00, 135.00, 'BEV-COC-330', '5000112637922', true, 48, 12, 'can', true, true, true, true, 1)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&h=400&fit=crop&auto=format', 'Coca-Cola 330ml Can', true, 0);

  -- 2. Pepsi 400ml Bottle
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_bev, 'Pepsi 400ml Bottle', 'pepsi-400ml',
    'Bold refreshing cola flavour',
    'Pepsi 400ml chilled bottle. Bold taste and refreshing experience for cola lovers.',
    90.00, 130.00, 'BEV-PEP-400', '4902102025591', true, 36, 10, 'bottle', true, true, true, false, 2)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400&h=400&fit=crop&auto=format', 'Pepsi 400ml', true, 0);

  -- 3. Nescafé 3-in-1 Classic Box (10 sachets)
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_bev, 'Nescafé 3-in-1 Classic (10 sachets)', 'nescafe-3in1-10s',
    'Coffee, creamer and sugar in one sachet',
    'Nescafé 3-in-1 Classic instant coffee sachets. Each box contains 10 sachets. Just add hot water for the perfect cup.',
    195.00, 280.00, 'BEV-NES-10S', '4891000100249', true, 60, 20, 'box', true, true, true, true, 3)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=400&fit=crop&auto=format', 'Nescafé 3-in-1', true, 0);

  -- 4. Milo 400g Tin
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, compare_at_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_bev, 'Milo 400g Tin', 'milo-400g',
    'Chocolate malt energy drink powder',
    'Nestlé Milo 400g tin. Rich chocolate malt flavour packed with vitamins and minerals. Perfect for kids and adults.',
    420.00, 590.00, 620.00, 'BEV-MIL-400', '4800361041208', true, 30, 8, 'tin', true, true, true, true, 4)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1606913522145-7f45a40e09c1?w=400&h=400&fit=crop&auto=format', 'Milo 400g', true, 0);

  -- 5. Dilmah Pure Ceylon Tea 100 Bags
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_bev, 'Dilmah Pure Ceylon Tea 100 Bags', 'dilmah-tea-100',
    'Premium Sri Lankan black tea bags',
    'Dilmah Pure Ceylon Tea — 100 individual tea bags. Single origin, garden fresh Ceylon tea. Brew the perfect cup every time.',
    470.00, 650.00, 'BEV-DIL-100', '9312631000048', true, 45, 10, 'box', true, true, true, false, 5)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1544787219-7f47028a3b60?w=400&h=400&fit=crop&auto=format', 'Dilmah Ceylon Tea', true, 0);

  -- ── FOOD & SNACKS ────────────────────────────────────────────────

  -- 6. Maliban Cream Crackers 200g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_food, 'Maliban Cream Crackers 200g', 'maliban-cream-crackers-200g',
    'Light and crispy cream crackers',
    'Maliban Cream Crackers 200g. Sri Lanka''s favourite cracker — light, crispy and delicious. Perfect with cheese, jam or butter.',
    138.00, 195.00, 'FOOD-MAL-200', '4798001160044', true, 80, 20, 'pack', true, true, true, false, 1)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop&auto=format', 'Cream Crackers', true, 0);

  -- 7. Oreo Original Cookies 137g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, compare_at_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_food, 'Oreo Original Cookies 137g', 'oreo-original-137g',
    'Crunchy chocolate sandwich cookies',
    'OREO Original 137g. The world''s best selling cookie — crunchy chocolate wafers with sweet cream filling. Twist, lick, dunk!',
    198.00, 280.00, 295.00, 'FOOD-ORE-137', '7622300000968', true, 55, 15, 'pack', true, true, true, true, 2)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1590080877344-603b35424e5a?w=400&h=400&fit=crop&auto=format', 'Oreo Cookies', true, 0);

  -- 8. Samba Rice 5kg
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_food, 'Samba Rice 5kg', 'samba-rice-5kg',
    'Premium Sri Lankan short grain rice',
    'Samba rice 5kg — Sri Lanka''s most popular short grain white rice. Ideal for rice and curry. Soft, fluffy and fragrant when cooked.',
    1100.00, 1450.00, 'FOOD-SAM-5KG', '4798001820015', true, 25, 5, 'bag', true, true, true, false, 3)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop&auto=format', 'Samba Rice 5kg', true, 0);

  -- 9. Magic Milk White Bread 400g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_food, 'Magic White Bread 400g', 'magic-white-bread-400g',
    'Soft and fresh sliced white bread',
    'Magic White Bread 400g — soft, fluffy sliced bread freshly baked. Great for sandwiches, toast and everyday meals.',
    158.00, 220.00, 'FOOD-MAG-400', '4798002010015', true, 20, 5, 'loaf', true, true, true, false, 4)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1549931319-a545dcf3bc7b?w=400&h=400&fit=crop&auto=format', 'White Bread', true, 0);

  -- 10. Keells Chicken Sausages 500g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_food, 'Keells Chicken Sausages 500g', 'keells-chicken-sausages-500g',
    'Juicy fresh chicken sausages',
    'Keells Chicken Sausages 500g — made from 100% fresh chicken. Perfect for breakfast, BBQ or quick meals. Keep refrigerated.',
    490.00, 680.00, 'FOOD-KEL-500', '4798003240058', true, 18, 5, 'pack', true, true, true, false, 5)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1617053343772-62a8cdab4f81?w=400&h=400&fit=crop&auto=format', 'Chicken Sausages', true, 0);

  -- ── DAIRY & EGGS ─────────────────────────────────────────────────

  -- 11. Highland Full Cream Milk 1L
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, compare_at_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_dairy, 'Highland Full Cream Milk 1L', 'highland-milk-1l',
    'Fresh full cream pasteurised milk',
    'Highland Full Cream Milk 1L — pasteurised and homogenised for maximum freshness. Rich, creamy taste. Perfect for drinking, cooking and baking.',
    355.00, 490.00, 510.00, 'DAI-HIG-1L', '4798002110012', true, 40, 10, 'carton', true, true, true, true, 1)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop&auto=format', 'Highland Milk 1L', true, 0);

  -- 12. Anchor Unsalted Butter 250g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_dairy, 'Anchor Unsalted Butter 250g', 'anchor-butter-250g',
    'Pure New Zealand unsalted butter',
    'Anchor Unsalted Butter 250g — made from the cream of New Zealand grass-fed cows. Rich flavour, ideal for baking, cooking and spreading.',
    650.00, 895.00, 'DAI-ANC-250', '9300675019143', true, 22, 6, 'block', true, true, true, false, 2)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=400&fit=crop&auto=format', 'Anchor Butter 250g', true, 0);

  -- 13. Farm Fresh Eggs 10 pack
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_dairy, 'Farm Fresh Eggs (10 pack)', 'farm-fresh-eggs-10',
    'Fresh large grade A eggs',
    'Farm Fresh Grade A Eggs — pack of 10 large eggs. Sourced from free-range hens. Rich yellow yolk, perfect for all cooking.',
    295.00, 380.00, 'DAI-EGG-10', '4798004010108', true, 35, 10, 'pack', true, true, true, false, 3)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=400&fit=crop&auto=format', 'Farm Fresh Eggs 10 pack', true, 0);

  -- 14. Kotmale Set Curd 400g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_dairy, 'Kotmale Set Curd 400g', 'kotmale-set-curd-400g',
    'Thick and creamy traditional Sri Lankan curd',
    'Kotmale Set Curd 400g — traditional Sri Lankan-style thick buffalo curd. Smooth, tangy and creamy. Best enjoyed with treacle.',
    135.00, 190.00, 'DAI-KOT-400', '4798005010401', true, 28, 8, 'cup', true, true, true, true, 4)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1488477181228-56d36c5e17e9?w=400&h=400&fit=crop&auto=format', 'Set Curd 400g', true, 0);

  -- ── CLEANING ─────────────────────────────────────────────────────

  -- 15. Surf Excel 1kg
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, compare_at_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_clean, 'Surf Excel 1kg', 'surf-excel-1kg',
    'Powerful laundry detergent powder',
    'Surf Excel 1kg — tough on stains, gentle on clothes. Advanced cleaning formula removes even the toughest stains in one wash.',
    490.00, 680.00, 720.00, 'CLN-SRF-1KG', '8901030015527', true, 42, 10, 'pack', true, true, true, false, 1)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1584305574647-0f895a9b7f91?w=400&h=400&fit=crop&auto=format', 'Surf Excel 1kg', true, 0);

  -- 16. Sunlight Dishwash Paste 400g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_clean, 'Sunlight Dishwash Paste 400g', 'sunlight-dishwash-400g',
    'Cuts through grease with lemon fresh scent',
    'Sunlight Dishwash Paste 400g — powerful grease-cutting formula with refreshing lemon fragrance. Leaves dishes sparkling clean.',
    140.00, 195.00, 'CLN-SUN-400', '6001087285155', true, 55, 15, 'tub', true, true, true, false, 2)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1528740561384-f3c73b8be3e6?w=400&h=400&fit=crop&auto=format', 'Sunlight Dishwash', true, 0);

  -- 17. Baygon Multi-Insect Spray 300ml
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_clean, 'Baygon Multi-Insect Spray 300ml', 'baygon-spray-300ml',
    'Kills mosquitoes, flies and cockroaches',
    'Baygon Multi-Insect Spray 300ml — fast-acting formula kills mosquitoes, flies, cockroaches and other insects on contact. Long-lasting protection.',
    320.00, 450.00, 'CLN-BAY-300', '4897045000163', true, 30, 8, 'can', true, true, true, false, 3)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop&auto=format', 'Baygon Spray', true, 0);

  -- ── PERSONAL CARE ────────────────────────────────────────────────

  -- 18. Lifebuoy Total 10 Soap (3 pack)
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_care, 'Lifebuoy Total 10 Soap 3-pack', 'lifebuoy-soap-3pack',
    'Antibacterial soap — 3 bars',
    'Lifebuoy Total 10 Antibacterial Soap — pack of 3 bars (100g each). Provides 10 germ protection benefits. Keeps family safe and clean.',
    205.00, 285.00, 'CARE-LIF-3PK', '8901030017521', true, 60, 15, 'pack', true, true, true, false, 1)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&auto=format', 'Lifebuoy Soap 3-pack', true, 0);

  -- 19. Colgate Total Toothpaste 175g
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, compare_at_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_care, 'Colgate Total Toothpaste 175g', 'colgate-total-175g',
    '12-hour protection for the whole mouth',
    'Colgate Total Toothpaste 175g — 12-hour antibacterial protection. Fights cavities, plaque, gum disease and bad breath. Recommended by dentists.',
    255.00, 350.00, 370.00, 'CARE-COL-175', '6007699000026', true, 45, 12, 'tube', true, true, true, true, 2)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1564121211835-dc37ab7f52d9?w=400&h=400&fit=crop&auto=format', 'Colgate Toothpaste 175g', true, 0);

  -- 20. Dettol Hand Sanitizer 50ml
  INSERT INTO products (shop_id, category_id, name, slug, short_description, description, cost_price, selling_price, sku, barcode, track_stock, stock_quantity, low_stock_threshold, unit, is_active, show_on_pos, show_on_storefront, is_featured, sort_order)
  VALUES (v_shop_id, v_cat_care, 'Dettol Hand Sanitizer 50ml', 'dettol-sanitizer-50ml',
    'Kills 99.9% of germs — no water needed',
    'Dettol Instant Hand Sanitizer 50ml — kills 99.9% of bacteria and viruses without water. Pocket-sized for on-the-go protection. Non-sticky formula.',
    200.00, 285.00, 'CARE-DET-50', '6281006471534', true, 75, 20, 'bottle', true, true, true, true, 3)
  RETURNING id INTO v_prod;
  INSERT INTO product_images (product_id, shop_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod, v_shop_id, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop&auto=format', 'Dettol Sanitizer 50ml', true, 0);

  -- ── Summary ──────────────────────────────────────────────────────
  RAISE NOTICE '✓ 5 categories created';
  RAISE NOTICE '✓ 20 products created with images';
  RAISE NOTICE '✓ Done! Open your POS or Products page to see them.';

END $$;
