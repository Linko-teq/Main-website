import type { Metadata } from "next";

const url = "https://www.linkoteq.com/contact";
const description = "Request a Linkoteq product demo or consultation about structural engineering software, calculation modules and digital workflows.";

export const metadata: Metadata = {
  title: "Contact & Request a Demo | Linkoteq",
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "Linkoteq", title: "Contact & Request a Demo | Linkoteq", description, url },
  twitter: { card: "summary", title: "Contact & Request a Demo | Linkoteq", description },
};

const email = "admin@linkoteq.com";

function requestLink(subject: string) {
  const body = "Hello Linkoteq,\n\nI would like to request an appointment.\n\nName:\nCompany (optional):\nPreferred date/time and time zone:\nProducts or topics of interest:\n\nThank you.";
  return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

const contactSchema = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact & Request a Demo | Linkoteq",
  description,
  url,
  isPartOf: {
    "@type": "WebSite",
    name: "Linkoteq",
    url: "https://www.linkoteq.com",
  },
  mainEntity: {
    "@type": "Organization",
    name: "Linkoteq",
    email,
    url: "https://www.linkoteq.com",
  },
}).replace(/</g, "\\u003c");

export default function ContactPage() {
  return (
    <main style={{ minHeight: "100vh", padding: "96px 6vw", background: "#f5f8fb", color: "#071525" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: contactSchema }} />
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1>Contact Linkoteq</h1>
        <p>For company, product, and engineering software inquiries, contact our team.</p>
        <section id="online-appointment" aria-labelledby="appointment-heading" style={{ scrollMarginTop: 100, margin: "32px 0", padding: "clamp(20px, 4vw, 36px)", background: "#fff", border: "1px solid #dce4eb", borderRadius: 16 }}>
          <h2 id="appointment-heading">Request an Online Appointment</h2>
          <p>Explore Linkoteq's structural engineering tools, calculation modules and digital workflows with our team. Request a product demonstration or a software consultation.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, margin: "24px 0" }}>
            <a href={requestLink("Linkoteq product demo request")} style={{ display: "inline-block", padding: "13px 20px", borderRadius: 8, background: "#123b55", color: "#fff", textDecoration: "none", fontWeight: 600 }}>Request a Demo</a>
            <a href={requestLink("Linkoteq consultation request")} style={{ display: "inline-block", padding: "12px 20px", borderRadius: 8, border: "1px solid #123b55", color: "#123b55", textDecoration: "none", fontWeight: 600 }}>Request a Consultation</a>
          </div>
          <p>Choose an option to open a prefilled email, provide your preferred time and send it to our team. Appointments are subject to confirmation by Linkoteq; selecting an option does not reserve a time.</p>
          <p>If your email app does not open, send your request directly to <a href={"mailto:" + email}>{email}</a>.</p>
          <p>See our <a href="/privacy-policy">Privacy Policy</a> for information about personal data. Please do not include confidential project files in your initial request.</p>
        </section>
        <h2>General Inquiries</h2>
        <p><a href={"mailto:" + email}>{email}</a></p>
        <p><a href="/contact/support">Support</a> · <a href="/">Back to Home</a></p>
      </div>
    </main>
  );
}
