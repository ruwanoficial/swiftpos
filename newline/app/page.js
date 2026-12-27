import Store from "./store";
export default function Page() {
  const business = {
    "@context": "https://schema.org",
    "@type": "ComputerStore",
    name: "Newline Computers",
    telephone: "+94771110207",
    email: "info@newline.lk",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Divulapitiya Rd",
      addressLocality: "Minuwangoda",
      addressCountry: "LK",
    },
    openingHours: "Mo-Sa 08:00-18:00",
    description:
      "Computer sales and repairs in Minuwangoda. Closed on Sundays and Poya days.",
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(business).replace(/</g, "\\u003c"),
        }}
      />
      <Store slug="home" />
    </>
  );
}
