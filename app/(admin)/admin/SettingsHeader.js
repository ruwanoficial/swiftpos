import Link from "next/link";
import { Mail, Paintbrush } from "lucide-react";
export default function SettingsHeader({ active }) {
  return (
    <header className="mb-6">
      <h1>Settings</h1>
      <p className="ops-caption">
        Manage Ceylonra’s public identity and email delivery.
      </p>
      <div className="ops-tabs">
        {[
          ["branding", "Branding", Paintbrush],
          ["email", "Email", Mail],
        ].map(([key, label, Icon]) => (
          <Link
            key={key}
            href={"/admin/" + key}
            aria-current={active === key ? "page" : undefined}
          >
            <Icon size={17} />
            {label}
          </Link>
        ))}
      </div>
    </header>
  );
}
