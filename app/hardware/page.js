import {
  Printer,
  ScanBarcode,
  Banknote,
  Package,
  MessageCircle,
  ArrowUpRight,
  Sun,
} from "lucide-react";
import MarketingPage from "@/components/marketing/MarketingPage";
import artwork from "./counter.webp";
import "./hardware.css";

export const metadata = {
  alternates:{canonical:"/hardware"},
  title: { absolute: "POS hardware in Sri Lanka | Ceylonra" },
  description:
    "Request a WhatsApp quote for receipt printers, barcode scanners, cash drawers and complete POS kits for your shop.",
};
const groups = [
  [
    "printers",
    Printer,
    "Receipt printers",
    [
      [
        "Xprinter XP-58IIH",
        "Compact thermal printer for counters with limited space.",
      ],
      ["Epson TM-T82", "USB thermal printer for a dedicated checkout station."],
    ],
  ],
  [
    "scanners",
    ScanBarcode,
    "Barcode scanners",
    [
      [
        "Honeywell Eclipse USB",
        "Wired scanner for everyday 1D product barcodes.",
      ],
      ["Netum NT-1228BL", "Wireless scanner for barcodes and QR codes."],
    ],
  ],
  [
    "drawers",
    Banknote,
    "Cash drawers",
    [
      [
        "Posiflex CR-4000",
        "Steel drawer with separate note and coin compartments.",
      ],
      [
        "APG Vasario 1616",
        "Wide cash tray for counters that handle frequent cash payments.",
      ],
    ],
  ],
  [
    "bundles",
    Package,
    "Bundles",
    [
      [
        "Starter Bundle",
        "XP-58IIH printer, 1D scanner, one paper roll and a setup guide.",
      ],
      [
        "Full POS Bundle",
        "XP-58IIH printer, 1D scanner, steel cash drawer and five paper rolls.",
      ],
    ],
  ],
];

function Quote({ product, compatibility = false }) {
  const text = compatibility
    ? "Hi Ceylonra, could you check whether my equipment works with Ceylonra? I can share the model numbers."
    : "Hi Ceylonra, could I get a quote for " +
      (product || "POS hardware for my shop") +
      "? Please include availability, warranty and delivery details.";
  return (
    <a
      className={product ? "hw-link" : "cr-btn"}
      href={"https://wa.me/94773705634?text=" + encodeURIComponent(text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={product ? "Get a WhatsApp quote for " + product : undefined}
    >
      <MessageCircle size={18} />
      {compatibility
        ? "Check compatibility"
        : "Get a quote on WhatsApp"}
      {product && <ArrowUpRight size={16} />}
    </a>
  );
}

export default function Hardware() {
  return (
    <MarketingPage hardware>
      <section className="cr-wrap cr-hero hw-intro">
        <div className="cr-pitch">
          <div className="cr-label">
            <Sun />
            POS hardware
          </div>
          <h1>
            Equip your
            <br />
            <em>
              <span>
                counter.
                <svg
                  viewBox="0 0 300 22"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 17Q118 -9 285 8L299 14Q154 5 13 21Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </em>
          </h1>
          <p>
            Choose a single device or a complete checkout kit. Tell us what you
            sell and we’ll help you find the right setup.
          </p>
          <div className="cr-ctas">
            <Quote />
          </div>
          <small>
            WhatsApp <i />
            077 370 5634
          </small>
        </div>
        <img
          src={artwork.src}
          width={artwork.width}
          height={artwork.height}
          className="cr-art"
          fetchPriority="high"
          alt="Illustration of a receipt printer, handheld barcode scanner and open cash drawer"
        />
      </section>
      <nav className="hw-nav" aria-label="Hardware categories">
        <div className="cr-wrap">
          {groups.map(([id, Icon, name]) => (
            <a href={"#" + id} key={id}>
              <Icon />
              {name}
            </a>
          ))}
        </div>
      </nav>
      <div className="cr-wrap hw-list">
        {groups.map(([id, Icon, name, products], index) => (
          <section id={id} key={id}>
            <div>
              <div className="cr-label">
                <Icon />0{index + 1}
              </div>
              <h2>{name}</h2>
            </div>
            <div>
              {products.map(([model, details]) => (
                <article key={model}>
                  <div>
                    <h3>{model}</h3>
                    <p>{details}</p>
                  </div>
                  <Quote product={model} />
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="hw-help">
        <div className="cr-wrap">
          <div>
            <h2>
              Already have <em>equipment?</em>
            </h2>
            <p>Send us the model number or a photo of the label on WhatsApp.</p>
          </div>
          <Quote compatibility />
        </div>
      </section>
    </MarketingPage>
  );
}
