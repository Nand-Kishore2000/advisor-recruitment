'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { useApplicationStore } from './store';
import { statesAndDistricts } from './states-districts';

const privacyPolicyVersion = '2026-12-27';

const qualifications = ['10th Pass', '12th Pass', 'Graduate', 'Postgraduate', 'Other'];
const experiences = ['Fresher', 'Less than 1 year', '1–3 years', '3–5 years', '5+ years'];
const fieldAreas = [
  'Banking & Financial Services', 'Insurance & Wealth Advisory', 'Sales & Business Development',
  'Corporate & B2B Marketing', 'Real Estate & Property Advisory', 'Retail & Customer Relations',
  'Education & Training', 'Healthcare & Pharma Sales', 'Telecom & Digital Services',
  'Self-Employed / Entrepreneurship', 'Homemaker / Flexible Part-Time', 'Student / Fresh Graduate', 'Other',
];

export default function RecruitmentForm() {
  const { form, setField, resetForm } = useApplicationStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const states = useMemo(() => Object.keys(statesAndDistricts).sort(), []);
  const districts = form.state
    ? (statesAndDistricts[form.state] || []).map((district) => district.trim()).sort()
    : [];

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (form.fullName.trim().length < 2) nextErrors.fullName = 'Please enter your full name.';
    if (!/^[6-9]\d{9}$/.test(form.phone)) nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Please enter a valid email address.';
    if (!form.state) nextErrors.state = 'Please select your state.';
    if (!form.district) nextErrors.district = 'Please select your district.';
    if (!form.qualification) nextErrors.qualification = 'Please select your qualification.';
    if (!form.experience) nextErrors.experience = 'Please select your experience.';
    if (!form.fieldArea) nextErrors.fieldArea = 'Please select your field area.';
    if (form.fieldArea === 'Other' && form.otherField.trim().length < 2) nextErrors.otherField = 'Please specify your field area.';
    if (!consent) nextErrors.consent = 'Consent is required to submit your enquiry.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitApplication(event: FormEvent) {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          consentGiven: consent,
          privacyPolicyVersion,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Submission failed. Please try again.');
      setReference(data.referenceId);
      setSubmittedName(form.fullName);
      setConsent(false);
      resetForm();
      setErrors({});
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function resetSuccess() {
    setReference(null);
    resetForm();
  }

  if (reference) {
    return (
      <main className="sheet">
        <div className="success-card" role="status" aria-live="polite">
          <div className="success-icon" aria-hidden="true">✓</div>
          <p className="eyebrow">APPLICATION RECEIVED</p>
          <h2>Thank you, {submittedName || 'applicant'}!</h2>
          <p>Your enquiry has been received. A relevant recruitment representative may contact you about Life Insurance Advisor opportunities.</p>
          <div className="reference"><span>Reference ID</span><strong>{reference}</strong></div>
          <button type="button" className="text-button" onClick={resetSuccess}>Submit another application</button>
        </div>
      </main>
    );
  }

  const inputProps = (field: keyof typeof form) => ({
    value: form[field],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setField(field, event.target.value);
      if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }));
    },
  });

  return (
    <main className="sheet">
      <div className="grabber" aria-hidden="true" />
      <header className="form-heading">
        <h2>Share your interest</h2>
        <p>This form collects enquiries from people interested in Life Insurance Advisor opportunities.</p>
      </header>

      {Object.keys(errors).length > 0 && (
        <div className="error-banner" role="alert">Please review and complete the highlighted fields below.</div>
      )}

      <form onSubmit={submitApplication} noValidate>
        <section className="form-section">
          <h3>Personal Details</h3>
          <div className="group-card">
            <label>
              <span>Full Name <b>*</b></span>
              <input {...inputProps('fullName')} autoComplete="name" placeholder="Enter your full name" aria-invalid={!!errors.fullName} />
              {errors.fullName && <small>{errors.fullName}</small>}
            </label>

            <label>
              <span>Phone Number <b>*</b></span>
              <div className="phone-row">
                <strong>+91</strong>
                <input
                  {...inputProps('phone')}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="tel-national"
                  placeholder="Enter 10-digit mobile number"
                  onChange={(event) => {
                    const phone = event.target.value.replace(/\D/g, '').slice(0, 10);
                    setField('phone', phone);
                  }}
                  aria-invalid={!!errors.phone}
                />
              </div>
              {errors.phone && <small>{errors.phone}</small>}
            </label>

            <label>
              <span>Email Address <em>(Optional)</em></span>
              <input {...inputProps('email')} type="email" autoComplete="email" placeholder="Enter your email address" aria-invalid={!!errors.email} />
              {errors.email && <small>{errors.email}</small>}
            </label>

            <label>
              <span>State <b>*</b></span>
              <select
                value={form.state}
                onChange={(event) => {
                  setField('state', event.target.value);
                  setField('district', '');
                  if (errors.state) setErrors((current) => ({ ...current, state: '' }));
                }}
                aria-invalid={!!errors.state}
              >
                <option value="">Select state</option>
                {states.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
              {errors.state && <small>{errors.state}</small>}
            </label>

            <label>
              <span>District <b>*</b></span>
              <select
                {...inputProps('district')}
                disabled={!form.state}
                aria-invalid={!!errors.district}
              >
                <option value="">{form.state ? 'Select district' : 'Select state first'}</option>
                {districts.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
              {errors.district && <small>{errors.district}</small>}
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3>Background & Location</h3>
          <div className="group-card">
            <label>
              <span>Highest Qualification <b>*</b></span>
              <select {...inputProps('qualification')} aria-invalid={!!errors.qualification}>
                <option value="">Select qualification</option>
                {qualifications.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
              {errors.qualification && <small>{errors.qualification}</small>}
            </label>

            <label>
              <span>Work Experience <b>*</b></span>
              <select {...inputProps('experience')} aria-invalid={!!errors.experience}>
                <option value="">Select experience</option>
                {experiences.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
              {errors.experience && <small>{errors.experience}</small>}
            </label>

            <label>
              <span>Field Area <b>*</b></span>
              <select
                value={form.fieldArea}
                onChange={(event) => {
                  setField('fieldArea', event.target.value);
                  if (event.target.value !== 'Other') setField('otherField', '');
                }}
                aria-invalid={!!errors.fieldArea}
              >
                <option value="">Select your field area</option>
                {fieldAreas.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
              {errors.fieldArea && <small>{errors.fieldArea}</small>}
            </label>

            {form.fieldArea === 'Other' && (
              <label>
                <span>Specify Field Area <b>*</b></span>
                <input {...inputProps('otherField')} placeholder="Enter your field area" aria-invalid={!!errors.otherField} />
                {errors.otherField && <small>{errors.otherField}</small>}
              </label>
            )}
          </div>
        </section>

        {submitError && <div className="error-banner" role="alert">{submitError}</div>}

        <label className="consent-control">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              if (event.target.checked) {
                setErrors((current) => Object.fromEntries(
                  Object.entries(current).filter(([key]) => key !== 'consent'),
                ));
              }
            }}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
          />
          <span>
            I voluntarily consent to sharing my personal information, including my name, phone number, email address and location, so that I can be contacted regarding Life Insurance Advisor opportunities. I have read and understood the{' '}
            <Link href="/privacy-policy">Privacy Policy</Link>.
          </span>
        </label>
        {errors.consent && <small id="consent-error" className="consent-error" role="alert">{errors.consent}</small>}

        <button className="submit-button" type="submit" disabled={submitting}>
          {submitting ? <><span className="spinner" /> Sending...</> : 'Send Enquiry'}
        </button>
        <p className="privacy-note">Your information will be used for recruitment-related communication.</p>
      </form>
    </main>
  );
}
