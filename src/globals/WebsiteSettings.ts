import type { Field, GlobalConfig } from 'payload'
import { isStaff, publishedOrStaff } from '../access'
import { draftEditorControls } from '../lib/draft-editor-controls'
import { defaultWebsiteSettings, normalizePaymentHandle, validatePhone, validatePaypalHandle, validateVenmoHandle, validateWebsiteUrl, type StoredWebsiteSettings as Settings } from '../lib/website-settings'

const trim = ({ value }: { value?: unknown }) => typeof value === 'string' ? value.trim() : value
const url = (name: keyof Settings, label: string, options?: { hidden?: boolean }): Field => ({
  name, label, type: 'text', defaultValue: defaultWebsiteSettings[name], validate: validateWebsiteUrl,
  hooks: { beforeValidate: [trim] },
  admin: { description: 'Paste the full URL. Leave blank to hide this link on the website.', ...options },
})

export const WebsiteSettings: GlobalConfig = {
  slug: 'website-settings',
  label: 'Address and links',
  access: { read: publishedOrStaff, update: isStaff, readVersions: isStaff },
  versions: { drafts: { autosave: false }, max: 30 },
  admin: {
    group: false,
    description: 'Shared contact details, social links, adoption listings, donation links, and application forms. Publish changes to update the website.',
    preview: () => '/api/preview?path=/contact',
    livePreview: { url: '/api/preview?path=/contact' },
    components: { elements: draftEditorControls('Publish address and links') },
  },
  fields: [{
    type: 'tabs',
    tabs: [
      { label: 'Contact', fields: [
        { name: 'address', label: 'Address', type: 'textarea', required: true, maxLength: 500, defaultValue: defaultWebsiteSettings.address, hooks: { beforeValidate: [trim] }, admin: { description: 'Used in the footer, contact page, application instructions, donation mailing address, and Google Maps.' } },
        { name: 'emailAddress', label: 'Email address', type: 'email', required: true, defaultValue: defaultWebsiteSettings.emailAddress, hooks: { beforeValidate: [trim] } },
        { name: 'phone', label: 'Phone', type: 'text', required: true, defaultValue: defaultWebsiteSettings.phone, validate: validatePhone, hooks: { beforeValidate: [trim] }, admin: { description: 'Include the area code. Click-to-call links update automatically.' } },
      ] },
      { label: 'Social media', fields: [
        url('instagramUrl', 'Instagram URL'),
        url('facebookUrl', 'Facebook URL'),
        url('tiktokUrl', 'TikTok URL'),
      ] },
      { label: 'Adoption listings', fields: [
        url('petfinderUrl', 'Petfinder URL'),
        url('adoptAPetUrl', 'Adopt a Pet URL'),
      ] },
      { label: 'Donations', fields: [
        url('zeffyUrl', 'Zeffy URL'),
        { name: 'paypalHandle', label: 'PayPal handle', type: 'text', defaultValue: defaultWebsiteSettings.paypalHandle, validate: validatePaypalHandle, hooks: { beforeValidate: [({ value }) => typeof value === 'string' ? normalizePaymentHandle(value) : value] }, admin: { description: 'Enter your PayPal.Me handle with or without @. The donation link updates automatically. Leave blank to hide PayPal.' } },
        { name: 'venmoHandle', label: 'Venmo handle', type: 'text', defaultValue: defaultWebsiteSettings.venmoHandle, validate: validateVenmoHandle, hooks: { beforeValidate: [({ value }) => typeof value === 'string' ? normalizePaymentHandle(value) : value] }, admin: { description: 'Enter your Venmo username with or without @. The donation link updates automatically. Leave blank to hide Venmo.' } },
        url('amazonWishListUrl', 'Amazon Wish List URL'),
        url('chewyWishListUrl', 'Chewy Wish List URL'),
      ] },
      { label: 'Applications', fields: [
        url('catAdoptionApplicationUrl', 'Cat adoption application URL'),
        url('dogAdoptionApplicationUrl', 'Dog adoption application URL'),
        url('volunteerApplicationUrl', 'General volunteering application URL'),
        url('communityServiceApplicationUrl', 'Community service application URL'),
        url('organizationVolunteerApplicationUrl', 'Organization or group volunteering application URL', { hidden: true }),
        url('readingProgramApplicationUrl', 'Reading program application URL', { hidden: true }),
      ] },
    ],
  },
  ],
}
