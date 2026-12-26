// CMS collection schemas. These mirror firestore.rules: the rules validate
// exactly these fields (plus createdAt/updatedAt, stamped by crudService on
// every write, and legacy fields marked in the rules). Keep the two in sync
// when adding a field. 'order' is a number everywhere except journey, whose
// stored values are zero-padded strings ("01") — see firestore.rules header.

export const heroSchema = {
  collectionName: 'hero',
  docId: 'main',
  title: 'Hero Header',
  isSingleDoc: true,
  fields: [
    { name: 'firstName', label: 'First Name', type: 'text', required: true },
    { name: 'lastName', label: 'Last Name', type: 'text', required: true },
    { name: 'badge', label: 'Professional Title (Badge)', type: 'text', required: true },
    { name: 'roles', label: 'Roles / Headlines (Comma separated)', type: 'textarea', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'portrait', label: 'Hero Image', type: 'image' },
    { name: 'cvUrl', label: 'Resume URL', type: 'file' },
    { name: 'availabilityStatus', label: 'Availability Status', type: 'text' },
    { name: 'cta1', label: 'CTA Button 1 Text', type: 'text' },
    { name: 'cta2', label: 'CTA Button 2 Text', type: 'text' }
  ]
};

export const aboutSchema = {
  collectionName: 'about',
  docId: 'main',
  title: 'About Section',
  isSingleDoc: true,
  fields: [
    { name: 'subtitle', label: 'Subtitle', type: 'text', required: true },
    { name: 'title', label: 'Section Title', type: 'text', required: true },
    { name: 'lead', label: 'Lead Text', type: 'textarea' },
    { name: 'paragraphsJson', label: 'Paragraphs (JSON Array of {text, highlight, suffix})', type: 'textarea' },
    { name: 'badgesJson', label: 'Badges (JSON Array of {icon, label})', type: 'textarea' },
    { name: 'terminalItemsJson', label: 'Terminal Items (JSON Array of {key, value})', type: 'textarea' }
  ]
};

export const projectsSchema = {
  collectionName: 'projects',
  title: 'Projects',
  isSingleDoc: false,
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'image', label: 'Project Image', type: 'image' },
    // AdminOS writes technologies as a comma-separated string; older
    // documents may hold a list. Rules accept both.
    { name: 'technologies', label: 'Technologies (Comma separated)', type: 'text' },
    { name: 'github', label: 'GitHub URL', type: 'url' },
    { name: 'live', label: 'Live URL', type: 'url' },
    { name: 'status', label: 'Status (published / draft)', type: 'text' },
    { name: 'order', label: 'Display Order', type: 'number' }
  ]
};

export const skillsSchema = {
  collectionName: 'skills',
  title: 'Skills & Tools',
  isSingleDoc: false,
  fields: [
    { name: 'name', label: 'Skill Name', type: 'text', required: true },
    { name: 'category', label: 'Category', type: 'text', required: true },
    { name: 'categoryIcon', label: 'Category Icon (FontAwesome/React Icon)', type: 'text' },
    { name: 'percent', label: 'Proficiency (%)', type: 'number', required: true, min: 0, max: 100 },
    { name: 'isCircular', label: 'Show in Top Circular Section?', type: 'boolean' },
    { name: 'circularSub', label: 'Circular Subtitle', type: 'text' },
    { name: 'order', label: 'Display Order', type: 'number' }
  ]
};

export const journeySchema = {
  collectionName: 'journey',
  title: 'Journey / Experience',
  isSingleDoc: false,
  fields: [
    { name: 'title', label: 'Title / Role', type: 'text', required: true },
    { name: 'company', label: 'Company', type: 'text' },
    { name: 'organization', label: 'Organization', type: 'text' },
    { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'date', label: 'Date', type: 'text' },
    // Stored as a zero-padded string ("01"); rules accept number|string
    // until the data is migrated to numbers like every other collection.
    { name: 'order', label: 'Order / Phase Number (e.g. 01)', type: 'text', required: true },
    { name: 'badge', label: 'Badge', type: 'text' },
    { name: 'technologies', label: 'Technologies (Comma separated)', type: 'text' },
    { name: 'status', label: 'Status', type: 'text' },
    { name: 'icon', label: 'Icon', type: 'text' },
    { name: 'color', label: 'Color', type: 'text' }
  ]
};

export const certificationsSchema = {
  collectionName: 'certifications',
  title: 'Certifications',
  isSingleDoc: false,
  fields: [
    { name: 'title', label: 'Certificate Title', type: 'text', required: true },
    { name: 'issuer', label: 'Issuing Organization', type: 'text', required: true },
    { name: 'link', label: 'Credential URL', type: 'url' },
    { name: 'icon', label: 'Icon', type: 'text' },
    { name: 'date', label: 'Issue Date', type: 'date' },
    { name: 'order', label: 'Display Order', type: 'number' }
  ]
};

