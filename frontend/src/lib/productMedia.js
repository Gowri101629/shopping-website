function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const PRODUCT_IMAGE_OVERRIDES = {
  "NovaSound Wireless Headphones": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  "ArcLight Mechanical Keyboard": "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=900&q=80",
  "Luma Brew Smart Coffee Maker": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80",
  "PeakMotion Adjustable Dumbbells": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
  "CloudNest Memory Foam Pillow": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
  "TerraGlow Ceramic Planter Set": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80",
  "TrailSpark Hiking Daypack": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
  "PixelPort 4K Streaming Stick": "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80",
  "SilkRoute Linen Sheet Set": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
  "SparkChef Air Fryer Oven": "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
};

function getCategoryIcon(category) {
  switch (category) {
    case "Audio":
      return '<rect x="120" y="118" width="170" height="120" rx="48" fill="rgba(255,255,255,0.92)"/><rect x="150" y="145" width="110" height="64" rx="26" fill="rgba(255,255,255,0.32)"/>';
    case "Computers":
      return '<rect x="108" y="110" width="192" height="110" rx="16" fill="rgba(255,255,255,0.92)"/><rect x="165" y="226" width="78" height="12" rx="6" fill="rgba(255,255,255,0.72)"/><rect x="140" y="240" width="128" height="16" rx="8" fill="rgba(255,255,255,0.42)"/>';
    case "Kitchen":
      return '<rect x="136" y="88" width="136" height="170" rx="28" fill="rgba(255,255,255,0.92)"/><rect x="165" y="58" width="78" height="34" rx="17" fill="rgba(255,255,255,0.72)"/>';
    case "Fitness":
      return '<rect x="92" y="152" width="224" height="34" rx="17" fill="rgba(255,255,255,0.92)"/><rect x="76" y="132" width="28" height="74" rx="10" fill="rgba(255,255,255,0.72)"/><rect x="304" y="132" width="28" height="74" rx="10" fill="rgba(255,255,255,0.72)"/>';
    case "Outdoors":
      return '<path d="M84 234 164 98l44 72 22-34 98 98H84Z" fill="rgba(255,255,255,0.92)"/>';
    case "Beauty":
      return '<rect x="136" y="92" width="136" height="154" rx="26" fill="rgba(255,255,255,0.92)"/><circle cx="204" cy="142" r="24" fill="rgba(255,255,255,0.36)"/>';
    case "Fashion":
      return '<path d="M146 92h116l18 52-28 28v88H156v-88l-28-28 18-52Z" fill="rgba(255,255,255,0.92)"/>';
    case "Gaming":
      return '<path d="M112 172c0-30 24-54 54-54h76c30 0 54 24 54 54v26c0 18-14 32-32 32-22 0-40-24-60-24s-38 24-60 24c-18 0-32-14-32-32v-26Z" fill="rgba(255,255,255,0.92)"/>';
    default:
      return '<rect x="120" y="104" width="168" height="148" rx="28" fill="rgba(255,255,255,0.92)"/>';
  }
}

export function getProductImage(product) {
  if (PRODUCT_IMAGE_OVERRIDES[product.name]) {
    return PRODUCT_IMAGE_OVERRIDES[product.name];
  }

  const title = product.name.replace(/&/g, "and");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="320" viewBox="0 0 420 320">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${product.palette_start}"/>
          <stop offset="100%" stop-color="${product.palette_end}"/>
        </linearGradient>
      </defs>
      <rect width="420" height="320" fill="url(#bg)"/>
      <circle cx="332" cy="70" r="76" fill="rgba(255,255,255,0.12)"/>
      <circle cx="84" cy="246" r="68" fill="rgba(255,255,255,0.08)"/>
      <rect x="36" y="34" width="116" height="34" rx="17" fill="rgba(255,255,255,0.18)"/>
      <text x="58" y="56" font-size="16" font-family="Arial, sans-serif" fill="white">${product.category}</text>
      ${getCategoryIcon(product.category)}
      <text x="36" y="282" font-size="22" font-weight="700" font-family="Arial, sans-serif" fill="white">${title.slice(0, 26)}</text>
    </svg>
  `;

  return svgToDataUri(svg);
}
