// Public configuration. Never add private keys here.
export default {
  "enabled": false,
  "privacyNoticeUrl": "https://ourcollectives.github.io/home/inquiry-privacy.html",
  "websiteId": "7a269ad4-e005-4310-8bde-1e9ee9c8108e",
  "websiteOrigin": "https://ourcodecollectives.github.io",
  "endpoint": "https://wkejqpvecvqxvmuumkrb.supabase.co/functions/v1/nexus-website-leads",
  "turnstileSiteKey": "0x4AAAAAAGee9CSTP0ixB04I",
  "formSelector": "#contactForm",
  "statusSelector": "#contactStatus",
  "fields": {
    "name": [
      "name"
    ],
    "email": "email",
    "company": "organization",
    "consent": "consent",
    "message": [
      {
        "name": "project-type",
        "label": "project-type"
      },
      {
        "name": "budget",
        "label": "budget"
      },
      {
        "name": "timeline",
        "label": "timeline"
      },
      {
        "name": "message",
        "label": "message"
      }
    ]
  },
  "legacyNoticeSelectors": [
    "#deliveryMode",
    "#contactFine"
  ],
  "submitSelector": "#sendInquiry",
  "honeypot": "_gotcha"
};
