import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What RemoteMatch collects, why, who it is shared with, and how to have it deleted.',
  alternates: { canonical: '/privacy' },
};

const CONTACT_EMAIL = 'support@buildyournetwork.online';

// Every statement below describes what the code does today. When a data flow
// changes (a new provider, a new field sent to AI or to employers, new browser
// storage), update this page in the same change.
const SECTIONS: { title: string; paragraphs?: string[]; items?: string[]; after?: string[] }[] = [
  {
    title: 'What we collect',
    items: [
      'From Google when you sign in: your name, email address and profile picture. We never receive your Google password, and we do not ask for access to your Gmail, Drive, contacts or calendar.',
      'Your profile: what you enter or edit, such as your headline, skills, target roles, experience, work preferences, country, time zone, links and resume text. If you upload a resume PDF, your browser reads the text from it; we save the text, not the file.',
      'Your job search: jobs you save or skip, applications and their status, notes, feedback, cover notes and the application materials generated for you.',
      'Product usage: events such as viewing the job feed or a job, a random identifier kept in your browser, and campaign tags from the link that brought you here.',
      'Employers: the company details, team members and job posts you submit.',
      'Payments: Razorpay collects your card, UPI or bank details. We do not receive or store them. We keep subscription and payment references, amounts and status.',
      'Technical data: our hosting providers process standard request information such as IP address and browser type.',
    ],
  },
  {
    title: 'How we use it',
    paragraphs: [
      'We use this information to create and secure your account, match you with jobs and explain the match, run your application tracker, prepare application materials, process subscriptions, answer your requests, prevent abuse and improve RemoteMatch.',
      'We do not sell your personal information, and we do not use third-party advertising or analytics trackers.',
    ],
  },
  {
    title: 'AI features',
    paragraphs: [
      'When you save a job, ask for application materials or draft a connection message, we may send OpenAI your name, years of experience, skills, country, the work achievements in your profile, how you match the job, and the job details. We do not send your resume file or its full text.',
      'We also use Google Gemini and DeepL to read and translate public job postings. We do not send them your profile.',
    ],
  },
  {
    title: 'Who we share it with',
    items: [
      'Employers: when you apply to a job posted directly on RemoteMatch, that company’s owners and administrators see your name, email address, headline, profile picture, LinkedIn link and cover note. Jobs listed from other sites are applied for on those sites, under their own policies.',
      'Supabase (database and sign-in, hosted in the United States) and Railway (application hosting).',
      'Google (sign-in), OpenAI (AI features) and Razorpay (payments).',
      'SerpApi: if you search LinkedIn jobs through RemoteMatch, your search terms and location filters are sent to it to fetch results.',
      'Authorities or others where the law requires it, or to protect the rights and safety of users and RemoteMatch.',
    ],
    after: [
      'These providers may process data outside your country. The people who run RemoteMatch can access account data when needed to operate, secure and support the service.',
    ],
  },
  {
    title: 'Cookies and browser storage',
    paragraphs: [
      'We use cookies to keep you signed in, and a short-lived cookie to connect a new account with the visit that led to it. Your browser’s local storage holds the random usage identifier and a copy of parts of your profile, including resume text, and your job swipes. You can remove these by clearing the site data for remotematch.online; on a shared computer, do so after signing out.',
    ],
  },
  {
    title: 'Keeping and deleting your data',
    paragraphs: [
      `We keep your account data while your account exists. You can edit your profile in Settings. To get a copy of your data, correct it, or delete your account, email ${CONTACT_EMAIL} from the address on your account. We will respond within 30 days.`,
      'Some records, such as payment, security and audit records, may be kept after deletion where we need them for legal, tax or fraud-prevention reasons. Applications you have already sent to an employer may remain with that employer.',
    ],
  },
  {
    title: 'Age',
    paragraphs: ['RemoteMatch is for people aged 18 or over.'],
  },
  {
    title: 'Changes to this policy',
    paragraphs: [
      'If we change how we handle personal information, we will update this page and the date above. For significant changes we will also tell you in the product or by email.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="page">
      <article className="container max-w-3xl py-12 sm:py-16 space-y-10">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold text-[var(--ink)]">Privacy Policy</h1>
          <p className="text-sm text-[var(--muted)]">Last updated 11 December 2026</p>
          <p className="text-base leading-relaxed text-[var(--ink)]">
            RemoteMatch (remotematch.online) is a remote job search platform. This policy explains what we collect when
            you use it, why, and the choices you have.
          </p>
        </header>

        {SECTIONS.map((section) => (
          <section key={section.title} className="space-y-3">
            <h2 className="text-xl font-bold text-[var(--ink)]">{section.title}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="text-base leading-relaxed text-[var(--muted)]">{text}</p>
            ))}
            {section.items && (
              <ul className="list-disc pl-5 space-y-2 text-base leading-relaxed text-[var(--muted)]">
                {section.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
            {section.after?.map((text) => (
              <p key={text} className="text-base leading-relaxed text-[var(--muted)]">{text}</p>
            ))}
          </section>
        ))}

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[var(--ink)]">Contact</h2>
          <p className="text-base leading-relaxed text-[var(--muted)]">
            Questions or requests about your data:{' '}
            <a className="font-semibold text-[var(--red)] underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </article>
    </main>
  );
}
