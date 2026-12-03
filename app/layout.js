import Script from "next/script";
import Loader from "@/components/Loader";
import "./globals.css";

// Microsoft Clarity (session recordings & heatmaps) — project id from the Clarity dashboard
const CLARITY_ID = "zlv2g8e360";
// Google Tag Manager containers (both share one window.dataLayer)
const GTM_IDS = ["GTM-PJBDKL9D", "GTM-TQGTCTSK"];

const description =
  "Eleventa Studio is a one-stop creative and digital studio for businesses all over India: social media management, graphic design, PR, website design & development, and web app development.";

export const metadata = {
  title: "Eleventa Studio | Let Us Elevate What You Create",
  description,
  openGraph: {
    title: "Eleventa Studio | Let Us Elevate What You Create",
    description,
    siteName: "Eleventa Studio",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap"
        />
        {/* sections below the hero */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="bg-ink antialiased" suppressHydrationWarning>
        {/* first child of <body>: covers the page until it has loaded (globals.css relies on this) */}
        <Loader />
        <noscript>
          <style>{".ld{display:none!important}"}</style>
        </noscript>
        {children}
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "${CLARITY_ID}");`}
        </Script>
        {/* Google Tag Manager: data layer first, then the container */}
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());`}
        </Script>
        {GTM_IDS.map((id) => (
          <Script key={id} id={`gtm-${id}`} strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${id}`} />
        ))}
      </body>
    </html>
  );
}