export const contactSchema = {
  collectionName: 'contact',
  docId: 'main',
  title: 'Contact Info',
  isSingleDoc: true,
  fields: [
    { name: 'email', label: 'Primary Email', type: 'email' },
    { name: 'phone', label: 'Primary Phone', type: 'text' },
    { name: 'location', label: 'Primary Location', type: 'text' },
    { name: 'emails', label: 'Email Addresses', type: 'array' },
    { name: 'phones', label: 'Phone Numbers', type: 'array' },
    { name: 'locations', label: 'Locations', type: 'array' }
  ]
};

export const socialLinksSchema = {
  collectionName: 'socials',
  title: 'Social Accounts',
  isSingleDoc: false,
  fields: [
    { name: 'platform', label: 'Platform (e.g. GitHub, LinkedIn)', type: 'text', required: true },
    { name: 'url', label: 'Profile URL', type: 'url', required: true },
    { name: 'icon', label: 'Icon Name', type: 'text' },
    { name: 'order', label: 'Display Order', type: 'number' }
  ]
};

export const settingsSchema = {
  collectionName: 'settings',
  docId: 'general',
  title: 'General Settings',
  isSingleDoc: true,
  fields: [
    { name: 'siteTitle', label: 'Site Title', type: 'text' },
    { name: 'siteDescription', label: 'Site Description', type: 'textarea' },
    { name: 'theme', label: 'Default Theme', type: 'select', options: ['dark', 'light'] },
    { name: 'portfolioEnabled', label: 'Portfolio Enabled', type: 'boolean', defaultValue: true }
  ]
};

export const mediaSchema = {
  collectionName: 'media',
  title: 'Media Library',
  isSingleDoc: false,
  fields: [
    { name: 'url', label: 'URL', type: 'url', required: true },
    { name: 'publicId', label: 'Public ID', type: 'text' },
    { name: 'format', label: 'Format', type: 'text' },
    { name: 'bytes', label: 'Size (Bytes)', type: 'number' },
    { name: 'width', label: 'Width', type: 'number' },
    { name: 'height', label: 'Height', type: 'number' },
    { name: 'originalFilename', label: 'Original Filename', type: 'text' },
    { name: 'resourceType', label: 'Resource Type', type: 'text' },
    { name: 'uploadedBy', label: 'Uploaded By (uid)', type: 'text' }
  ]
};

export const navbarItemsSchema = {
  collectionName: 'navbarItems',
  title: 'Navbar Items',
  isSingleDoc: false,
  fields: [
    { name: 'label', label: 'Label', type: 'text', required: true },
    { name: 'href', label: 'Link', type: 'text', required: true },
    { name: 'order', label: 'Display Order', type: 'number' }
  ]
};

export const profileSchema = {
  collectionName: 'profile',
  docId: 'main',
  title: 'Profile',
  isSingleDoc: true,
  fields: [
    { name: 'fullName', label: 'Full Name', type: 'text' },
    { name: 'firstName', label: 'First Name', type: 'text' },
    { name: 'lastName', label: 'Last Name', type: 'text' },
    { name: 'bio', label: 'Bio', type: 'textarea' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'github', label: 'GitHub URL', type: 'url' },
    { name: 'linkedin', label: 'LinkedIn URL', type: 'url' },
    { name: 'resumeUrl', label: 'Resume URL', type: 'url' },
    { name: 'avatar', label: 'Avatar', type: 'image' },
    { name: 'fullNameAr', label: 'Full Name (Arabic)', type: 'text' },
    { name: 'firstNameAr', label: 'First Name (Arabic)', type: 'text' },
    { name: 'lastNameAr', label: 'Last Name (Arabic)', type: 'text' },
    { name: 'footerTagline', label: 'Footer Tagline', type: 'text' },
    { name: 'footerTaglineAr', label: 'Footer Tagline (Arabic)', type: 'text' }
  ]
};

// settings/appearance — written by AppearanceManager (settingsSchema above
// is settings/general, written by SettingsManager).
export const appearanceSchema = {
  collectionName: 'settings',
  docId: 'appearance',
  title: 'Appearance Settings',
  isSingleDoc: true,
  fields: [
    { name: 'language', label: 'Language', type: 'text' },
    { name: 'primaryColor', label: 'Primary Color', type: 'text' },
    { name: 'backgroundColor', label: 'Background Color', type: 'text' },
    { name: 'surfaceColor', label: 'Surface Color', type: 'text' },
    { name: 'textColor', label: 'Text Color', type: 'text' }
  ]
};

export const schemas = {
  hero: heroSchema,
  about: aboutSchema,
  projects: projectsSchema,
  skills: skillsSchema,
  journey: journeySchema,
  certifications: certificationsSchema,
  contact: contactSchema,
  socialLinks: socialLinksSchema,
  settings: settingsSchema,
  appearance: appearanceSchema,
  media: mediaSchema,
  navbarItems: navbarItemsSchema,
  profile: profileSchema,
};
