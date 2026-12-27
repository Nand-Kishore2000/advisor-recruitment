import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <main className="policy-page">
      <Link className="policy-back" href="/">← Back to opportunities</Link>
      <header>
        <p className="eyebrow">YOUR INFORMATION</p>
        <h1>Privacy Policy</h1>
        <p className="policy-intro">
          This page explains how information submitted through this independent enquiry website is collected and handled.
        </p>
      </header>

      <section>
        <h2>Information we collect</h2>
        <p>When you submit an enquiry, we collect your name, phone number, optional email address, state, district, education, work experience, area of work interest, and your consent to be contacted. We also record the time of submission and the version of this policy shown to you.</p>
      </section>

      <section>
        <h2>Why we collect it</h2>
        <p>We use this information to understand your interest and location and, where appropriate, help connect you with relevant Life Insurance Advisor opportunity information.</p>
      </section>

      <section>
        <h2>How we use your information</h2>
        <p>Your information may be used for recruitment-related communication about Life Insurance Advisor opportunities. Submission of an enquiry does not guarantee selection, appointment, or income.</p>
      </section>

      <section>
        <h2>Storage and protection</h2>
        <p>Enquiry details are stored in a Google spreadsheet configured for this website. Access is limited through account permissions and service credentials kept on the server. No online service can be guaranteed completely secure, but reasonable steps are taken to restrict access and protect the information.</p>
      </section>

      <section>
        <h2>Sharing</h2>
        <p>Where relevant to your enquiry, your information may be shared with recruitment representatives or organisations involved in discussing advisor opportunities, so they can contact you. It is not used by this website to sell or promote insurance products.</p>
      </section>

      <section>
        <h2>Retention and deletion requests</h2>
        <p>Information is retained only as long as needed for recruitment-related follow-up, record-keeping, or applicable requirements. You may request access, correction, or deletion by contacting <span className="policy-placeholder">dinesh.chhimpa.personal@gmail.com</span>. Please do not include sensitive information in your request. A request may be subject to applicable record-keeping requirements.</p>
      </section>

      <section>
        <h2>Privacy questions</h2>
        <p>For privacy-related questions or requests, contact: <span className="policy-placeholder">dinesh.chhimpa.personal@gmail.com</span>. Replace this placeholder with the privacy contact email before publishing.</p>
      </section>

      <p className="policy-updated">Policy version: 2026-12-27</p>
      <Link className="policy-back" href="/">Return to the enquiry form</Link>
    </main>
  );
}
