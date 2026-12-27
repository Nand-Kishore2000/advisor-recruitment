import Link from "next/link";
import RecruitmentForm from "./RecruitmentForm";

export default function Home() {
  return (
    <div className="page-shell">
      <header className="hero">
        <div className="brand-row">
          <span className="brand-mark" aria-hidden="true">LA</span>
          <span>Life Insurance Advisor Opportunities</span>
        </div>
        <p className="eyebrow">CAREER ENQUIRY</p>
        <h1>Life Insurance Advisor <span>Opportunities</span></h1>
        <h2>Explore a people-focused career path.</h2>
        <p className="hero-copy">
          This independent website collects enquiries from people interested in becoming Life Insurance Advisors. Share your details if you would like to be contacted about potential opportunities. Submitting an enquiry does not guarantee selection, appointment, or income.
        </p>
        <ul aria-label="Opportunity information">
          <li><span aria-hidden="true">◷</span> Learn more about advisor opportunities.</li>
          <li><span aria-hidden="true">↗</span> Share your background and preferred location.</li>
          <li><span aria-hidden="true">◎</span> A relevant recruitment representative may contact you.</li>
        </ul>
      </header>
      <RecruitmentForm />
      <footer className="site-footer">
        <p>© 2026 All Rights Reserved.</p>
        <Link href="/privacy-policy">Privacy Policy</Link>
        <p className="footer-disclaimer">
          This website independently collects enquiries from individuals interested in exploring Life Insurance Advisor career opportunities. Submission of an enquiry does not guarantee selection, appointment or income. Final appointment is subject to the relevant insurance company&apos;s eligibility criteria and approval process. This website does not sell or promote insurance products.
        </p>
      </footer>
    </div>
  );
}
