export const categories = [
  "Laptops",
  "Desktop PCs",
  "Monitors",
  "Graphics Cards",
  "Keyboards",
  "Headsets",
  "Mice",
  "Motherboards",
];
export const products = [
  [
    1,
    "Newline Frost Gaming PC",
    "Ryzen 7 7700 • RTX 5070 • 32GB DDR5 • 1TB SSD",
    485000,
    525000,
  ],
  [
    0,
    "Vector 15 Gaming Laptop",
    "15.6″ 144Hz • Core i7 • RTX 4060 • 16GB RAM",
    329000,
    349000,
  ],
  [3, "GeForce RTX 5070", "12GB GDDR7 • Triple fan • PCIe 5.0", 235000],
  [
    2,
    "Horizon 27″ QHD Monitor",
    "IPS • 180Hz • DisplayPort & HDMI",
    89500,
    99000,
  ],
  [4, "Pulse Mechanical Keyboard", "RGB • Linear switches • USB-C", 14500],
  [5, "Echo Wireless Headset", "50mm drivers • Removable microphone", 22500],
  [6, "Glide Gaming Mouse", "Wireless • 26K DPI • 60g", 9900, 12500],
  [0, "Airbook 14 Laptop", "Core i5 • 16GB RAM • 512GB SSD", 189000],
  [7, "B650 WiFi Motherboard", "AM5 • DDR5 • ATX • Dual M.2", 67500],
];
export const money = (n) => "Rs. " + n.toLocaleString("en-US");

export const productSlugs = products.map(([, name]) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
);
export const categorySlugs = categories.map((name) =>
  name.toLowerCase().replaceAll(" ", "-"),
);
export const item = (key) => (/^[0-8]$/.test(key) ? products[key] : undefined);
export const contact = {
  phone: "077 111 0207",
  address: "Divulapitiya Rd, Minuwangoda",
};
export const hours = "Mon – Sat, 8 AM – 6 PM";
export const closures = "Closed on Sundays and Poya days";
