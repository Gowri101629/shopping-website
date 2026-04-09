from django.db import migrations, models


def seed_products(apps, schema_editor):
    Product = apps.get_model("store", "Product")

    products = [
        {
            "name": "NovaSound Wireless Headphones",
            "brand": "NovaSound",
            "category": "Audio",
            "description": "Noise-cancelling headphones with plush ear cups and a 30-hour battery.",
            "price": "129.99",
            "original_price": "179.99",
            "rating": "4.7",
            "review_count": 2143,
            "badge": "Amazon's Choice Style",
            "delivery_info": "FREE delivery by Monday",
            "stock": 22,
            "palette_start": "#1f3c88",
            "palette_end": "#39a0ed",
            "featured": True,
        },
        {
            "name": "ArcLight Mechanical Keyboard",
            "brand": "ArcLight",
            "category": "Computers",
            "description": "Compact tactile keyboard with hot-swappable switches and warm backlighting.",
            "price": "89.99",
            "original_price": "119.99",
            "rating": "4.6",
            "review_count": 1186,
            "badge": "Limited Deal",
            "delivery_info": "FREE delivery tomorrow",
            "stock": 31,
            "palette_start": "#3d2c8d",
            "palette_end": "#916bbf",
            "featured": True,
        },
        {
            "name": "Luma Brew Smart Coffee Maker",
            "brand": "Luma",
            "category": "Home",
            "description": "Programmable brewer with thermal carafe and app-based timer presets.",
            "price": "149.99",
            "original_price": "199.99",
            "rating": "4.5",
            "review_count": 942,
            "badge": "Best Seller",
            "delivery_info": "FREE delivery by Tuesday",
            "stock": 14,
            "palette_start": "#6f4e37",
            "palette_end": "#c08b5c",
            "featured": True,
        },
        {
            "name": "PeakMotion Adjustable Dumbbells",
            "brand": "PeakMotion",
            "category": "Fitness",
            "description": "Space-saving adjustable dumbbell pair for home workouts and strength circuits.",
            "price": "219.99",
            "original_price": "279.99",
            "rating": "4.8",
            "review_count": 1680,
            "badge": "Top Rated",
            "delivery_info": "Delivery by Wednesday",
            "stock": 18,
            "palette_start": "#1b4332",
            "palette_end": "#52b788",
            "featured": False,
        },
        {
            "name": "CloudNest Memory Foam Pillow",
            "brand": "CloudNest",
            "category": "Home",
            "description": "Cooling pillow with ergonomic support for side and back sleepers.",
            "price": "39.99",
            "original_price": "54.99",
            "rating": "4.4",
            "review_count": 3551,
            "badge": "Top Deal",
            "delivery_info": "FREE delivery today",
            "stock": 45,
            "palette_start": "#8ecae6",
            "palette_end": "#219ebc",
            "featured": False,
        },
        {
            "name": "TerraGlow Ceramic Planter Set",
            "brand": "TerraGlow",
            "category": "Home",
            "description": "Set of three matte ceramic planters sized for desks, shelves, and windowsills.",
            "price": "34.99",
            "original_price": "49.99",
            "rating": "4.3",
            "review_count": 632,
            "badge": "Fresh Pick",
            "delivery_info": "FREE delivery by Monday",
            "stock": 50,
            "palette_start": "#bc6c25",
            "palette_end": "#dda15e",
            "featured": False,
        },
        {
            "name": "TrailSpark Hiking Daypack",
            "brand": "TrailSpark",
            "category": "Outdoors",
            "description": "Water-resistant daypack with breathable back panel and 24-liter capacity.",
            "price": "64.99",
            "original_price": "84.99",
            "rating": "4.5",
            "review_count": 1414,
            "badge": "Popular Brand",
            "delivery_info": "Delivery by Thursday",
            "stock": 29,
            "palette_start": "#386641",
            "palette_end": "#6a994e",
            "featured": False,
        },
        {
            "name": "PixelPort 4K Streaming Stick",
            "brand": "PixelPort",
            "category": "Electronics",
            "description": "Compact streaming stick with voice remote and 4K HDR playback.",
            "price": "49.99",
            "original_price": "69.99",
            "rating": "4.6",
            "review_count": 4678,
            "badge": "Best Seller",
            "delivery_info": "FREE delivery tomorrow",
            "stock": 61,
            "palette_start": "#0b2545",
            "palette_end": "#134074",
            "featured": False,
        },
        {
            "name": "SilkRoute Linen Sheet Set",
            "brand": "SilkRoute",
            "category": "Home",
            "description": "Breathable washed-linen sheet set designed for warm and cool nights alike.",
            "price": "109.99",
            "original_price": "149.99",
            "rating": "4.2",
            "review_count": 512,
            "badge": "Trending",
            "delivery_info": "FREE delivery by Tuesday",
            "stock": 26,
            "palette_start": "#e9c46a",
            "palette_end": "#f4a261",
            "featured": False,
        },
        {
            "name": "SparkChef Air Fryer Oven",
            "brand": "SparkChef",
            "category": "Kitchen",
            "description": "12-in-1 countertop oven for roasting, air frying, baking, and reheating.",
            "price": "189.99",
            "original_price": "249.99",
            "rating": "4.7",
            "review_count": 2217,
            "badge": "Deal of the Day",
            "delivery_info": "Delivery by Wednesday",
            "stock": 17,
            "palette_start": "#9a031e",
            "palette_end": "#fb8b24",
            "featured": False,
        },
    ]

    categories = [
        ("Audio", ["EchoTune Mini Speaker", "BassLine Studio Mic", "AeroBeat Sleep Earbuds", "PulseWave Soundbar"]),
        ("Computers", ["GridFlex USB-C Hub", "Nimbus 27 Monitor", "CodeCraft Laptop Stand", "OrbitTrack Wireless Mouse"]),
        ("Electronics", ["VoltView Smart Plug", "CineBeam Portable Projector", "HaloHome Security Cam", "BrightLoop LED Strip"]),
        ("Kitchen", ["FreshPrep Blender", "CopperStone Pan Set", "DripDash Electric Kettle", "SliceSense Knife Block"]),
        ("Home", ["NestHue Table Lamp", "VerdeWeave Throw Blanket", "CalmCove Aroma Diffuser", "FrameFound Wall Set"]),
        ("Fitness", ["CoreLine Yoga Mat", "StrideSync Fitness Watch", "FlexForge Resistance Kit", "HydraPulse Water Bottle"]),
        ("Outdoors", ["SummitFold Camp Chair", "BreezeBound Picnic Rug", "LanternLeaf Camp Light", "RiverRun Tumbler"]),
        ("Beauty", ["VelvetMist Hair Dryer", "GlowScript Skin Set", "ContourCraft Mirror", "PureDrop Facial Steamer"]),
        ("Fashion", ["UrbanThread Weekender", "NorthVale Denim Jacket", "CanvasRun Sneakers", "LunaArc Crossbody"]),
        ("Gaming", ["RapidFire Controller", "QuestCore RGB Headset", "PixelRush Desk Mat", "NightRaid Gaming Chair"]),
    ]
    palettes = [
        ("#264653", "#2a9d8f"),
        ("#6d597a", "#b56576"),
        ("#355070", "#6d597a"),
        ("#003049", "#669bbc"),
        ("#7f5539", "#b08968"),
        ("#283618", "#606c38"),
        ("#9d4edd", "#5a189a"),
        ("#5f0f40", "#9a031e"),
    ]
    brands = [
        "NorthPeak",
        "BlueHarbor",
        "Everyday Co.",
        "EchoGrid",
        "NovaHaus",
        "UrbanNest",
        "BrightForge",
        "PulseCraft",
        "Summit Lab",
        "Cedar & Co.",
    ]
    badges = ["Top Pick", "Limited Deal", "Trending", "Customer Favorite", "Spring Sale", "New Arrival"]
    deliveries = [
        "FREE delivery tomorrow",
        "FREE delivery by Monday",
        "Delivery by Wednesday",
        "FREE same-day delivery",
        "Delivery by Thursday",
        "FREE delivery by Tuesday",
    ]

    seeded = list(products)
    counter = 0

    for category, names in categories:
        for name in names:
            palette_start, palette_end = palettes[counter % len(palettes)]
            seeded.append(
                {
                    "name": name,
                    "brand": brands[counter % len(brands)],
                    "category": category,
                    "description": f"{name} is a premium {category.lower()} product built for everyday convenience and a polished storefront demo.",
                    "price": f"{29 + (counter * 7) % 220}.99",
                    "original_price": f"{44 + (counter * 9) % 260}.99",
                    "rating": f"{4 + ((counter % 9) / 10):.1f}",
                    "review_count": 150 + counter * 37,
                    "badge": badges[counter % len(badges)],
                    "delivery_info": deliveries[counter % len(deliveries)],
                    "stock": 12 + (counter * 3) % 48,
                    "palette_start": palette_start,
                    "palette_end": palette_end,
                    "featured": False,
                }
            )
            counter += 1

    Product.objects.bulk_create([Product(**product) for product in seeded[:50]])


def unseed_products(apps, schema_editor):
    Product = apps.get_model("store", "Product")
    Product.objects.all().delete()


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Product",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=180)),
                ("brand", models.CharField(max_length=80)),
                ("category", models.CharField(max_length=80)),
                ("description", models.TextField()),
                ("price", models.DecimalField(decimal_places=2, max_digits=10)),
                ("original_price", models.DecimalField(decimal_places=2, max_digits=10)),
                ("rating", models.DecimalField(decimal_places=1, max_digits=3)),
                ("review_count", models.PositiveIntegerField()),
                ("badge", models.CharField(blank=True, max_length=60)),
                ("delivery_info", models.CharField(max_length=120)),
                ("stock", models.PositiveIntegerField(default=0)),
                ("palette_start", models.CharField(max_length=7)),
                ("palette_end", models.CharField(max_length=7)),
                ("featured", models.BooleanField(default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"ordering": ["id"]},
        ),
        migrations.RunPython(seed_products, unseed_products),
    ]
