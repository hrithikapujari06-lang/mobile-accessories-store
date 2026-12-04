/* ==========================================================
   products.js - static data for GadgetNest
   Categories, brands, coupons, products and image helpers.
   Product images are generated SVGs (always load, no network).
   ========================================================== */

const STORE_NAME = 'GadgetNest';
const GST_RATE = 0.18;        // 18% GST
const FREE_SHIP_MIN = 999;    // free standard shipping above this amount
const STD_FEE = 49;
const EXPRESS_FEE = 99;

/* ---------- Categories (23) ---------- */
const CATEGORIES = [
  { id: 'cases',        name: 'Mobile Cases & Covers', icon: 'bi-phone',            emoji: '📱', hue: 250 },
  { id: 'screen',       name: 'Screen Protectors',     icon: 'bi-shield-check',     emoji: '🛡️', hue: 200 },
  { id: 'chargers',     name: 'Chargers',              icon: 'bi-plug',             emoji: '🔌', hue: 30  },
  { id: 'fast-chargers',name: 'Fast Chargers',         icon: 'bi-lightning-charge', emoji: '⚡', hue: 45  },
  { id: 'cables',       name: 'USB Charging Cables',   icon: 'bi-usb-symbol',       emoji: '🔗', hue: 170 },
  { id: 'wireless',     name: 'Wireless Chargers',     icon: 'bi-wifi',             emoji: '🔋', hue: 280 },
  { id: 'powerbanks',   name: 'Power Banks',           icon: 'bi-battery-charging', emoji: '🔋', hue: 140 },
  { id: 'earphones',    name: 'Earphones',             icon: 'bi-earbuds',          emoji: '🎧', hue: 330 },
  { id: 'earbuds',      name: 'Bluetooth Earbuds',     icon: 'bi-bluetooth',        emoji: '🎵', hue: 260 },
  { id: 'headphones',   name: 'Headphones',            icon: 'bi-headphones',       emoji: '🎧', hue: 220 },
  { id: 'speakers',     name: 'Bluetooth Speakers',    icon: 'bi-speaker',          emoji: '🔊', hue: 10  },
  { id: 'watches',      name: 'Smart Watches',         icon: 'bi-smartwatch',       emoji: '⌚', hue: 190 },
  { id: 'selfie',       name: 'Selfie Sticks',         icon: 'bi-camera',           emoji: '🤳', hue: 310 },
  { id: 'holders',      name: 'Mobile Holders',        icon: 'bi-hand-index-thumb', emoji: '🤝', hue: 100 },
  { id: 'car-holders',  name: 'Car Mobile Holders',    icon: 'bi-car-front',        emoji: '🚗', hue: 0   },
  { id: 'stands',       name: 'Phone Stands',          icon: 'bi-display',          emoji: '🖥️', hue: 240 },
  { id: 'memory',       name: 'Memory Cards',          icon: 'bi-sd-card',          emoji: '💾', hue: 210 },
  { id: 'flash',        name: 'USB Flash Drives',      icon: 'bi-usb-drive',        emoji: '💽', hue: 160 },
  { id: 'otg',          name: 'OTG Adapters',          icon: 'bi-usb-plug',         emoji: '🔌', hue: 70  },
  { id: 'skins',        name: 'Mobile Skins',          icon: 'bi-palette',          emoji: '🎨', hue: 290 },
  { id: 'lens',         name: 'Camera Lens Protectors',icon: 'bi-camera-reels',     emoji: '📷', hue: 180 },
  { id: 'rings',        name: 'Ring Holders',          icon: 'bi-circle',           emoji: '💍', hue: 20  },
  { id: 'gaming',       name: 'Gaming Accessories',    icon: 'bi-controller',       emoji: '🎮', hue: 265 }
];
const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

/* ---------- Brands ---------- */
const BRANDS = ['boAt', 'Noise', 'JBL', 'Samsung', 'Apple', 'Portronics', 'Ambrane', 'Spigen', 'Anker', 'OnePlus'];

