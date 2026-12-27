import { DM_Serif_Display } from "next/font/google";
export const display = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--display",
});
export function Brand({ logo }) {
  return (
    <a className="cr-brand" href="/" aria-label="Ceylonra home">
      {logo ? (
        <img src={logo} alt="Ceylonra" />
      ) : (
        <>
          <svg viewBox="0 0 48 44" aria-hidden="true" fill="currentColor">
            <path d="M7 3h34l6 15a5.75 5.75 0 0 1-11.5 0L32 5l3.5 13A5.75 5.75 0 0 1 24 18V5v13a5.75 5.75 0 0 1-11.5 0L16 5l-3.5 13A5.75 5.75 0 0 1 1 18Z" />
            <path d="M5 26h6v9h26v-9h6v15H5Z" />
            <path d="M17 27h14v5H17z" fill="#ef6424" />
          </svg>
          Ceylonra
        </>
      )}
    </a>
  );
}
