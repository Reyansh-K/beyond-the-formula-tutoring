/** Public org contact (Cloudflare Email Routing → personal inbox). */
export const CONTACT_EMAIL = 'contact@beyondtheformula.org'
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`

/** Mentor volunteer interest form (Google Forms). */
export const MENTOR_INTEREST_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScFvXVSY7mJFnOVZLCuVLUkm4yyeBjtMuaWCWPqufNNdP-Iww/viewform'

/**
 * Optional Google Form URLs (set after Aarnav publishes forms).
 * Until then, CTAs fall back to mailto with a clear subject.
 */
export const REFERRAL_FORM_URL =
  (import.meta.env.VITE_REFERRAL_FORM_URL as string | undefined)?.trim() ||
  'https://docs.google.com/forms/d/e/1FAIpQLScpN1j1cDtPBzNMTJffswfD7OHFFis93xQNTAJW1bY_HC0evQ/viewform'
export const TEXTBOOK_DONATION_FORM_URL =
  (import.meta.env.VITE_TEXTBOOK_DONATION_FORM_URL as string | undefined)?.trim() ||
  'https://docs.google.com/forms/d/e/1FAIpQLSeXR2iVjNSGNfPDG3XjPadVjiN4ViGrdkuGwxmbDiUMErnceA/viewform'

export const REFERRAL_CTA_HREF =
  REFERRAL_FORM_URL ||
  `${CONTACT_MAILTO}?subject=${encodeURIComponent('Priority tutoring referral')}&body=${encodeURIComponent(
    'Student grade:\nSchool / city:\nSubjects needed:\nParent email:\nHow you heard about us:\n',
  )}`

export const TEXTBOOK_DONATION_CTA_HREF =
  TEXTBOOK_DONATION_FORM_URL ||
  `${CONTACT_MAILTO}?subject=${encodeURIComponent('Textbook donation interest')}&body=${encodeURIComponent(
    'Name:\nCity:\nApprox. number of books:\nSubjects / grade levels:\nPickup or drop-off preference:\n',
  )}`
