export const siteConfig = {
  name: 'Selvedge',
  ownerName: import.meta.env.PUBLIC_OWNER_NAME || '',
  contactEmail: import.meta.env.PUBLIC_CONTACT_EMAIL || '',
  launchReady: import.meta.env.PUBLIC_LAUNCH_READY === 'true',
  // No scripts, links, cookies or requests are enabled by these placeholders.
  analytics: { enabled: false },
  affiliate: { enabled: false, merchantName: '', approvedUrl: '' },
  ads: { enabled: false },
  halfDropReviewed: false,
};
