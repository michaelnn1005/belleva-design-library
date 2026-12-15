import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { canonicalLink, canonicalUrl } from "@/lib/marketing";
import { SALON_SMS, SALON_TEL } from "@/lib/designs";

// Privacy policy and the SMS program terms that carriers ask to see behind every
// "text me" checkbox (the bridal form links to /privacy#sms). Update EFFECTIVE when the text changes.
const EFFECTIVE = "December 9, 2026";
const EMAIL = "bellevanailsdenton@gmail.com";

const TITLE = "Privacy Policy & SMS Terms · Belleva Nails";
const DESCRIPTION =
  "How Belleva Nails in Denton, TX handles your information, and the terms for appointment texts: reply STOP to opt out, HELP for help.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: canonicalUrl("/privacy") },
    ],
    links: [canonicalLink("/privacy")],
  }),
  component: PrivacyPage,
});

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-forest/12 pt-10">
      <h2 className="font-display text-[26px] leading-[1.2] text-forest md:text-[30px]">{title}</h2>
      <div className="mt-5 space-y-4 text-[15px] leading-[1.7] text-forest/80 [&_a]:text-forest [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-forest [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

function PrivacyPage() {
  const phone = <a href={SALON_TEL}>(940) 514-1808</a>;
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <SiteHeader heroPassed={true} />

      <main className="px-6 pb-24 pt-28 md:px-10 md:pb-28 md:pt-32 lg:px-16 lg:pt-40">
        <div className="mx-auto max-w-[720px]">
          <p className="font-sans text-[12px] uppercase tracking-[0.12em] text-gold">Privacy</p>
          <h1 className="mt-3 font-display text-[40px] leading-[1.05] text-forest md:text-[56px]">
            Privacy Policy &amp; SMS Terms
          </h1>
          <p className="mt-5 text-[16px] leading-[1.7] text-forest/80">
            Belleva Nails (formerly Grand Nail Spa), 2200 W University Dr, Ste 180, Denton, TX
            76201. We keep this short and plain. We don&apos;t sell your information, and we only
            text you if you said yes.
          </p>
          <p className="mt-3 text-[13px] text-forest/60 lining-nums">Effective {EFFECTIVE}</p>

          <div className="mt-12 space-y-12">
            <Section title="What we collect">
              <ul>
                <li>
                  <strong>When you book</strong>, online, by phone or at the desk: your name, phone
                  number, email if you give it, and your appointment details and notes.
                </li>
                <li>
                  <strong>When you sign up for bridal</strong>: your name, phone, email, wedding date,
                  party size and anything you write in the notes.
                </li>
                <li>
                  <strong>When you call, text or message us</strong>: your number and what you send.
                </li>
                <li>
                  <strong>When you use this website</strong>: the pages you visit, the link or ad that
                  brought you here, your device and browser, and your rough location (city level),
                  through Google Analytics and the Meta Pixel. These use cookies.
                </li>
              </ul>
              <p>We never ask for or keep card numbers on this website.</p>
            </Section>

            <Section title="How we use it">
              <ul>
                <li>To book, confirm, remind you about and look after your appointments.</li>
                <li>To answer your questions and plan bridal parties.</li>
                <li>To send texts you agreed to (see SMS Terms below).</li>
                <li>To see which pages and ads work, so we can make the site better.</li>
              </ul>
            </Section>

            <Section title="Who we share it with">
              <p>
                <strong>We don&apos;t sell or rent your information.</strong> We share it only with
                the services that help us run the salon, and only what they need:
              </p>
              <ul>
                <li>our booking and client messaging system, which keeps appointments and sends texts;</li>
                <li>Google (Analytics, Maps and the sheet where bridal sign-ups are kept);</li>
                <li>Meta, to measure our Facebook and Instagram ads;</li>
                <li>our email and website hosting providers.</li>
              </ul>
              <p>We may also share information if the law requires it.</p>
            </Section>

            <Section id="sms" title="SMS Terms">
              <p>
                <strong>What you get.</strong> Belleva Nails texts clients from (940) 514-1808 about
                appointment confirmations and reminders, replies to your questions, bridal planning,
                and, only if you agreed to them, occasional offers.
              </p>
              <p>
                <strong>How you join.</strong> By giving us your mobile number and agreeing to texts
                when you book, sign up on this website or ask us at the desk. Agreeing to texts is
                never a condition of buying anything.
              </p>
              <p>
                <strong>How often.</strong> Message frequency varies with your appointments. Message
                and data rates may apply.
              </p>
              <p>
                <strong>How to stop.</strong> Reply <strong>STOP</strong> to any message at any time.
                We&apos;ll send one text to confirm, then no more. To join again, reply{" "}
                <strong>START</strong>.
              </p>
              <p>
                <strong>Help.</strong> Reply <strong>HELP</strong>, call {phone} or email{" "}
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
              </p>
              <p>
                Carriers are not liable for delayed or undelivered messages.{" "}
                <strong>
                  No mobile information will be shared with third parties or affiliates for
                  marketing or promotional purposes.
                </strong>{" "}
                Your text opt-in and consent are never shared with anyone, except the messaging
                service that delivers our texts.
              </p>
            </Section>

            <Section title="Cookies and your choices">
              <ul>
                <li>You can block or clear cookies in your browser settings; the site still works.</li>
                <li>
                  You can turn off Google Analytics with Google&apos;s{" "}
                  <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
                    opt-out add-on
                  </a>
                  , and manage Meta ads in your Facebook or Instagram ad settings.
                </li>
              </ul>
            </Section>

            <Section title="Keeping it safe">
              <p>
                We keep your information only as long as we need it for your appointments, our
                records and the law, and we limit who at the salon can see it. No system is perfect,
                so please don&apos;t send card numbers or passwords by text or email.
              </p>
            </Section>

            <Section title="Your information, your call">
              <p>
                Ask us to see, correct or delete what we have about you: call or{" "}
                <a href={SALON_SMS}>text</a> {phone}, email{" "}
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>, or ask at the desk. This site is not meant
                for children under 13, and we don&apos;t knowingly collect their information.
              </p>
              <p>
                If we change this page, we&apos;ll update the date at the top. Questions?{" "}
                <Link to="/contact">Contact us</Link>.
              </p>
            </Section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
