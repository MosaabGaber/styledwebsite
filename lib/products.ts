export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  colors: { name: string; hex: string }[];
  /** Products sharing a colorGroup are the same item in different colors, each with its own page. */
  colorGroup?: string;
  /** Catalog SKU sent as content_id in TikTok pixel events. Defaults to id. */
  tiktokId?: string;
  sizes: number[];
  /**
   * Build the size list from this product's inventory rows instead of `sizes`.
   * `sizes` stays as the fallback when there are no rows (or Supabase is unreachable).
   */
  sizesFromInventory?: boolean;
  category: "shoes" | "accessories";
  gender?: "men" | "women";
  isNewArrival?: boolean;
  isBestseller?: boolean;
  soldOut?: boolean;
}

export const products: Product[] = [
  {
    id: "adidas-samba-og-mule-fur-beige-brown",
    tiktokId: "Beige x Brown",
    name: "Adidas Samba OG Mule Fur - Beige x Brown",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in beige with brown details.",
    price: 1500,
    originalPrice: 1800,
    images: ["/bxb1.jpg", "/bxb2.jpg", "/bxb3.jpg", "/bxb4.jpg", "/bxb5.jpg"],
    colors: [{ name: "Beige/Brown", hex: "#D9C3A5" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-brown-suede",
    tiktokId: "Brown Suede",
    name: "Adidas Samba OG Mule Fur - Brown Suede",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in brown suede.",
    price: 1500,
    originalPrice: 1800,
    images: ["/br1.jpg", "/br2.jpg", "/br3.jpg", "/br4.jpg"],
    colors: [{ name: "Brown Suede", hex: "#3E2723" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-pink",
    tiktokId: "OG Mule Fur - Pink",
    name: "Adidas Samba OG Mule Fur - Pink",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in pink.",
    price: 1500,
    originalPrice: 1800,
    images: ["/pink1.jpg", "/pink2.jpg", "/pinkk3.jpg", "/pink4.jpg", "/pink5.jpg"],
    colors: [{ name: "Pink", hex: "#F0C9CB" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-green",
    tiktokId: "gs1",
    name: "Adidas Samba OG Mule Fur - Green",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in green.",
    price: 1500,
    originalPrice: 1800,
    images: ["/gsamba1.jpg", "/gsamba2.jpg", "/gsamba3.jpg", "/gsamba4.jpg", "/gsamba5.jpg", "/gsamba6.jpg"],
    colors: [{ name: "Green", hex: "#1F5C3A" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-burgundy",
    tiktokId: "bs1",
    name: "Adidas Samba OG Mule Fur - Burgundy",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in rich burgundy.",
    price: 1500,
    originalPrice: 1800,
    images: ["/bsamba1.jpg", "/bsamba2.jpg", "/bsamba3.jpg", "/bsamba4.jpg"],
    colors: [{ name: "Burgundy", hex: "#6D1A2B" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-white-black",
    tiktokId: "ws1",
    name: "Adidas Samba OG Mule Fur - White Black",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in white with black stripes.",
    price: 1500,
    originalPrice: 1800,
    images: ["/wsamba1.jpg", "/wsamba2.jpg", "/wsamba3.jpg", "/wsamba4.jpg", "/wsamba5.jpg"],
    colors: [{ name: "White/Black", hex: "#FFFFFF" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-white-brown",
    name: "Adidas Samba OG Mule Fur - White x Brown",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in white with brown details.",
    price: 1500,
    images: ["/wbs1.jpg", "/wbs2.jpg", "/wbs3.jpg", "/wbs4.jpg"],
    colors: [{ name: "White/Brown", hex: "#FFFFFF" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    soldOut: false,
  },
  {
    id: "adidas-samba-og-mule-fur-all-white",
    name: "Adidas Samba OG Mule Fur - All White",
    description: "The Samba OG in an easy slip-on mule style with a cozy fur lining. Classic terrace look in all white.",
    price: 1500,
    images: ["/wws1.jpg", "/wws2.jpg", "/wws3.jpg", "/wws4.jpg"],
    colors: [{ name: "All White", hex: "#FFFFFF" }],
    sizes: [36, 37, 38, 39, 40, 41, 42],
    sizesFromInventory: true,
    category: "shoes",
    gender: "women",
    soldOut: false,
  },
  {
    id: "adidas-campus-00s-mule-pink",
    name: "Adidas Campus 00s Mule - Pink",
    description: "The Campus 00s in an easy slip-on mule style. Clean, retro look in a soft pink.",
    price: 3200,
    originalPrice: 3800,
    images: ["/adidas-mule-pink1.webp", "/adidas-mule-pink2.webp", "/adidas-mule-pink3.webp", "/adidas-mule-pink4.webp"],
    colors: [{ name: "Clear Pink", hex: "#F4C2D7" }],
    sizes: [37, 38, 39, 40, 41],
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "ugg-classic-ultra-mini-platform-chestnut",
    name: "UGG Classic Ultra Mini Platform Boot - Chestnut",
    description: "Platform boot with a plush lining and a chunky sole, in classic chestnut.",
    price: 4200,
    originalPrice: 5000,
    images: ["/ugg-ultra-mini1.webp", "/ugg-ultra-mini2.webp", "/ugg-ultra-mini3.webp", "/ugg-ultra-mini4.webp"],
    colors: [{ name: "Chestnut", hex: "#954535" }],
    sizes: [37, 38, 39, 40, 41],
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "ugg-womens-classic-mini-ii",
    name: "UGG Women's Classic Mini II",
    description: "The classic mini boot with a soft, warm lining and an easy pull-on fit.",
    price: 4200,
    originalPrice: 5000,
    images: ["/ugg-mini2-1.webp", "/ugg-mini2-2.webp", "/ugg-mini2-3.webp", "/ugg-mini2-4.webp", "/ugg-mini2-5.webp"],
    colors: [{ name: "Chestnut", hex: "#954535" }],
    sizes: [37, 38, 39, 40, 41],
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "boston-birkenstock-clogs-taupe",
    name: "Boston Birkenstock Clogs - Taupe",
    description: "Classic slip-on clogs featuring premium suede, contoured cork-latex footbed, and adjustable strap for the perfect customized fit.",
    price: 2200,
    images: [
      "/birken1.png",
      "/birken2.png",
      "/birken3.png",
      "/birken4.png",
      "/birken5.png",
      "/birken6.png",
    ],
    colors: [
      { name: "Taupe", hex: "#C2B4A4" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "men",
    isBestseller: true,
  },
  {
    id: "timberland-premium-6-inch-boots",
    name: "Timberland Premium 6-Inch Boots",
    description: "The iconic waterproof boot crafted with premium nubuck leather, seam-sealed construction, durable rubber lug outsole, and a padded collar for all-day comfort.",
    price: 1700,
    images: [
      "/timber1.png",
      "/timber2.png",
      "/timber3.png",
    ],
    colors: [
      { name: "Wheat", hex: "#C9A66B" }
    ],
    sizes: [41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "men",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "golden-goose",
    name: "Golden Goose",
    description: "Handcrafted vintage-inspired low-top sneakers featuring the iconic star patch, distressed details, and premium leather lining.",
    price: 3500,
    images: [
      "/golden1.png",
      "/golden2.png",
    ],
    colors: [
      { name: "Silver/White", hex: "#E5E7EB" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "men",
    isBestseller: true,
    soldOut: true,
  },
  {
    id: "puma-speedcat-ballet-red",
    name: "Puma Speedcat Ballet - Red",
    description: "A chic, feminine silhouette inspired by motorsport heritage, featuring sleek premium leather and classic low-profile racing outsole.",
    price: 2200,
    images: [
      "/puma1.png",
      "/puma2.png",
      "/puma3.png",
    ],
    colors: [
      { name: "Red", hex: "#EF4444" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "women",
    isNewArrival: true,
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "puma-speedcat-ballet-black",
    name: "Puma Speedcat Ballet - Black",
    description: "Sleek and low-profile motorsport-inspired design with a ballet-style cross strap, offering lightweight comfort and a minimal aesthetic.",
    price: 2200,
    images: [
      "/puma2_1.png",
      "/puma2_2.png",
      "/puma2_3.png",
    ],
    colors: [
      { name: "Black", hex: "#000000" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "women",
    isNewArrival: true,
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "new-balance-530",
    name: "New Balance 530",
    description: "Retro-inspired running shoe with ABZORB cushioning technology, synthetic/mesh upper, and a classic 2000s tech aesthetics.",
    price: 2000,
    images: [
      "/new1.png",
      "/new2.png",
    ],
    colors: [
      { name: "White/Silver", hex: "#E5E7EB" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "men",
    isBestseller: true,
    soldOut: true,
  },
  {
    id: "campus-00s-core-black",
    name: "Campus 00s Core Black",
    description: "Add product description here.",
    price: 2300,
    images: [
      "/campb1.png",
      "/campb2.png",
      "/campb3.png",
    ],
    colors: [
      { name: "Black", hex: "#000000" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "men",
    isBestseller: true,
    soldOut: true,
  },
  {
    id: "campus-00s-dark-green",
    name: "Campus 00s Dark Green",
    description: "Add product description here.",
    price: 2300,
    images: [
      "/campg1.png",
      "/campg2.png",
      "/campg3.png",
    ],
    colors: [
      { name: "Dark Green", hex: "#1B3B2F" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "men",
    isBestseller: true,
    soldOut: false,
  },
  {
    id: "arizona-birkenstock-taupe",
    name: "Arizona Birkenstock Taupe",
    description: "Add product description here.",
    price: 2500,
    images: [
      "/ariz1.png",
      "/ariz2.png",
      "/ariz3.png",
    ],
    colors: [
      { name: "Taupe", hex: "#C2B4A4" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: true,
  },
  {
    id: "uggs-tazz-ii-chestnut",
    name: "UGGs Tazz II Chestnut",
    description: "Add product description here.",
    price: 4000,
    images: [
      "/tazz1.png",
      "/tazz2.png",
      "/tazz3.png",
    ],
    colors: [
      { name: "Chestnut", hex: "#954535" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: true,
  },
  {
    id: "uggs-tazz-ii-portobello-pink",
    name: "UGGs Tazz II Portobello Pink",
    description: "Add product description here.",
    price: 4000,
    images: [
      "/tazzp1.png",
      "/tazzp2.png",
      "/tazzp3.png",
    ],
    colors: [
      { name: "Portobello Pink", hex: "#D8A7A0" }
    ],
    sizes: [38, 39, 40, 41, 42, 43, 44, 45, 46],
    category: "shoes",
    gender: "women",
    isBestseller: true,
    soldOut: true,
  },
  {
    id: "mini-hair-straightener-pink",
    name: "Mini Hair Straightener - Pink",
    description: `A mini cordless straightening brush that fits in your bag. Smooth and style your hair anywhere: at work, while traveling, or for a quick touch-up.

• Cordless and rechargeable - Charges with a Type-C cable from a wall adapter, laptop or power bank
• 3 heat settings - Low, medium and high, so you can match your hair type
• Double heat-resistant bristles - Inner and outer bristles help protect your scalp and hair while styling
• Snap-on protective cover - Keeps the brush clean and safe to throw in your bag
• Ceramic material, compact size
• Available in black and soft pink`,
    price: 1300,
    originalPrice: 1700,
    images: [
      "/pink.jpg",
      "/pink2.webp",
      "/pink3.jpg",
      "/hair.jpg",
      "/hair2.webp",
    ],
    colors: [
      { name: "Pink", hex: "#F4C2CB" }
    ],
    colorGroup: "mini-hair-straightener",
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "mini-hair-straightener-black",
    name: "Mini Hair Straightener - Black",
    description: `A mini cordless straightening brush that fits in your bag. Smooth and style your hair anywhere: at work, while traveling, or for a quick touch-up.

• Cordless and rechargeable - Charges with a Type-C cable from a wall adapter, laptop or power bank
• 3 heat settings - Low, medium and high, so you can match your hair type
• Double heat-resistant bristles - Inner and outer bristles help protect your scalp and hair while styling
• Snap-on protective cover - Keeps the brush clean and safe to throw in your bag
• Ceramic material, compact size
• Available in black and soft pink`,
    price: 1300,
    originalPrice: 1700,
    images: [
      "/black.jpg",
      "/hair.jpg",
      "/hair2.webp",
    ],
    colors: [
      { name: "Black", hex: "#000000" }
    ],
    colorGroup: "mini-hair-straightener",
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-already-late-black",
    name: "Whoop Already Late - Black",
    description: `OUR ALREADY LATE BAND IN BLACK. A BOLD MUST-HAVE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/b1.webp",
      "/b2.webp",
      "/b3.webp",
    ],
    colors: [
      { name: "Black", hex: "#000000" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-already-late-white",
    name: "Whoop Already Late - White",
    description: `OUR ALREADY LATE BAND IN WHITE. A BOLD MUST-HAVE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/w1.webp",
      "/w2.webp",
      "/w3.webp",
    ],
    colors: [
      { name: "White", hex: "#FFFFFF" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "google-fitbit-already-late-black",
    name: "Google Fitbit Already Late - Black",
    description: `OUR ALREADY LATE BAND IN BLACK. A BOLD MUST-HAVE FOR YOUR FITBIT.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1100,
    images: [
      "/fit1.webp",
      "/fit2.webp",
      "/fit3.webp",
    ],
    colors: [
      { name: "Black", hex: "#000000" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-metallic",
    name: "Whoop Metallic",
    description: `OUR METALLIC BAND IN GOLD, ROSE GOLD AND SILVER. A STATEMENT FINISH FOR YOUR WHOOP.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1500,
    images: [
      "/met1.jpg",
      "/met2.jpg",
      "/met3.jpg",
    ],
    colors: [
      { name: "Gold", hex: "#D4AF37" },
      { name: "Rose Gold", hex: "#B76E79" },
      { name: "Silver", hex: "#C0C0C0" },
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-bear-lux-navy",
    name: "Whoop Bear Lux - Navy",
    description: `OUR BEAR LUX BAND IN NAVY. A LUXE, STAND-OUT PIECE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/bear3.webp",
    ],
    colors: [
      { name: "Navy", hex: "#1F2A44" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
    soldOut: false,
  },
  {
    id: "whoop-already-late-burgundy",
    name: "Whoop Already Late - Burgundy",
    description: `OUR ALREADY LATE BAND IN BURGUNDY. A BOLD MUST-HAVE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/burg1.webp",
      "/burg2.webp",
      "/burg3.webp",
    ],
    colors: [
      { name: "Burgundy", hex: "#6D1A2B" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-bear-lux",
    name: "Whoop Bear Lux",
    description: `OUR BEAR LUX BAND. A LUXE, STAND-OUT PIECE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/bear1.webp",
      "/bear2.webp",
      "/bear3.webp",
    ],
    colors: [
      { name: "White", hex: "#FFFFFF" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-already-late-pink",
    name: "Whoop Already Late - Pink",
    description: `OUR ALREADY LATE BAND IN PINK. A BOLD MUST-HAVE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/p1.webp",
      "/p2.webp",
      "/p3.webp",
    ],
    colors: [
      { name: "Pink", hex: "#F4A6C0" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
  {
    id: "whoop-already-late-blue",
    name: "Whoop Already Late - Blue",
    description: `OUR ALREADY LATE BAND IN BLUE. A BOLD MUST-HAVE FOR YOUR WHOOP COLLECTION.

• Unique design - A bold, refined look that stands out from the crowd
• Secure clasp - Sturdy and durable for everyday use
• Comfortable all day long - Lightweight and flexible, designed to be worn without a second thought
• Adjustable - Easily fits any wrist
• Meticulous craftsmanship - Premium finishes for a high-end look

Size: One size fits all, fully adjustable

Care: Avoid prolonged contact with water to preserve the vibrancy of the colors and pattern

Contents: Band and clasp only (tracker not included)`,
    price: 1200,
    images: [
      "/blu1.webp",
      "/blu2.webp",
      "/blu3.webp",
    ],
    colors: [
      { name: "Blue", hex: "#2F6FD6" }
    ],
    sizes: [],
    category: "accessories",
    isBestseller: false,
  },
];
