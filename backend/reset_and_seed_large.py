"""
Script to reset (clear) all data from the database and seed it with 100+ products,
complete with categories, brands, variants, and demo accounts.
Run with: python reset_and_seed_large.py
"""
import os
import django
import random
from decimal import Decimal
from datetime import timedelta
from django.utils import timezone
from django.utils.text import slugify

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from authentication.models import Address, Profile
from products.models import Category, Brand, Product, ProductVariant, InventoryLog
from reviews.models import Review
from orders.models import Coupon, Order, OrderItem
from recommendation.models import UserInteraction

User = get_user_model()

def reset_and_seed():
    print("WARNING: This will clear the entire database. Starting reset...")

    # 1. Clear database
    UserInteraction.objects.all().delete()
    Review.objects.all().delete()
    OrderItem.objects.all().delete()
    Order.objects.all().delete()
    Coupon.objects.all().delete()
    InventoryLog.objects.all().delete()
    ProductVariant.objects.all().delete()
    Product.objects.all().delete()
    Brand.objects.all().delete()
    Category.objects.all().delete()
    Address.objects.all().delete()
    Profile.objects.all().delete()
    
    # Delete non-admin/staff users but keep a clean slate
    User.objects.all().delete()
    print("Database cleared successfully. Starting seed...")

    # 2. Seed Users
    admin = User.objects.create(
        email='admin@ecommerce.com',
        username='admin',
        first_name='Shop',
        last_name='Admin',
        user_type='ADMIN',
        is_staff=True,
        is_superuser=True,
        email_verified=True
    )
    admin.set_password('admin123')
    admin.save()
    print("Created Admin User: admin@ecommerce.com / admin123")

    customer = User.objects.create(
        email='customer@ecommerce.com',
        username='customer',
        first_name='John',
        last_name='Doe',
        user_type='CUSTOMER',
        email_verified=True
    )
    customer.set_password('customer123')
    customer.save()
    print("Created Customer User: customer@ecommerce.com / customer123")

    # Create Address
    address = Address.objects.create(
        user=customer,
        title='Home Address',
        street_address='100 Feet Road, Indiranagar',
        city='Bengaluru',
        state='Karnataka',
        postal_code='560038',
        country='India',
        is_default=True
    )

    # 3. Categories
    categories_data = [
        {'name': 'Electronics', 'description': 'Smartphones, laptops, headphones, smartwatches, and state of the art gadgets.'},
        {'name': 'Fashion', 'description': 'Premium clothing, shoes, jackets, and accessories.'},
        {'name': 'Home & Kitchen', 'description': 'Dinnerware, purifiers, smart lamps, coffee makers, and decor.'},
        {'name': 'Sports', 'description': 'Yoga mats, fitness trackers, dumbbells, and outdoor equipment.'},
        {'name': 'Books', 'description': 'Best-selling paperbacks, hardcovers, self-help books, and e-books.'},
    ]
    
    cat_objs = {}
    for c in categories_data:
        cat = Category.objects.create(name=c['name'], description=c['description'])
        cat_objs[c['name']] = cat

    # 4. Brands
    brands_data = [
        # Electronics
        {'name': 'Apple', 'description': 'Premium personal electronics and smartphones.'},
        {'name': 'Samsung', 'description': 'Innovative home appliances and mobile tech.'},
        {'name': 'Sony', 'description': 'Industry leading sound, display, and camera gear.'},
        {'name': 'TechNova', 'description': 'Affordable modern personal electronics.'},
        # Fashion
        {'name': 'Nike', 'description': 'Athletic clothing, footwear, and equipment.'},
        {'name': 'Adidas', 'description': 'Classic sports lifestyle apparel.'},
        {'name': 'Puma', 'description': 'Dynamic and lifestyle performance gear.'},
        {'name': 'UrbanStyle', 'description': 'Modern and minimalist daywear fashion.'},
        # Home & Kitchen
        {'name': 'HomeBliss', 'description': 'Aesthetic and functional home decor.'},
        {'name': 'Philips', 'description': 'Lighting, domestic appliances, and lifestyle technology.'},
        # Sports
        {'name': 'FitPeak', 'description': 'High-performance gym accessories and gear.'},
        {'name': 'Garmin', 'description': 'GPS navigation and wearable fitness trackers.'},
        # Books
        {'name': 'PageCraft', 'description': 'Inspiring print and digital educational reads.'},
    ]

    brand_objs = {}
    for b in brands_data:
        brand = Brand.objects.create(name=b['name'], description=b['description'])
        brand_objs[b['name']] = brand

    # 5. Product Catalog (100+ items)
    products_raw = []

    # --- Category: Electronics (25 products) ---
    electronics_templates = [
        ('iPhone 15 Pro Max', 'Apple', 1199.00, 'Titanium body smartphone with A17 Pro chip and state-of-the-art camera.'),
        ('iPhone 15', 'Apple', 799.00, 'Super Retina XDR display smartphone with A16 Bionic chip and advanced dual camera.'),
        ('MacBook Pro 16', 'Apple', 2499.00, 'High performance laptop with M3 Max processor, Liquid Retina XDR screen, and 32GB RAM.'),
        ('MacBook Air 13', 'Apple', 1099.00, 'Ultra-thin laptop with Apple M2 chip, fanless design, and up to 18 hours battery life.'),
        ('iPad Pro 11', 'Apple', 799.00, 'Supercharged tablet with M2 chip, Liquid Retina display, and Apple Pencil support.'),
        ('Apple Watch Series 9', 'Apple', 399.00, 'Smartwatch with advanced health sensors, crash detection, and double tap gesture.'),
        ('AirPods Pro 2', 'Apple', 249.00, 'Wireless earbuds with active noise cancellation, adaptive transparency, and spatial audio.'),
        ('Galaxy S24 Ultra', 'Samsung', 1299.00, 'Premium Android smartphone with Snapdragon 8 Gen 3, quad camera system, and built-in S-Pen.'),
        ('Galaxy Fold 5', 'Samsung', 1799.00, 'Next-generation folding smartphone with massive 7.6 inch main screen and multitasking power.'),
        ('Galaxy Book 4 Ultra', 'Samsung', 2399.00, 'High-end laptop with Intel Core Ultra processor and NVIDIA RTX 4070 graphics.'),
        ('Galaxy Tab S9 Ultra', 'Samsung', 1199.00, 'Large 14.6 inch AMOLED tablet with S-Pen, IP68 water resistance, and high-performance processor.'),
        ('Galaxy Watch 6 Classic', 'Samsung', 399.00, 'Premium smartwatch with rotating bezel, sleep coaching, and heart monitoring.'),
        ('Galaxy Buds 2 Pro', 'Samsung', 229.00, 'Hi-Fi 24-bit audio earbuds with active noise cancellation and comfortable fit.'),
        ('WH-1000XM5 Headphones', 'Sony', 398.00, 'Premium over-ear noise-cancelling headphones with dual processors and auto-optimiser.'),
        ('WF-1000XM5 Earbuds', 'Sony', 299.00, 'Industry leading noise-cancelling wireless earbuds with exceptional call and sound quality.'),
        ('Sony Alpha 7 IV Camera', 'Sony', 2499.00, 'Full-frame mirrorless camera with 33MP sensor, advanced real-time tracking, and 4K video.'),
        ('Sony HT-A7000 Soundbar', 'Sony', 999.00, '7.1.2 channel Dolby Atmos soundbar with 360 spatial sound mapping tech.'),
        ('ProAudio Wireless Headphones', 'TechNova', 149.00, 'Studio-quality wireless over-ear headphones with 40h battery, active noise cancellation, and comfortable ear pads.'),
        ('UltraSlim 4K Smart TV 55"', 'TechNova', 799.00, 'Smart TV with HDR10+, Dolby Atmos audio, and smart voice assistant integrations.'),
        ('TechNova Smart Ring v1', 'TechNova', 199.00, 'Minimalist titanium smart ring tracking steps, sleep, and heart rate without a screen.'),
        ('TechNova Wireless charger 3-in-1', 'TechNova', 49.00, 'Compact magnetic charging station for smartphone, watch, and wireless earbuds.'),
        ('TechNova Noise-Cancelling Soundbar', 'TechNova', 179.00, 'Compact Bluetooth soundbar with rich bass, clear dialogue enhancement, and multi-connectivity inputs.'),
        ('TechNova Mechanical Keyboard', 'TechNova', 89.00, 'TKL layout mechanical keyboard with hot-swappable brown switches and custom RGB backlighting.'),
        ('TechNova Ergonomic Wireless Mouse', 'TechNova', 39.00, 'Wireless mouse with silent clicking, thumb rest, and custom DPI adjustments.'),
        ('TechNova Portable Projector 1080p', 'TechNova', 299.00, 'Mini projector supporting up to 120 inch display screen with built-in speaker and smart system.'),
    ]
    for name, brand, price, desc in electronics_templates:
        products_raw.append((name, brand, 'Electronics', price, desc))

    # --- Category: Fashion (25 products) ---
    fashion_templates = [
        ('Nike Air Zoom Pegasus', 'Nike', 130.00, 'Breathable athletic running shoes designed for ultimate speed and stamina support.'),
        ('Nike Tech Fleece Jacket', 'Nike', 140.00, 'Premium double-sided fleece jacket providing lightweight thermal control.'),
        ('Nike Dry-Fit T-Shirt', 'Nike', 35.00, 'Classic performance training tee with sweat-wicking properties.'),
        ('Nike Club Fleece Hoodie', 'Nike', 65.00, 'Soft brushed fleece pullover hoodie for daily warmth and casual styling.'),
        ('Nike Multi-Sport Running Shorts', 'Nike', 45.00, 'Lightweight active shorts with built-in liner and back zipper pocket.'),
        ('Nike Air Max 270 Sneakers', 'Nike', 160.00, 'Casual lifestyle sneakers featuring large wrap-around Air unit for maximum cushioning.'),
        ('Nike Elite Cushioned Socks 3-Pack', 'Nike', 20.00, 'Thick athletic socks with arch compression and impact cushioning.'),
        ('Adidas Ultraboost Light', 'Adidas', 190.00, 'Eco-friendly running shoes featuring lightweight Boost cushioning and Primeknit upper.'),
        ('Adidas Essentials 3-Stripes Tracksuit', 'Adidas', 80.00, 'Classic athletic tracksuit jacket and pants set in recycled polyester.'),
        ('Adidas Stan Smith Shoes', 'Adidas', 100.00, 'Iconic clean white leather sneakers with green heel tab trim.'),
        ('Adidas Superlite Training Cap', 'Adidas', 26.00, 'Breathable unstructured cap with Climalite moisture-wicking band.'),
        ('Adidas Rigo Fleece Sweatpants', 'Adidas', 55.00, 'Cosy relaxed fit sweatpants with cuffed ankles and side pockets.'),
        ('Puma Carina Platform Sneakers', 'Puma', 75.00, 'Retro 80s California inspired platform leather sneakers for women.'),
        ('Puma Performance Training Shorts', 'Puma', 30.00, 'Ventilated athletic shorts with elastic waistband and dryCELL tech.'),
        ('Puma Classic Suede Sneakers', 'Puma', 70.00, 'The legendary Puma silhouette featuring soft premium suede upper and classic side stripe.'),
        ('Puma Essentials Logo Tee', 'Puma', 25.00, 'Soft pure cotton everyday casual t-shirt with classic Puma cat logo print.'),
        ('Puma Velocity Nitro 2 Running Shoes', 'Puma', 120.00, 'Advanced cushioned road running shoes featuring nitro foam technology.'),
        ("Men's Classic Slim-Fit Suit", 'UrbanStyle', 299.00, 'Tailored slim-fit two-piece suit in premium wool-blend, coming in navy or charcoal grey.'),
        ("Women's Casual Linen Blazer", 'UrbanStyle', 89.00, 'Lightweight breathable linen blazer perfect for smart-casual wear.'),
        ("Minimalist Leather Wallet", 'UrbanStyle', 45.00, 'Slim bi-fold wallet made from premium full-grain leather with RFID protection.'),
        ("UrbanStyle Daily Canvas Backpack", 'UrbanStyle', 59.00, 'Water-resistant everyday backpack with laptop sleeve and vegan leather trims.'),
        ("UrbanStyle Oversized Cotton Tee", 'UrbanStyle', 28.00, 'Heavyweight organic cotton loose fit tee with clean drop shoulder detailing.'),
        ("UrbanStyle Knit Beanie Cap", 'UrbanStyle', 18.00, 'Soft ribbed-knit acrylic beanie to keep you stylishly warm.'),
        ("UrbanStyle Modern Trench Coat", 'UrbanStyle', 180.00, 'Classic double-breasted trench coat with removable belt and weather resistant outer shell.'),
        ("UrbanStyle Selvedge Denim Jeans", 'UrbanStyle', 110.00, 'Raw Japanese selvedge denim jeans in straight-leg cut.'),
    ]
    for name, brand, price, desc in fashion_templates:
        products_raw.append((name, brand, 'Fashion', price, desc))

    # --- Category: Home & Kitchen (20 products) ---
    home_templates = [
        ('Minimalist 6-Piece Dinnerware Set', 'HomeBliss', 129.00, 'Scandinavian inspired dinnerware set in matte white or black ceramic. Dishwasher safe.'),
        ('Smart Air Purifier with HEPA Filter', 'HomeBliss', 199.00, 'Smart purifier removing 99.97% of allergens and dust. Wi-Fi app-controlled.'),
        ('Organic Cotton Bed Sheets Set', 'HomeBliss', 89.00, '400 thread count organic sateen sheets. Includes flat sheet, fitted sheet, and pillowcases.'),
        ('HomeBliss Soy Wax Scented Candle', 'HomeBliss', 24.00, 'Natural soy wax candle in glass jar with lavender and sandalwood essential oils.'),
        ('Nordic Oak Coffee Table', 'HomeBliss', 249.00, 'Solid white oak coffee table with lower shelf storage and rounded edges.'),
        ('Ceramic Flower Vase Set of 3', 'HomeBliss', 39.00, 'Modern multi-shaped matte clay vases for table centerpieces.'),
        ('HomeBliss Memory Foam Pillow', 'HomeBliss', 49.00, 'Ergonomic contoured memory foam pillow with breathable bamboo cover.'),
        ('Minimalist Floating Shelves Set', 'HomeBliss', 34.00, 'Heavy-duty wall mounted shelves in light pine finish.'),
        ('HomeBliss Velvet Throw Pillow Cover', 'HomeBliss', 19.00, 'Pack of 2 ultra soft velvet cushion covers with invisible zippers.'),
        ('Nordic Desk organizer', 'HomeBliss', 29.00, 'Eco-friendly bamboo desktop storage caddy for office accessories.'),
        ('Philips Premium Airfryer XXL', 'Philips', 299.00, 'Twin TurboStar technology airfryer for crispy, oil-free cooking.'),
        ('Philips Hue Smart Bulb Starter Kit', 'Philips', 149.00, 'Includes 3 smart color-changing LED bulbs and wireless bridge system.'),
        ('Philips Drip Coffee Maker', 'Philips', 69.00, 'Aroma Swirl technology coffee brewer with thermal glass jug.'),
        ('Philips Daily Collection Hand Blender', 'Philips', 39.00, 'Powerful 550W immersion blender with anti-splash blade guard.'),
        ('Philips Wake-up Light Alarm Clock', 'Philips', 119.00, 'Sunrise simulation lamp with natural nature sounds for smooth waking.'),
        ('Philips Sonicare ProtectiveClean 5100', 'Philips', 99.00, 'Electric toothbrush with pressure sensor, 3 modes, and travel case.'),
        ('Philips Fabric Shaver / Lint Remover', 'Philips', 19.00, 'Electric lint remover for sweaters, upholstery, and carpets.'),
        ('Philips Cordless Garment Steamer', 'Philips', 79.00, 'Compact handheld vertical clothes steamer with continuous steam.'),
        ('Philips Premium Citrus Juicer', 'Philips', 34.00, 'Electric press juicer with adjustable pulp selector.'),
        ('Philips Multi-Grooming Kit Series 7000', 'Philips', 65.00, '18-in-1 precision trimmer for face, hair, and body grooming.'),
    ]
    for name, brand, price, desc in home_templates:
        products_raw.append((name, brand, 'Home & Kitchen', price, desc))

    # --- Category: Sports (15 products) ---
    sports_templates = [
        ('Pro Resistance Bands Set (5-Pack)', 'FitPeak', 39.00, 'Heavy duty latex resistance bands in 5 resistance levels. Includes carry bag.'),
        ('Premium Yoga Mat — 6mm Extra Thick', 'FitPeak', 59.00, 'Non-slip eco-friendly TPE yoga mat with alignment lines. Includes strap.'),
        ('FitPeak Rubber Hex Dumbbells Pair (15 lbs)', 'FitPeak', 45.00, 'Solid cast iron dumbbells with heavy duty rubber coating and textured metal handles.'),
        ('FitPeak Insulated Sports Water Bottle', 'FitPeak', 24.00, 'Double-wall stainless steel vacuum bottle keeping drinks cold up to 24 hours.'),
        ('FitPeak Speed Jump Rope', 'FitPeak', 15.00, 'Adjustable wire jump rope with ball bearings for smooth fast rotation.'),
        ('FitPeak Compact Foam Roller', 'FitPeak', 22.00, 'High density foam grid roller for muscle trigger point massage.'),
        ('FitPeak Gym Duffle Bag with Shoe Sleeve', 'FitPeak', 38.00, 'Waterproof gym bag with separate ventilated wet/dry and shoe compartment.'),
        ('FitPeak Adjustable Bench Press', 'FitPeak', 159.00, 'Heavy duty workout bench with flat, incline, and decline angles.'),
        ('FitPeak Ab Wheel Roller', 'FitPeak', 19.00, 'Wide wheel core roller with comfortable knee mat included.'),
        ('Garmin Forerunner 265 smartwatch', 'Garmin', 449.00, 'Running smartwatch featuring AMOLED screen, training metrics, and GPS routing.'),
        ('Garmin Venu 3 Fitness Tracker', 'Garmin', 449.00, 'GPS fitness smartwatch tracking sleep, body battery, and animated on-screen workouts.'),
        ('Garmin Instinct 2 Solar watch', 'Garmin', 399.00, 'Ultra-rugged outdoor watch with solar charging, altimeter, and multi-GNSS tracking.'),
        ('Garmin Edge 540 Cycling Computer', 'Garmin', 349.00, 'Button-controlled bike computer offering targeted coaching, route planner, and live climbs.'),
        ('Garmin HRM-Pro Plus Heart Monitor', 'Garmin', 129.00, 'Chest strap heart rate monitor with dual transmission, running dynamics, and indoor tracking.'),
        ('Garmin Bike Cadence Sensor 2', 'Garmin', 39.00, 'Wireless pedal speed and cadence sensors for active cycling metrics.'),
    ]
    for name, brand, price, desc in sports_templates:
        products_raw.append((name, brand, 'Sports', price, desc))

    # --- Category: Books (15 products) ---
    books_templates = [
        ('Atomic Habits', 'PageCraft', 19.00, 'The #1 NYT bestseller. A revolutionary guide to building good habits and breaking bad ones.'),
        ('The Psychology of Money', 'PageCraft', 16.00, 'Timeless lessons on wealth, greed, and happiness. Explains how people think about money.'),
        ('Deep Work — Cal Newport', 'PageCraft', 18.00, 'Rules for focused success in a distracted world. Explains how to master cognitively demanding tasks.'),
        ('Thinking, Fast and Slow', 'PageCraft', 22.00, 'Nobel laureate Daniel Kahnemans groundbreaking analysis of the two systems driving our thoughts.'),
        ('Zero to One — Peter Thiel', 'PageCraft', 17.00, 'Notes on startups and how to build the future. A guide to creating unique innovations.'),
        ('Start With Why — Simon Sinek', 'PageCraft', 16.00, 'How great leaders inspire everyone to take action, with real-world case studies.'),
        ('Can\'t Hurt Me — David Goggins', 'PageCraft', 24.00, 'Mindset guide showing how to overcome obstacles and unlock potential from a retired Navy SEAL.'),
        ('Clean Code — Robert C. Martin', 'PageCraft', 44.00, 'A handbook of agile software craftsmanship. The ultimate guide to writing cleaner, maintainable code.'),
        ('The Pragmatic Programmer', 'PageCraft', 45.00, 'Classic text on programming career growth, software engineering best practices, and code modularity.'),
        ('Designing Data-Intensive Applications', 'PageCraft', 49.00, 'Deep dive into database engines, scale design, and backend system architecture.'),
        ('Introduction to Algorithms (CLRS)', 'PageCraft', 89.00, 'The standard university textbook on design and analysis of computer algorithms.'),
        ('HTML & CSS design and build websites', 'PageCraft', 29.00, 'Beautifully designed visual guide to learning front-end web markup development.'),
        ('Eloquent JavaScript', 'PageCraft', 34.00, 'Modern introduction to programming, focusing on Javascript, web design, and Node.js backend.'),
        ('The Lean Startup — Eric Ries', 'PageCraft', 19.00, 'How constant innovation creates radically successful businesses under high uncertainty.'),
        ('Good to Great — Jim Collins', 'PageCraft', 21.00, 'Why some companies make the leap and others do not, based on long-term corporate case studies.'),
    ]
    for name, brand, price, desc in books_templates:
        products_raw.append((name, brand, 'Books', price, desc))

    # Seed Products
    seeded_products = []
    print(f"Seeding {len(products_raw)} products...")
    
    # Pre-download mock image file names to use
    img_names = {
        'Electronics': 'electronics_placeholder.jpg',
        'Fashion': 'fashion_placeholder.jpg',
        'Home & Kitchen': 'kitchen_placeholder.jpg',
        'Sports': 'sports_placeholder.jpg',
        'Books': 'books_placeholder.jpg',
    }

    # Ensure files exist in media/products directory for the backend (just strings are fine since the code handles default fallback)
    for name, brand_name, cat_name, price, desc in products_raw:
        cat = cat_objs[cat_name]
        brand = brand_objs[brand_name]
        
        # Add random parameters to generate variations
        is_feat = random.choice([True, False, False, False])
        is_trend = random.choice([True, False, False, False])
        ratings_avg = round(random.uniform(4.1, 4.9), 1)
        ratings_cnt = random.randint(15, 1200)
        stock_cnt = random.randint(10, 300)
        base_price = Decimal(str(price))
        # 10% chance of a discount
        current_price = base_price
        if random.random() < 0.25:
            current_price = round(base_price * Decimal('0.85'), 2)

        prod = Product.objects.create(
            title=name,
            slug=slugify(name) + f"-{random.randint(1000, 9999)}",
            brand=brand,
            category=cat,
            description=desc,
            base_price=base_price,
            current_price=current_price,
            stock=stock_cnt,
            ratings_average=ratings_avg,
            ratings_count=ratings_cnt,
            is_featured=is_feat,
            is_trending=is_trend,
            image=f"products/{img_names.get(cat_name, 'placeholder.jpg')}"
        )
        seeded_products.append(prod)

    print("Products seeded successfully. Seeding variants...")

    # 6. Seed Product Variants for all 100+ items
    def create_variant(product, color, size, sku_suffix, price_override=None, stock=30):
        color_clean = "".join(char for char in str(color) if char.isalnum()).upper() if color else "NONE"
        size_clean = "".join(char for char in str(size) if char.isalnum()).upper() if size else "NONE"
        sku = f"VAR-{product.id}-{color_clean}-{size_clean}"
        ProductVariant.objects.create(
            product=product,
            color=color,
            size=size,
            sku=sku,
            price_override=price_override,
            stock=stock
        )

    for p in seeded_products:
        title_lower = p.title.lower()
        cat_name = p.category.name

        if cat_name == 'Electronics':
            if 'headphone' in title_lower or 'earbud' in title_lower:
                create_variant(p, 'Onyx Black', 'One Size', 'blk-onesize')
                create_variant(p, 'Light Grey', 'One Size', 'gry-onesize')
                create_variant(p, 'Silver', 'One Size', 'slv-onesize')
            elif 'tv' in title_lower:
                create_variant(p, 'Onyx Black', '55"', 'blk-55', price_override=None)
                create_variant(p, 'Onyx Black', '65"', 'blk-65', price_override=p.current_price + 200)
                create_variant(p, 'Onyx Black', '75"', 'blk-75', price_override=p.current_price + 500)
            elif 'iphone' in title_lower or 'galaxy' in title_lower or 'phone' in title_lower:
                for c in ['Titanium Grey', 'Onyx Black', 'Navy Blue']:
                    create_variant(p, c, '256GB', f"{c[:3]}-256", price_override=None)
                    create_variant(p, c, '512GB', f"{c[:3]}-512", price_override=p.current_price + 150)
            elif 'macbook' in title_lower or 'laptop' in title_lower:
                for c in ['Space Gray', 'Silver']:
                    create_variant(p, c, '512GB', f"{c[:3]}-512", price_override=None)
                    create_variant(p, c, '1TB', f"{c[:3]}-1tb", price_override=p.current_price + 200)
            else:
                create_variant(p, 'Charcoal Black', 'Standard', 'std')

        elif cat_name == 'Fashion':
            if 'shoe' in title_lower or 'sneaker' in title_lower or 'stan smith' in title_lower or 'pegasus' in title_lower:
                for c in ['White', 'Black', 'Blue']:
                    for s in ['8', '9', '10', '11']:
                        create_variant(p, c, s, f"{c[:3]}-{s}")
            else:
                colors = ['Black', 'White', 'Heather Grey']
                if 'fleece' in title_lower:
                    colors = ['Black', 'Olive', 'Heather Grey']
                elif 'suit' in title_lower:
                    colors = ['Charcoal', 'Navy Blue']
                for c in colors:
                    for s in ['S', 'M', 'L', 'XL']:
                        create_variant(p, c, s, f"{c[:2]}-{s}")

        elif cat_name == 'Home & Kitchen':
            if 'purifier' in title_lower:
                for c in ['White', 'Charcoal']:
                    create_variant(p, c, 'Standard', f"{c[:3]}-std")
                    create_variant(p, c, 'Pro', f"{c[:3]}-pro", price_override=p.current_price + 100)
            elif 'dinnerware' in title_lower or 'set' in title_lower:
                for c in ['Matte White', 'Matte Black']:
                    create_variant(p, c, '6-Piece', f"{c[:3]}-6pc", price_override=None)
                    create_variant(p, c, '12-Piece', f"{c[:3]}-12pc", price_override=p.current_price + 50)
                    create_variant(p, c, '18-Piece', f"{c[:3]}-18pc", price_override=p.current_price + 110)
            else:
                create_variant(p, 'Default', 'Standard', 'std')

        elif cat_name == 'Sports':
            if 'mat' in title_lower:
                for c in ['Deep Teal', 'Lavender Purple', 'Slate Charcoal']:
                    create_variant(p, c, '6mm', f"{c[:3]}-6mm")
                    create_variant(p, c, '8mm', f"{c[:3]}-8mm", price_override=p.current_price + 12)
            elif 'band' in title_lower or 'dumbbell' in title_lower:
                create_variant(p, 'Standard', 'One Size', 'onesize')
            elif 'watch' in title_lower or 'tracker' in title_lower:
                for c in ['Midnight Black', 'Granite Grey']:
                    create_variant(p, c, 'One Size', f"{c[:3]}-onesize")
            else:
                create_variant(p, 'Black', 'Standard', 'std')

        elif cat_name == 'Books':
            create_variant(p, None, 'Paperback', 'paperback', price_override=None)
            create_variant(p, None, 'Hardcover', 'hardcover', price_override=p.current_price + 8)
            create_variant(p, None, 'Kindle Edition', 'kindle', price_override=p.current_price - 4)

    print("Variants seeded. Seeding reviews and orders...")

    # 7. Create Coupons
    Coupon.objects.create(code='AURA10', discount_percentage=10, is_active=True, valid_from=timezone.now() - timedelta(days=5), valid_to=timezone.now() + timedelta(days=90))
    Coupon.objects.create(code='SAVE20', discount_amount=20, is_active=True, valid_from=timezone.now() - timedelta(days=5), valid_to=timezone.now() + timedelta(days=90))

    # 8. Create some dummy Reviews
    review_comments = [
        "Absolutely incredible product! The build quality is top-notch.",
        "Fits perfectly and looks highly professional. Highly recommend this brand.",
        "Decent quality for the price point. Speed of delivery was good.",
        "Excellent support and extremely satisfied with the product performance.",
    ]
    reviewed_products = set()
    for _ in range(35):
        prod = random.choice(seeded_products)
        if prod.id in reviewed_products:
            continue
        reviewed_products.add(prod.id)
        Review.objects.create(
            product=prod,
            user=customer,
            rating=random.choice([4, 5, 5]),
            comment=random.choice(review_comments),
            is_approved=True
        )

    # 9. Create some past Orders
    now = timezone.now()
    for i in range(15, 0, -1):
        order_date = now - timedelta(days=i * 6)
        order = Order.objects.create(
            user=customer,
            shipping_address=address,
            billing_address=address,
            subtotal=Decimal('150.00'),
            discount=Decimal('15.00'),
            tax=Decimal('10.80'),
            shipping_cost=Decimal('0.00'),
            total=Decimal('145.80'),
            payment_method='UPI',
            status='PAID'
        )
        Order.objects.filter(id=order.id).update(created_at=order_date)
        
        # Add random items
        items = random.sample(seeded_products, 2)
        for p in items:
            OrderItem.objects.create(
                order=order,
                product=p,
                quantity=random.choice([1, 2]),
                price=p.current_price
            )

    print(f"\n[SUCCESS] Reseed completed! Total Products seeded: {Product.objects.count()}")

if __name__ == '__main__':
    reset_and_seed()
