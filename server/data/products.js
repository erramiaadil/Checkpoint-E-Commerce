const products = [
  {
    name: "Sony WH-1000XM5 Wireless Headphones",
    description:
      "Industry-leading noise canceling with two processors and 8 microphones for unprecedented sound quality.",
    price: 399.99,
    category: "Electronics",
    stock: 15,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    rating: 4.8,
    numReviews: 120,
    specs: [
      { label: "Battery life", value: "Up to 30 hours (noise cancelling on), 40 hours (off)" },
      { label: "Charging time", value: "About 3.5 hours" },
      { label: "Drivers", value: "30 mm" },
      { label: "Bluetooth", value: "5.2 (SBC, AAC, LDAC)" },
      { label: "Weight", value: "About 250 g" },
    ],
  },
  {
    name: "Apple Watch Series 9",
    description:
      "Powerful health sensors, advanced workout metrics, and a brighter Always-On Retina display.",
    price: 429.0,
    category: "Wearables",
    stock: 8,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
    rating: 4.6,
    numReviews: 95,
    specs: [
      { label: "Case", value: "45 mm aluminium, GPS" },
      { label: "Case size", value: "45 × 38 × 10.7 mm" },
      { label: "Brightness", value: "Up to 2,000 nits" },
      { label: "Chip", value: "S9 SiP" },
      { label: "Storage", value: "64 GB" },
      { label: "Battery life", value: "Up to 18 hours, 36 in Low Power Mode" },
      { label: "Water resistance", value: "50 metres" },
      { label: "Weight", value: "38.7 g" },
      { label: "Works with", value: "iPhone Xs or later" },
    ],
  },
  {
    name: "Keychron K2 Mechanical Keyboard",
    description:
      "Tactile mechanical keyboard with wireless and wired connectivity, RGB backlighting, and hot-swappable switches.",
    price: 89.99,
    category: "Electronics",
    stock: 25,
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80",
    rating: 4.7,
    numReviews: 210,
    specs: [
      { label: "Layout", value: "75%, 84 keys" },
      { label: "Switches", value: "Hot-swappable" },
      { label: "Backlight", value: "RGB" },
      { label: "Connection", value: "Bluetooth (up to 3 devices) or USB-C" },
      { label: "Battery", value: "4,000 mAh" },
      { label: "Battery life", value: "Up to 240 hours (backlight off)" },
    ],
  },
  {
    name: "Bellroy Classic Backpack Plus",
    description:
      "Water-resistant, durable backpack featuring dedicated compartments for a 15-inch laptop and daily essentials.",
    price: 179.0,
    category: "Accessories",
    stock: 10,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    rating: 4.4,
    numReviews: 45,
    specs: [
      { label: "Volume", value: "24 L" },
      { label: "Laptop", value: "Up to 16 inches" },
      { label: "Material", value: "Water-resistant recycled fabric" },
      { label: "Weight", value: "About 950 g" },
    ],
  },
  {
    name: "Logitech MX Master 3S Mouse",
    description:
      "Quiet click wireless performance mouse with an 8K DPI track-on-glass sensor and ergonomic grip.",
    price: 99.99,
    category: "Electronics",
    stock: 30,
    image:
      "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80",
    rating: 4.9,
    numReviews: 310,
    specs: [
      { label: "Sensor", value: "200 to 8,000 DPI" },
      { label: "Buttons", value: "7" },
      { label: "Connection", value: "Bluetooth or Logi Bolt USB receiver" },
      { label: "Battery life", value: "Up to 70 days" },
      { label: "Quick charge", value: "1 minute for 3 hours of use" },
      { label: "Size", value: "124.9 × 84.3 × 51 mm" },
      { label: "Weight", value: "141 g" },
    ],
  },
  {
    name: "Nike Air Zoom Pegasus 40",
    description:
      "Responsive everyday running shoes with Nike React technology and engineered mesh upper.",
    price: 130.0,
    category: "Footwear",
    stock: 12,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
    rating: 4.5,
    numReviews: 78,
    specs: [
      { label: "Surface", value: "Road" },
      { label: "Cushioning", value: "React foam with two Air Zoom units" },
      { label: "Upper", value: "Engineered mesh" },
      { label: "Heel-to-toe drop", value: "10 mm" },
      { label: "Weight", value: "About 289 g (men's size 9)" },
    ],
  },
  {
    name: "JBL Flip 6 Waterproof Bluetooth Speaker",
    description:
      "Portable wireless speaker featuring 2-way speaker system, bold sound with deep bass, IP67 water and dust resistance, and up to 12 hours of battery life.",
    price: 129.95,
    category: "Electronics",
    stock: 18,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80",
    specs: [
      { label: "Output power", value: "20 W woofer + 10 W tweeter" },
      { label: "Battery life", value: "Up to 12 hours" },
      { label: "Charging time", value: "About 2.5 hours" },
      { label: "Water and dust", value: "IP67" },
      { label: "Bluetooth", value: "5.1" },
      { label: "Size", value: "178 × 68 × 72 mm" },
      { label: "Weight", value: "550 g" },
    ],
  },
];

export default products;