/* ---------- Colors ---------- */
const COLOR_HEX = {
  Black: '#111827', White: '#f8fafc', Blue: '#2563eb', Red: '#dc2626', Green: '#16a34a',
  Grey: '#6b7280', Silver: '#cbd5e1', Navy: '#1e3a8a', Pink: '#ec4899', Gold: '#d4a017',
  Clear: '#e2e8f0', Purple: '#7c3aed', Orange: '#f97316'
};

/* ---------- Demo coupons ---------- */
const COUPONS = {
  SAVE10:    { type: 'percent', value: 10, max: 500, min: 0,    desc: '10% off (up to ₹500)' },
  WELCOME15: { type: 'percent', value: 15, max: 750, min: 999,  desc: '15% off on orders above ₹999 (up to ₹750)' },
  FLAT200:   { type: 'flat',    value: 200,           min: 1499, desc: '₹200 off on orders above ₹1,499' },
  FREESHIP:  { type: 'ship',                         min: 0,    desc: 'Free standard shipping' }
};

/* ---------- Products ----------
   price = MRP, discount = %, sale price is computed below.
   flags: f = featured, n = new arrival, b = best seller, t = trending */
const RAW_PRODUCTS = [
  { id: 1, name: 'boAt Airdopes 141 Bluetooth TWS Earbuds', brand: 'boAt', category: 'earbuds', price: 4490, discount: 78, rating: 4.3, reviews: 18420, stock: 50, colors: ['Black', 'Blue', 'Red'], models: ['All Android phones', 'All iPhones'], flags: 'fb', date: '2026-08-10', warranty: '1 Year Manufacturer Warranty',
    desc: 'Up to 42 hours of total playtime, ENx noise cancellation for calls and low-latency BEAST Mode for gaming. IPX4 sweat and splash resistance makes them a solid daily pair.',
    specs: { 'Battery Life': '42 hrs (with case)', 'Bluetooth': 'v5.1', 'Driver Size': '8 mm', 'Water Resistance': 'IPX4', 'Charging Port': 'USB Type-C' } },
  { id: 2, name: 'Noise Buds VS104 Truly Wireless Earbuds', brand: 'Noise', category: 'earbuds', price: 2999, discount: 67, rating: 4.1, reviews: 9650, stock: 35, colors: ['Black', 'White', 'Green'], models: ['All Android phones', 'All iPhones'], flags: 'bt', date: '2026-09-02', warranty: '1 Year Manufacturer Warranty',
    desc: 'Quad-mic ENC, instant connect and 45 hours of playtime in a compact, pocket-friendly case.',
    specs: { 'Battery Life': '45 hrs (with case)', 'Bluetooth': 'v5.3', 'Driver Size': '13 mm', 'Water Resistance': 'IPX5', 'Fast Charge': '10 min = 120 min playtime' } },
  { id: 3, name: 'JBL Tune 760NC Wireless Noise Cancelling Headphones', brand: 'JBL', category: 'headphones', price: 8999, discount: 44, rating: 4.4, reviews: 6210, stock: 18, colors: ['Black', 'Blue', 'White'], models: ['All Android phones', 'All iPhones'], flags: 'ft', date: '2026-06-18', warranty: '1 Year Manufacturer Warranty',
    desc: 'JBL Pure Bass sound with active noise cancellation, foldable design and up to 50 hours of battery life.',
    specs: { 'Battery Life': '50 hrs (ANC off)', 'Bluetooth': 'v5.0', 'Driver Size': '40 mm', 'Noise Cancellation': 'Active (ANC)', 'Charging Port': 'USB Type-C' } },
  { id: 4, name: 'JBL Go 3 Portable Waterproof Speaker', brand: 'JBL', category: 'speakers', price: 3999, discount: 35, rating: 4.5, reviews: 22100, stock: 60, colors: ['Black', 'Blue', 'Red', 'Pink'], models: ['All Bluetooth devices'], flags: 'bt', date: '2026-03-05', warranty: '1 Year Manufacturer Warranty',
    desc: 'Pocket-sized speaker with bold JBL Pro Sound, IP67 waterproof and dustproof build and 5 hours of playtime.',
    specs: { 'Playtime': '5 hrs', 'Bluetooth': 'v5.1', 'Rating': 'IP67', 'Output Power': '4.2 W', 'Weight': '209 g' } },
  { id: 5, name: 'Samsung 25W USB Type-C Super Fast Charger', brand: 'Samsung', category: 'fast-chargers', price: 1999, discount: 40, rating: 4.4, reviews: 14300, stock: 80, colors: ['Black', 'White'], models: ['Galaxy S24', 'Galaxy S23', 'Galaxy A55', 'Galaxy M35'], flags: 'fb', date: '2026-02-12', warranty: '1 Year Manufacturer Warranty',
    desc: 'Original Samsung PD 3.0 adapter that charges compatible Galaxy phones at up to 25W. Cable sold separately.',
    specs: { 'Output': '25 W', 'Protocol': 'PD 3.0 / PPS', 'Port': 'USB Type-C', 'Input': '100-240 V', 'Safety': 'Over-voltage protection' } },
  { id: 6, name: 'Apple 20W USB-C Power Adapter', brand: 'Apple', category: 'chargers', price: 1900, discount: 10, rating: 4.7, reviews: 11890, stock: 40, colors: ['White'], models: ['iPhone 15', 'iPhone 14', 'iPhone 13', 'iPad'], flags: 'f', date: '2026-01-20', warranty: '1 Year Apple Limited Warranty',
    desc: 'Fast, efficient charging at home, in the office or on the road. Charges iPhone 8 or later up to 50% in around 30 minutes.',
    specs: { 'Output': '20 W', 'Port': 'USB Type-C', 'Compatibility': 'iPhone, iPad, AirPods', 'Input': '100-240 V' } },
  { id: 7, name: 'Apple MagSafe Wireless Charger (1 m)', brand: 'Apple', category: 'wireless', price: 4500, discount: 12, rating: 4.5, reviews: 3320, stock: 22, colors: ['White'], models: ['iPhone 15', 'iPhone 14', 'iPhone 13', 'iPhone 12'], flags: 'n', date: '2026-10-15', warranty: '1 Year Apple Limited Warranty',
    desc: 'Perfectly aligned magnets snap on to your iPhone for faster wireless charging up to 15W.',
    specs: { 'Output': 'Up to 15 W', 'Cable Length': '1 m', 'Connector': 'USB-C', 'Magnetic Alignment': 'Yes' } },
  { id: 8, name: 'Portronics Konnect L 1.2M Type-C Fast Charging Cable', brand: 'Portronics', category: 'cables', price: 499, discount: 60, rating: 4.2, reviews: 27650, stock: 200, colors: ['Black', 'White', 'Blue'], models: ['All Type-C phones'], flags: 'b', date: '2026-04-11', warranty: '6 Months Warranty',
    desc: 'Tough nylon-braided Type-C cable supporting 3A fast charging and 480 Mbps data sync.',
    specs: { 'Length': '1.2 m', 'Current': '3 A', 'Data Speed': '480 Mbps', 'Connector': 'USB-A to Type-C', 'Material': 'Nylon braided' } },
  { id: 9, name: 'Ambrane 10000mAh Slim Power Bank 20W', brand: 'Ambrane', category: 'powerbanks', price: 2499, discount: 56, rating: 4.2, reviews: 31200, stock: 70, colors: ['Black', 'Blue', 'Green'], models: ['All smartphones'], flags: 'bt', date: '2026-05-29', warranty: '1 Year Warranty',
    desc: 'Slim 10000mAh power bank with 20W Power Delivery and dual output for charging two devices together.',
    specs: { 'Capacity': '10000 mAh', 'Output': '20 W PD', 'Ports': 'USB-C + USB-A', 'Weight': '215 g', 'Safety': '12-layer protection' } },
  { id: 10, name: 'Anker PowerCore 20000mAh Power Bank', brand: 'Anker', category: 'powerbanks', price: 5999, discount: 33, rating: 4.6, reviews: 8470, stock: 25, colors: ['Black'], models: ['All smartphones', 'Tablets'], flags: 'f', date: '2026-07-07', warranty: '18 Months Warranty',
    desc: 'High-capacity portable charger with Anker PowerIQ for charging up to 4-5 smartphone batteries on one go.',
    specs: { 'Capacity': '20000 mAh', 'Output': '22.5 W', 'Ports': '2 x USB-A, 1 x USB-C', 'Weight': '356 g' } },
  { id: 11, name: 'Spigen Ultra Hybrid Clear Case for iPhone 15', brand: 'Spigen', category: 'cases', price: 1999, discount: 25, rating: 4.5, reviews: 5120, stock: 45, colors: ['Clear', 'Black'], models: ['iPhone 15'], flags: 'fn', date: '2026-10-02', warranty: '6 Months Warranty',
    desc: 'Crystal-clear back panel with air-cushion corners offering drop protection without hiding the phone design.',
    specs: { 'Material': 'TPU + Polycarbonate', 'Drop Protection': 'Military grade', 'Wireless Charging': 'Compatible', 'Fit': 'iPhone 15' } },
  { id: 12, name: 'Spigen GlasTR Tempered Glass Screen Protector (iPhone 15)', brand: 'Spigen', category: 'screen', price: 1499, discount: 20, rating: 4.4, reviews: 4010, stock: 90, colors: ['Clear'], models: ['iPhone 15'], flags: 'b', date: '2026-03-30', warranty: '6 Months Warranty',
    desc: '9H hardness tempered glass with oleophobic coating and an easy alignment tray for a bubble-free finish.',
    specs: { 'Hardness': '9H', 'Thickness': '0.33 mm', 'Pack': '2 pieces + tray', 'Coating': 'Oleophobic' } },
  { id: 13, name: 'OnePlus Nord Buds 2 TWS Earbuds', brand: 'OnePlus', category: 'earbuds', price: 2999, discount: 33, rating: 4.3, reviews: 12950, stock: 33, colors: ['Black', 'White'], models: ['OnePlus phones', 'All Android phones'], flags: 'nt', date: '2026-11-01', warranty: '1 Year Manufacturer Warranty',
    desc: '25dB active noise cancellation, 12.4 mm drivers and up to 36 hours of battery life with fast charging.',
    specs: { 'Battery Life': '36 hrs (with case)', 'ANC': 'Up to 25 dB', 'Bluetooth': 'v5.3', 'Driver Size': '12.4 mm', 'Water Resistance': 'IP55' } },
  { id: 14, name: 'OnePlus SUPERVOOC 80W Power Adapter', brand: 'OnePlus', category: 'fast-chargers', price: 2299, discount: 22, rating: 4.5, reviews: 3560, stock: 28, colors: ['White'], models: ['OnePlus 12', 'OnePlus 11', 'OnePlus 12R', 'OnePlus Nord 4'], flags: 'f', date: '2026-09-21', warranty: '1 Year Manufacturer Warranty',
    desc: 'Charges compatible OnePlus phones from 0 to 100% in about half an hour with 80W SUPERVOOC technology.',
    specs: { 'Output': '80 W', 'Port': 'USB-A', 'Protocol': 'SUPERVOOC', 'Safety': 'Temperature control' } },
  { id: 15, name: 'Noise ColorFit Pro 5 Smart Watch with BT Calling', brand: 'Noise', category: 'watches', price: 6999, discount: 71, rating: 4.1, reviews: 15240, stock: 30, colors: ['Black', 'Silver', 'Blue'], models: ['Android 8+', 'iOS 12+'], flags: 'ft', date: '2026-10-28', warranty: '1 Year Manufacturer Warranty',
    desc: '1.96" AMOLED display, Bluetooth calling, 100+ sports modes and health tracking in a metallic build.',
    specs: { 'Display': '1.96" AMOLED', 'Battery': 'Up to 7 days', 'Calling': 'Bluetooth', 'Water Resistance': 'IP68', 'Sensors': 'HR, SpO2' } },
  { id: 16, name: 'boAt Wave Call 3 Smart Watch', brand: 'boAt', category: 'watches', price: 6990, discount: 76, rating: 4.0, reviews: 20780, stock: 55, colors: ['Black', 'Navy', 'Pink'], models: ['Android 8+', 'iOS 12+'], flags: 'bt', date: '2026-08-25', warranty: '1 Year Manufacturer Warranty',
    desc: 'Large 2.01" HD display, Advanced Bluetooth calling chip, 700+ active modes and a premium metal finish.',
    specs: { 'Display': '2.01" HD', 'Battery': 'Up to 10 days', 'Calling': 'Bluetooth 5.3', 'Water Resistance': 'IP68' } },
  { id: 17, name: 'Samsung EVO Select 128GB microSD Card', brand: 'Samsung', category: 'memory', price: 1999, discount: 40, rating: 4.6, reviews: 25900, stock: 120, colors: ['Black'], models: ['All microSD-supported phones', 'Cameras', 'Tablets'], flags: 'b', date: '2026-02-01', warranty: '10 Year Warranty',
    desc: 'Up to 130 MB/s read speed with a U3, V30, A2 rating, ideal for 4K video and apps.',
    specs: { 'Capacity': '128 GB', 'Read Speed': 'Up to 130 MB/s', 'Class': 'U3 / V30 / A2', 'Protection': 'Water, temperature, X-ray proof' } },
  { id: 18, name: 'Samsung BAR Plus 64GB USB 3.1 Flash Drive', brand: 'Samsung', category: 'flash', price: 1499, discount: 45, rating: 4.5, reviews: 9730, stock: 75, colors: ['Silver', 'Black'], models: ['PC / Mac', 'OTG-supported phones'], flags: 'f', date: '2026-05-14', warranty: '5 Year Warranty',
    desc: 'Durable metal casing with up to 200 MB/s read speeds and a keyring hole for easy carry.',
    specs: { 'Capacity': '64 GB', 'Interface': 'USB 3.1', 'Read Speed': 'Up to 200 MB/s', 'Body': 'Metal' } },
  { id: 19, name: 'Portronics Selfie Stick with Tripod & Bluetooth Remote', brand: 'Portronics', category: 'selfie', price: 1499, discount: 60, rating: 4.1, reviews: 6430, stock: 48, colors: ['Black'], models: ['All smartphones (4.7"-6.7")'], flags: 'n', date: '2026-11-12', warranty: '6 Months Warranty',
    desc: 'Extendable up to 1 m with a detachable Bluetooth remote and a stable tripod base for vlogging and group photos.',
    specs: { 'Extended Length': '1 m', 'Remote': 'Bluetooth', 'Rotation': '360 degrees', 'Weight': '180 g' } },
  { id: 20, name: 'Ambrane Magnetic Car Mobile Holder (Dashboard)', brand: 'Ambrane', category: 'car-holders', price: 999, discount: 50, rating: 4.2, reviews: 7210, stock: 85, colors: ['Black'], models: ['All smartphones'], flags: 'b', date: '2026-06-02', warranty: '6 Months Warranty',
    desc: 'Strong magnet grip with a 360 degree rotating ball joint and a gel-pad base that sticks to dashboards.',
    specs: { 'Mount': 'Dashboard / windshield', 'Rotation': '360 degrees', 'Grip': 'Magnetic', 'Weight': '95 g' } },
  { id: 21, name: 'Portronics Modesk Adjustable Mobile Stand', brand: 'Portronics', category: 'stands', price: 799, discount: 55, rating: 4.3, reviews: 5320, stock: 95, colors: ['Black', 'Silver', 'Grey'], models: ['All smartphones', 'Tablets up to 10"'], flags: 'f', date: '2026-07-19', warranty: '6 Months Warranty',
    desc: 'Foldable aluminium stand with adjustable angles, ideal for desk work, video calls and watching content.',
    specs: { 'Material': 'Aluminium alloy', 'Foldable': 'Yes', 'Adjustable Angle': 'Yes', 'Weight': '112 g' } },
  { id: 22, name: 'boAt Rockerz 450 Bluetooth On-Ear Headphones', brand: 'boAt', category: 'headphones', price: 3990, discount: 62, rating: 4.2, reviews: 98320, stock: 65, colors: ['Black', 'Red', 'Blue'], models: ['All Bluetooth devices'], flags: 'b', date: '2026-01-08', warranty: '1 Year Manufacturer Warranty',
    desc: 'Padded ear cushions, 40 mm dynamic drivers and up to 15 hours of playback with dual connectivity modes.',
    specs: { 'Playback': '15 hrs', 'Drivers': '40 mm', 'Bluetooth': 'v5.0', 'Modes': 'Bluetooth / AUX / SD card' } },
  { id: 23, name: 'boAt BassHeads 100 Wired Earphones with Mic', brand: 'boAt', category: 'earphones', price: 999, discount: 50, rating: 4.1, reviews: 310500, stock: 250, colors: ['Black', 'Red', 'White'], models: ['All phones with 3.5 mm jack'], flags: 'b', date: '2026-01-15', warranty: '1 Year Manufacturer Warranty',
    desc: 'Super extra bass wired earphones with an in-line mic, 10 mm drivers and a tangle-free cable.',
    specs: { 'Driver Size': '10 mm', 'Connector': '3.5 mm', 'Cable Length': '1.2 m', 'Impedance': '16 Ohm' } },
  { id: 24, name: 'Anker USB-C to USB-A 3.0 OTG Adapter', brand: 'Anker', category: 'otg', price: 999, discount: 40, rating: 4.4, reviews: 2840, stock: 100, colors: ['Grey', 'Black'], models: ['All Type-C phones & tablets', 'MacBook'], flags: 'n', date: '2026-11-05', warranty: '18 Months Warranty',
    desc: 'Connect pen drives, keyboards and mice to your Type-C phone or laptop with 5 Gbps transfer speed.',
    specs: { 'Interface': 'USB-C to USB 3.0', 'Speed': '5 Gbps', 'Body': 'Aluminium', 'Weight': '8 g' } },
  { id: 25, name: 'Spigen Glas.tR EZ Fit Camera Lens Protector', brand: 'Spigen', category: 'lens', price: 1299, discount: 30, rating: 4.3, reviews: 1980, stock: 60, colors: ['Black', 'Silver'], models: ['iPhone 15 Pro', 'iPhone 15 Pro Max'], flags: 'n', date: '2026-10-22', warranty: '6 Months Warranty',
    desc: 'Individually aligned tempered glass rings that guard each camera lens against scratches without affecting photo quality.',
    specs: { 'Hardness': '9H', 'Pack': '1 set (3 lenses)', 'Install': 'EZ Fit tray', 'Anti-flare': 'Yes' } },
  { id: 26, name: 'Ambrane Finger Ring Holder & Kickstand', brand: 'Ambrane', category: 'rings', price: 399, discount: 50, rating: 4.0, reviews: 8910, stock: 300, colors: ['Black', 'Gold', 'Silver', 'Pink'], models: ['All smartphones'], flags: 't', date: '2026-04-27', warranty: '3 Months Warranty',
    desc: 'Slim 360 degree rotating ring that doubles as a kickstand and works with magnetic car mounts.',
    specs: { 'Rotation': '360 degrees', 'Material': 'Metal alloy', 'Adhesive': '3M', 'Weight': '14 g' } },
  { id: 27, name: 'Portronics Mobile Gaming Triggers (Pair)', brand: 'Portronics', category: 'gaming', price: 799, discount: 45, rating: 4.0, reviews: 4650, stock: 140, colors: ['Black', 'Blue'], models: ['All smartphones (up to 6.7")'], flags: 'nt', date: '2026-09-09', warranty: '6 Months Warranty',
    desc: 'Sensitive L1R1 triggers for PUBG, COD and Free Fire with ergonomic grips and a precise tap response.',
    specs: { 'Type': 'Clip-on triggers', 'Material': 'ABS + Rubber', 'Compatibility': 'Up to 6.7" phones', 'Pack': '1 Pair' } },
  { id: 28, name: 'Spigen Carbon Fibre Skin for Smartphones', brand: 'Spigen', category: 'skins', price: 999, discount: 30, rating: 4.1, reviews: 1420, stock: 70, colors: ['Black', 'Grey', 'Navy'], models: ['Galaxy S24', 'OnePlus 12', 'iPhone 15'], flags: 't', date: '2026-05-05', warranty: '3 Months Warranty',
    desc: 'Ultra-thin textured carbon-look vinyl skin with bubble-free, residue-free application and removal.',
    specs: { 'Material': '3M vinyl', 'Thickness': '0.2 mm', 'Finish': 'Carbon texture', 'Pack': 'Back + camera cut-outs' } },
  { id: 29, name: 'Portronics Flexible Gooseneck Mobile Holder', brand: 'Portronics', category: 'holders', price: 1199, discount: 50, rating: 4.2, reviews: 3870, stock: 42, colors: ['Black'], models: ['All smartphones', 'Tablets up to 10"'], flags: 'nt', date: '2026-10-08', warranty: '6 Months Warranty',
    desc: 'Flexible 360 degree gooseneck arm with a strong clamp. Perfect for bed, desk or kitchen.',
    specs: { 'Arm Length': '60 cm', 'Clamp': 'Up to 8 cm desk edge', 'Rotation': '360 degrees', 'Weight': '420 g' } }
];

