import Link from "next/link";

export const metadata = {
  title: "POS Hardware — SwiftPOS",
  description: "Compatible receipt printers, barcode scanners, and cash drawers for SwiftPOS. WhatsApp to order.",
};

const HARDWARE = [
  {
    category: "Receipt Printers",
    icon: "🖨️",
    items: [
      {
        name: "Thermal Receipt Printer 80mm",
        model: "Xprinter XP-58IIH",
        price: "Rs. 8,500",
        features: ["80mm paper width", "USB + Bluetooth", "Works offline", "Auto-cutter", "Speed: 90mm/s"],
        badge: "Best Seller",
        badgeColor: "bg-violet-500",
      },
      {
        name: "Thermal Printer 80mm (USB only)",
        model: "Epson TM-T82",
        price: "Rs. 12,500",
        features: ["80mm paper", "USB connection", "300mm/s speed", "3-year warranty", "Epson quality"],
        badge: "Premium",
        badgeColor: "bg-amber-500",
      },
    ],
  },
  {
    category: "Barcode Scanners",
    icon: "📷",
    items: [
      {
        name: "1D Barcode Scanner",
        model: "Honeywell Eclipse USB",
        price: "Rs. 3,500",
        features: ["Plug and play USB", "1D barcodes (EAN, UPC, Code 128)", "No driver needed", "Wired"],
        badge: "Recommended",
        badgeColor: "bg-green-600",
      },
      {
        name: "2D Wireless Scanner",
        model: "Netum NT-1228BL",
        price: "Rs. 7,500",
        features: ["1D + 2D + QR codes", "Bluetooth + USB", "Wireless range: 10m", "Long battery"],
        badge: null,
        badgeColor: null,
      },
    ],
  },
  {
    category: "Cash Drawers",
    icon: "💵",
    items: [
      {
        name: "Steel Cash Drawer (Standard)",
        model: "Posiflex CR-4000",
        price: "Rs. 5,500",
        features: ["4 bill slots, 8 coin sections", "Connects to printer", "Steel construction", "Manual release key"],
        badge: null,
        badgeColor: null,
      },
      {
        name: "Large Cash Drawer",
        model: "APG Vasario 1616",
        price: "Rs. 8,000",
        features: ["Wide tray", "Heavy duty steel", "5 bill + 8 coin slots", "USB or RJ11"],
        badge: null,
        badgeColor: null,
      },
    ],
  },
  {
    category: "Bundles",
    icon: "📦",
    items: [
      {
        name: "Starter Bundle",
        model: "Printer + Scanner",
        price: "Rs. 11,000",
        features: ["XP-58IIH Printer", "1D Barcode Scanner", "1 roll thermal paper", "Free setup guide"],
        badge: "Save Rs. 1,000",
        badgeColor: "bg-rose-500",
      },
      {
        name: "Full POS Bundle",
        model: "Printer + Scanner + Drawer",
        price: "Rs. 18,500",
        features: ["XP-58IIH Printer", "1D Barcode Scanner", "Steel Cash Drawer", "5 rolls thermal paper", "Free delivery in Colombo"],
        badge: "Best Value",
        badgeColor: "bg-rose-500",
      },
    ],
  },
];

const WA_NUMBER = "94773705634"; // Replace with your WhatsApp number

export default function HardwarePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white overflow-hidden">

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 py-4 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-bold text-sm">S</div>
          <span className="font-semibold text-lg">SwiftPOS</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-white/70 hover:text-white transition-colors px-4 py-2">Sign in</Link>
          <Link href="/register" className="text-sm font-semibold bg-white text-[#0A0A0F] px-4 py-2 rounded-xl hover:bg-white/90 transition-colors">
            Start free trial
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-16 px-6 text-center relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-amber-600/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400 mb-4">POS Hardware</p>
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Compatible Hardware</h1>
          <p className="text-white/50 text-lg leading-relaxed mb-8">
            Plug-and-play hardware tested with SwiftPOS. WhatsApp to order — delivery across Sri Lanka.
          </p>
          <a
            href={`https://wa.me/${WA_NUMBER}?text=Hi%2C%20I%27d%20like%20to%20order%20POS%20hardware`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-green-500 hover:bg-green-400 rounded-2xl font-semibold text-lg text-white transition-colors">
            <WhatsAppIcon />
            Order via WhatsApp
          </a>
          <p className="text-white/30 text-sm mt-4">Fast delivery · Warranty included · Installation guide provided</p>
        </div>
      </section>

      {/* Hardware grid */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          {HARDWARE.map((cat) => (
            <div key={cat.category}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl">{cat.icon}</span>
                <h2 className="text-2xl font-bold">{cat.category}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cat.items.map((item) => (
                  <div key={item.name} className="relative bg-white/3 border border-white/8 rounded-2xl p-6 hover:bg-white/5 hover:border-white/15 transition-all">
                    {item.badge && (
                      <span className={`absolute top-4 right-4 ${item.badgeColor} text-white text-xs font-bold px-2.5 py-1 rounded-full`}>
                        {item.badge}
                      </span>
                    )}
                    <p className="text-xs text-white/40 font-medium mb-1">{item.model}</p>
                    <h3 className="font-bold text-white text-lg mb-3">{item.name}</h3>
                    <ul className="space-y-1.5 mb-5">
                      {item.features.map((f) => (
                        <li key={f} className="text-sm text-white/60 flex items-center gap-2">
                          <span className="text-green-400 text-xs">✓</span> {f}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-white">{item.price}</span>
                      <a
                        href={`https://wa.me/${WA_NUMBER}?text=Hi%2C%20I'd%20like%20to%20order%20the%20${encodeURIComponent(item.name)}%20(${item.price})`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
                        <WhatsAppIcon size={14} />
                        Order
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compatibility note */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto bg-white/3 border border-white/8 rounded-2xl p-8 text-center">
          <p className="text-2xl mb-4">🔧</p>
          <h2 className="text-xl font-bold mb-3">Bring your own hardware?</h2>
          <p className="text-white/50 text-sm leading-relaxed mb-6">
            Already have a receipt printer or barcode scanner? Most USB thermal printers and keyboard-wedge barcode scanners work out of the box with SwiftPOS. WhatsApp us with your model and we'll confirm compatibility.
          </p>
          <a
            href={`https://wa.me/${WA_NUMBER}?text=Hi%2C%20I%20want%20to%20check%20if%20my%20hardware%20is%20compatible%20with%20Ceylon%20POS`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors">
            <WhatsAppIcon size={14} />
            Check compatibility
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-sm text-white/30">
        <Link href="/" className="hover:text-white transition-colors">← Back to SwiftPOS</Link>
        <span className="mx-4">·</span>
        © {new Date().getFullYear()} SwiftPOS
      </footer>
    </div>
  );
}

function WhatsAppIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}
