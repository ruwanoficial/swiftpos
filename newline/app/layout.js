import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  title: {
    default: "Newline Computers | Computers & Accessories",
    template: "%s | Newline Computers",
  },
  description:
    "Shop computers, monitors, components and peripherals from Newline Computers. Laptop repairs and cash on delivery.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
