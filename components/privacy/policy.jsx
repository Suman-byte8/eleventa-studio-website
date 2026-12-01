import { EMAIL, PHONE_DISPLAY, PHONE_TEL } from "@/components/sections/lib/site";

/* Eleventa Studio privacy policy — DRAFTED from what this website actually does (contact form that
   hands off to WhatsApp/email, Microsoft Clarity, two Google Tag Manager containers, Google Fonts,
   Fontshare, a CloudFront-hosted video, Vercel hosting). It is not legal advice: have it reviewed,
   and update it whenever a new tool or tag is added (including tags added inside GTM). */

export const UPDATED = "1 December 2026";

const ext = { target: "_blank", rel: "noopener noreferrer" };
const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

export const GLANCE = [
  { tone: "g-burgundy", title: "No accounts", text: "You never sign up or log in. There are no passwords to store." },
  { tone: "g-white", title: "Your message, your send", text: "The contact form opens WhatsApp or your email app. Nothing is sent until you hit send." },
  { tone: "g-coral", title: "Light analytics", text: "Microsoft Clarity and Google Tag Manager help us see how the site is used." },
  { tone: "g-ink", title: "Never sold", text: "We do not sell or rent your personal data to anyone." },
];

const PROVIDERS = [
  ["Microsoft Clarity", "Session recordings, heatmaps and usage insights", "https://privacy.microsoft.com/privacystatement"],
  ["Google Tag Manager", "Loads our analytics and measurement tags", "https://policies.google.com/privacy"],
  ["Google Fonts", "Serves the typefaces you see", "https://policies.google.com/privacy"],
  ["Fontshare", "Serves the typefaces you see", "https://www.fontshare.com"],
  ["Amazon CloudFront", "Delivers the background video", "https://aws.amazon.com/privacy/"],
  ["Vercel", "Hosts this website", "https://vercel.com/legal/privacy-policy"],
  ["WhatsApp (Meta)", "Only when you choose to message us there", "https://www.whatsapp.com/legal/privacy-policy"],
];

export const SECTIONS = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          Eleventa Studio is a creative and digital studio serving businesses all over India. This policy explains
          what happens to your information when you visit our website and when you contact us through it.
        </p>
        <p>
          For the purposes of India&apos;s Digital Personal Data Protection Act, 2023, Eleventa Studio decides why and
          how this information is used. You can reach us at {mail} or on {PHONE_DISPLAY}.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <h3>What you choose to give us</h3>
        <p>
          Our contact form asks for your name, an email or phone number, the services you are interested in and a
          short message. The form does not save anything on our servers. When you press send, your browser opens
          WhatsApp or your email app with the message filled in. We only receive it if you send it from there.
        </p>
        <p>The same applies when you call, email or WhatsApp us directly: we receive what you share with us.</p>
        <h3>What is collected automatically</h3>
        <ul>
          <li>
            <b>Usage data</b> through Microsoft Clarity: pages viewed, clicks, scrolling and mouse movement, session
            recordings and heatmaps, along with device, browser and screen details.
          </li>
          <li>
            <b>Measurement data</b> through the tags we run in Google Tag Manager, such as page views and how visitors
            arrive at the site.
          </li>
          <li>
            <b>Technical data</b> that every website receives: your IP address, browser type, the pages requested and
            the time of the request. Our hosting provider keeps these in its server logs.
          </li>
        </ul>
        <h3>Content from other services</h3>
        <p>
          Our fonts come from Google Fonts and Fontshare, and our background video from Amazon CloudFront. To show
          them, your browser connects to those services, which receive your IP address and browser details.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use it",
    body: (
      <ul>
        <li>To reply to your enquiry and set up a call.</li>
        <li>To understand which pages work, spot problems and improve the website.</li>
        <li>To keep the website secure and running smoothly.</li>
        <li>To meet our legal obligations.</li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and similar tools",
    body: (
      <>
        <p>
          Microsoft Clarity uses cookies (such as <code>_clck</code> and <code>_clsk</code>) to recognise a visit
          across pages and to group your sessions. Tags loaded through Google Tag Manager may set their own cookies,
          for example Google Analytics cookies such as <code>_ga</code>.
        </p>
        <p>
          You can block or delete cookies in your browser settings at any time. The website still works without them;
          we simply learn less about how it is used.
        </p>
      </>
    ),
  },
  {
    id: "services-we-use",
    title: "Services we use",
    body: (
      <>
        <p>These providers process data on our behalf or when your browser loads their content. Each has its own policy.</p>
        <div className="pv-table" role="region" aria-label="Services we use" tabIndex={0}>
          <table>
            <thead>
              <tr><th>Service</th><th>What it does here</th><th>Their policy</th></tr>
            </thead>
            <tbody>
              {PROVIDERS.map(([name, what, url]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{what}</td>
                  <td><a href={url} {...ext}>Read ↗</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Links to Instagram, Facebook and LinkedIn take you to those platforms, where their own privacy policies apply.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "When we share it",
    body: (
      <>
        <p>We do not sell or rent your personal data. We share it only:</p>
        <ul>
          <li>with the service providers listed above, so they can do their job for us;</li>
          <li>when the law requires it, or to protect our rights and the safety of others;</li>
          <li>with a successor, if our business is ever reorganised or transferred.</li>
        </ul>
      </>
    ),
  },
  {
    id: "where-its-processed",
    title: "Where it is processed",
    body: (
      <p>
        Some of our providers store and process data on servers outside India, including in the United States. We use
        established providers that protect the data they handle.
      </p>
    ),
  },
  {
    id: "how-long",
    title: "How long we keep it",
    body: (
      <>
        <p>
          We keep enquiries for as long as we need them to respond to you and to run our work together, then delete
          them. Analytics data is kept according to each provider&apos;s retention settings.
        </p>
        <p>You can ask us to delete your information sooner (see &ldquo;Your rights&rdquo;).</p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the Digital Personal Data Protection Act, 2023, you can:</p>
        <ul>
          <li>ask for a summary of the personal data we hold about you;</li>
          <li>ask us to correct, complete or update it;</li>
          <li>ask us to erase it;</li>
          <li>withdraw consent you have given, at any time;</li>
          <li>nominate someone to exercise these rights for you;</li>
          <li>raise a grievance with us, and then with the Data Protection Board of India if it is not resolved.</li>
        </ul>
        <p>To use any of these rights, email {mail}. We will reply as soon as we can.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        This website is meant for businesses. It is not aimed at anyone under 18, and we do not knowingly collect
        their personal data. If you think a child has shared information with us, email us and we will delete it.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        The website is served over HTTPS, and we limit who can access the information you send us. No method of
        sending or storing data online is completely secure, but we take reasonable care to protect yours.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        When we change how we handle data, for example by adding a new tool, we will update this page and the date
        at the top.
      </p>
    ),
  },
  {
    id: "contact-us",
    title: "Contact and grievances",
    body: (
      <>
        <p>Questions, requests or complaints about your data:</p>
        <ul className="pv-contact">
          <li><span className="mono">Email</span>{mail}</li>
          <li><span className="mono">Call or WhatsApp</span><a href={PHONE_TEL}>{PHONE_DISPLAY}</a></li>
          <li><span className="mono">Studio</span>Eleventa Studio, India</li>
        </ul>
      </>
    ),
  },
];
