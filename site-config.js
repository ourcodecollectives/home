/*
 * Code Collectives — verified business and inquiry configuration.
 * This is PUBLIC client-side configuration. Never put API keys, tokens,
 * private email credentials or other secrets in this file.
 *
 * Requirements before enabling sending:
 * 1. Verify legal operating name and public privacy email.
 * 2. Complete and approve privacy/terms/cookie content to match actual providers.
 * 3. Configure receiving service and notifications and test on HTTPS.
 * 4. For GitHub Pages, use an external provider such as Formspree. Enter its verified form endpoint and set inquiryMode to 'formspree' only after policy approval.
 */
window.CODE_COLLECTIVES_CONFIG = Object.freeze({
  inquiryMode: 'preview',      // 'preview' | 'formspree'
  inquiryEndpoint: '',        // Only a verified https://formspree.io/f/FORM_ID endpoint; never add secrets
  policyApproved: false,
  operatorName: '',           // verified legal entity or sole proprietor business identity
  businessEmail: 'ourcodecollectives@gmail.com', // inquiry destination / business contact supplied Nov 30, 2026
  privacyEmail: '',          // verified privacy contact
  businessAddress: '',       // public service address if appropriate and verified
  publicDomain: '',          // verified production domain
  inquiryProvider: '',       // e.g. 'Formspree' after production configuration
  inquiryRetention: '',      // approved retention practice, e.g. 'up to 12 months...'
  lastPolicyReview: '',      // set after legal/privacy review
});
