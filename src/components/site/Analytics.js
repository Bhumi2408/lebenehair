import Script from "next/script";
import { getSettings } from "@/lib/data";

/** Turns pasted <script> snippets into next/script tags. */
function parseScripts(html = "", prefix) {
  const out = [];
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  let i = 0;
  while ((m = re.exec(html))) {
    const attrs = m[1] || "";
    const src = attrs.match(/src=["']([^"']+)["']/i)?.[1];
    const id = `${prefix}-${i++}`;
    if (src) out.push(<Script key={id} id={id} src={src} strategy="afterInteractive" />);
    else if (m[2].trim())
      out.push(<Script key={id} id={id} strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: m[2] }} />);
  }
  return out;
}

export default async function Analytics() {
  const seo = await getSettings("seo");
  return (
    <>
      {seo.gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${seo.gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${seo.gaId}');`}
          </Script>
        </>
      )}
      {seo.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${seo.gtmId}');`}
        </Script>
      )}
      {seo.fbPixelId && (
        <Script id="fb-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${seo.fbPixelId}');fbq('track','PageView');`}
        </Script>
      )}
      {parseScripts(seo.headScripts, "head-script")}
      {parseScripts(seo.bodyScripts, "body-script")}
    </>
  );
}
