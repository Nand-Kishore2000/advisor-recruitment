import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { Resend } from 'resend';
import { z } from 'zod';

const applicationSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().email().max(254).optional().or(z.literal('')),
  state: z.string().min(1).max(100),
  district: z.string().min(1).max(100),
  qualification: z.string().min(1).max(100),
  experience: z.string().min(1).max(100),
  fieldArea: z.string().min(1).max(100),
  otherField: z.string().max(100).optional().default(''),
  consentGiven: z.literal(true),
  privacyPolicyVersion: z.literal('2026-12-27'),
});

function referenceId() {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `LIA-${random}`;
}

function parseServiceAccount(raw: string): {
  client_email: string;
  private_key: string;
} {
  let value = raw.trim();

  // Accept raw JSON, dotenv-quoted values, or a JSON-encoded string value.
  if (
    (value.startsWith("'") && value.endsWith("'")) ||
    (value.startsWith('"') && value.endsWith('"'))
  ) {
    value = value.slice(1, -1).trim();
  }

  let credentials: unknown = JSON.parse(value);
  if (typeof credentials === 'string') {
    credentials = JSON.parse(credentials);
  }

  if (
    typeof credentials !== 'object' ||
    credentials === null ||
    !('client_email' in credentials) ||
    typeof credentials.client_email !== 'string' ||
    !('private_key' in credentials) ||
    typeof credentials.private_key !== 'string'
  ) {
    throw new Error('Invalid service-account structure');
  }

  return {
    client_email: credentials.client_email,
    // JSON.parse normally converts JSON `\\n` escapes. This also handles
    // values that were escaped an extra time by an environment-variable UI.
    private_key: credentials.private_key.replace(/\\n/g, '\n'),
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please review the application details.' }, { status: 400 });
  }

  const application = parsed.data;
  const reference = referenceId();
  const submittedAt = new Date().toISOString();

  const sheetId = process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SPREADSHEET_ID;
  const accountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const sheetName = (process.env.GOOGLE_SHEET_NAME || 'Applications').trim();

  const missingVariables = [
    ...(!sheetId ? ['GOOGLE_SPREADSHEET_ID (or GOOGLE_SHEET_ID)'] : []),
    ...(!accountJson ? ['GOOGLE_SERVICE_ACCOUNT_JSON'] : []),
  ];
  if (missingVariables.length) {
    console.error('Missing Google Sheets environment variables:', missingVariables.join(', '));
    return NextResponse.json(
      { error: `Google Sheets configuration is missing: ${missingVariables.join(', ')}.` },
      { status: 503 },
    );
  }

  try {
    const configuredSheetId = sheetId!;
    const configuredAccountJson = accountJson!;
    const sheetRange = `'${sheetName.replace(/'/g, "''")}'`;
    let serviceAccount: ReturnType<typeof parseServiceAccount>;
    try {
      serviceAccount = parseServiceAccount(configuredAccountJson);
    } catch {
      console.error('GOOGLE_SERVICE_ACCOUNT_JSON could not be parsed or is missing required service-account fields.');
      return NextResponse.json(
        {
          error: 'Google service-account configuration is invalid. Set GOOGLE_SERVICE_ACCOUNT_JSON to the complete service-account JSON object, then restart the Next.js server.',
        },
        { status: 503 },
      );
    }

    const auth = new google.auth.GoogleAuth({
      credentials: serviceAccount,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    const sheets = google.sheets({ version: 'v4', auth });

    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId: configuredSheetId,
      range: `${sheetRange}!A1:N1`,
    });
    if (!existing.data.values?.length) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: configuredSheetId,
        range: `${sheetRange}!A1:N1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [[
            'Submitted At', 'Reference ID', 'Full Name', 'Phone', 'Email',
            'State', 'District', 'Qualification', 'Experience', 'Field Area', 'Status',
            'consent_given', 'consent_timestamp', 'privacy_policy_version',
          ]],
        },
      });
    }

    const header = existing.data.values?.[0] || [];
    const additionalHeaders = [
      ['consent_given', 'L1'],
      ['consent_timestamp', 'M1'],
      ['privacy_policy_version', 'N1'],
    ] as const;
    for (const [name, cell] of additionalHeaders) {
      if (!header.includes(name)) {
        await sheets.spreadsheets.values.update({
          spreadsheetId: configuredSheetId,
          range: `${sheetRange}!${cell}`,
          valueInputOption: 'USER_ENTERED',
          requestBody: { values: [[name]] },
        });
      }
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId: configuredSheetId,
      range: `${sheetRange}!A2:N`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          submittedAt,
          reference,
          application.fullName,
          `+91${application.phone}`,
          application.email || '',
          application.state,
          application.district,
          application.qualification,
          application.experience,
          application.fieldArea === 'Other' ? application.otherField : application.fieldArea,
          'New',
          application.consentGiven,
          submittedAt,
          application.privacyPolicyVersion,
        ]],
      },
    });

    const resendKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL;
    const resendFrom = process.env.RESEND_FROM;

    if (resendKey && adminEmail) {
      const resend = new Resend(resendKey);
      await resend.emails.send({
        from: resendFrom || 'Advisor Applications <onboarding@resend.dev>',
        to: [adminEmail],
        subject: `New advisor application - ${reference}`,
        html: `
          <h2>New advisor application</h2>
          <p><strong>Reference:</strong> ${reference}</p>
          <p><strong>Name:</strong> ${application.fullName}</p>
          <p><strong>Phone:</strong> +91${application.phone}</p>
          <p><strong>Email:</strong> ${application.email || 'Not provided'}</p>
          <p><strong>State:</strong> ${application.state}</p>
          <p><strong>District:</strong> ${application.district}</p>
          <p><strong>Qualification:</strong> ${application.qualification}</p>
          <p><strong>Experience:</strong> ${application.experience}</p>
          <p><strong>Field area:</strong> ${application.fieldArea === 'Other' ? application.otherField : application.fieldArea}</p>
        `,
      });
    }

    return NextResponse.json({ referenceId: reference, success: true });
  } catch (error) {
    console.error(
      'Application submission failed. Check Google Sheets access and email configuration.',
      error instanceof Error ? error.name : 'Unknown error',
    );
    return NextResponse.json(
      { error: 'We could not save your application. Please try again.' },
      { status: 500 },
    );
  }
}