/* Compute derived fields (sale price, flags) */
const PRODUCTS = RAW_PRODUCTS.map(p => ({
  ...p,
  sale: Math.round(p.price * (1 - p.discount / 100)),
  featured: p.flags.includes('f'),
  isNew: p.flags.includes('n'),
  best: p.flags.includes('b'),
  trending: p.flags.includes('t')
}));

/* ---------- Image helper ----------
   Builds a themed SVG data-URI per product. `v` gives gallery variants. */
function productImage(p, v = 0) {
  const c = CAT_MAP[p.category] || CATEGORIES[0];
  const h = (c.hue + v * 26) % 360;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
    `<stop offset='0' stop-color='hsl(${h},85%,95%)'/><stop offset='1' stop-color='hsl(${h + 30},70%,80%)'/></linearGradient></defs>` +
    `<rect width='600' height='600' fill='url(#g)'/>` +
    `<circle cx='${v % 2 ? 480 : 120}' cy='${v > 1 ? 480 : 110}' r='95' fill='hsla(${h},70%,60%,.2)'/>` +
    `<circle cx='${v % 2 ? 90 : 500}' cy='${v > 1 ? 120 : 500}' r='60' fill='hsla(${h + 40},70%,60%,.18)'/>` +
    `<text x='300' y='345' font-size='${190 + v * 8}' text-anchor='middle'>${c.emoji}</text>` +
    `<text x='300' y='470' font-size='38' font-family='Arial,sans-serif' font-weight='700' text-anchor='middle' fill='hsl(${h},55%,24%)'>${p.brand}</text>` +
    `<text x='300' y='515' font-size='22' font-family='Arial,sans-serif' text-anchor='middle' fill='hsl(${h},35%,35%)'>${c.name}</text>` +
    `</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* Fallback if any image fails to load */
const FALLBACK_IMG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'><rect width='600' height='600' fill='#eef2ff'/>" +
  "<text x='300' y='330' font-size='160' text-anchor='middle'>📦</text></svg>");

/* ---------- Sample customer reviews (picked per product) ---------- */
const REVIEW_POOL = [
  { name: 'Rohit S.',   city: 'Pune',      title: 'Worth every rupee',   text: 'Great build quality and it works exactly as described. Delivery was quick too.' },
  { name: 'Ananya K.',  city: 'Mumbai',    title: 'Really happy',        text: 'Bought this on a friend’s recommendation and I am glad I did. Looks premium and performs well.' },
  { name: 'Imran A.',   city: 'Hyderabad', title: 'Good value',          text: 'Very good for the price. Had a small doubt about compatibility but it fit perfectly.' },
  { name: 'Sneha P.',   city: 'Bengaluru', title: 'Nice product',        text: 'Packaging was neat and the product feels sturdy. Using it daily for a few weeks now.' },
  { name: 'Vikram R.',  city: 'Delhi',     title: 'Does the job',        text: 'Solid performance. Could be slightly better in finish, but overall a good purchase.' },
  { name: 'Meera J.',   city: 'Chennai',   title: 'Highly recommended',  text: 'Original product, genuine warranty and fast delivery. Will shop here again.' },
  { name: 'Karan T.',   city: 'Jaipur',    title: 'Excellent!',          text: 'Exceeded my expectations. Easy to set up and use right out of the box.' },
  { name: 'Divya M.',   city: 'Kolkata',   title: 'Good, not perfect',   text: 'Works well. Took a day to get used to it, but nothing to complain about.' }
];
