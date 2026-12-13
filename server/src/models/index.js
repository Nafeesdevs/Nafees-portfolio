import mongoose from 'mongoose';
import slugify from 'slugify';

const { Schema, model } = mongoose;
const opts = { timestamps: true };

/* ---------- Admin user ---------- */
const AdminSchema = new Schema({ email: { type: String, unique: true, lowercase: true, trim: true }, password: String }, opts);
export const Admin = model('Admin', AdminSchema);

/* ---------- Profile / site settings (single document) ---------- */
const ProfileSchema = new Schema(
  {
    name: { type: String, default: 'Mohamed Nafees' },
    logoText: { type: String, default: 'nafees' },
    navHomeLabel: { type: String, default: 'Home' },
    navServicesLabel: { type: String, default: 'Services' },
    navProjectsLabel: { type: String, default: 'Projects' },
    navExperienceLabel: { type: String, default: 'Experience' },
    navAboutLabel: { type: String, default: 'About' },
    navContactLabel: { type: String, default: 'Contact' },
    navCtaLabel: { type: String, default: "Let’s Talk" },
    mobileCtaLabel: { type: String, default: 'Start a project' },
    roles: { type: [String], default: ['Full-Stack Developer', 'Freelancer', 'Web Application Architect', 'Backend Systems Engineer', 'Practical AI Integrator', 'Problem Solver'] },
    heroGreeting: { type: String, default: "Hi, I'm" },
    heroRolePrefix: { type: String, default: 'a' },
    heroPrimaryCta: { type: String, default: "Let's Talk" },
    heroPrimaryCtaUrl: { type: String, default: '#contact' },
    heroPrimaryCtaEnabled: { type: Boolean, default: true },
    heroSecondaryCta: { type: String, default: 'Explore My Work' },
    heroSecondaryCtaUrl: { type: String, default: '#projects' },
    heroSecondaryCtaEnabled: { type: Boolean, default: true },
    heroResumeCta: { type: String, default: 'View / Download Resume' },
    heroResumeCtaEnabled: { type: Boolean, default: true },
    availabilityLabel: { type: String, default: 'Available for work' },
    scrollLabel: { type: String, default: 'Scroll ↓' },
    heroHeadline: { type: String, default: 'I engineer scalable web & AI products.' },
    heroSubline: { type: String, default: 'a Full-Stack Developer building modern web applications, backend systems and practical AI integrations.' },
    keywordsLabel: { type: String, default: 'From idea to launch' },
    keywords: { type: [String], default: [] },
    keywordsIntro: { type: String, default: 'I build scalable full-stack products and AI-powered automation' },
    keywordsOutro: { type: String, default: 'that simplify workflows and help businesses grow.' },
    techTitle: { type: String, default: 'The stack behind the work.' },
    techText: { type: String, default: '' },
    techEyebrow: { type: String, default: 'Tech stack I use' },
    techCountLabel: { type: String, default: 'Tools & technologies\nin daily rotation' },
    servicesTitle: { type: String, default: 'Your business.' },
    servicesTitleMuted: { type: String, default: 'The right digital experience.' },
    servicesText: { type: String, default: '' },
    servicesEyebrow: { type: String, default: 'What I can build for you' },
    servicesBottomText: { type: String, default: 'Have something else in mind? Tell me about it.' },
    servicesBottomCta: { type: String, default: 'Let’s find the right direction' },
    projectsTitle: { type: String, default: 'Made to' },
    projectsTitleMuted: { type: String, default: 'move you.' },
    projectsEyebrow: { type: String, default: 'Selected work' },
    projectsViewAllLabel: { type: String, default: 'View all projects' },
    projectsIntro: { type: String, default: 'A collection of digital experiences' },
    projectsScrollLabel: { type: String, default: 'Scroll to explore' },
    experienceEyebrow: { type: String, default: 'Experience' },
    experienceTitle: { type: String, default: "Where I’ve" },
    experienceTitleAccent: { type: String, default: 'been.' },
    experienceCurrentLabel: { type: String, default: 'Current' },
    aboutTitle: { type: String, default: 'About' },
    aboutEyebrow: { type: String, default: 'About me' },
    aboutTitleAccent: { type: String, default: 'me.' },
    aboutListLabel: { type: String, default: 'What I do' },
    downloadCvLabel: { type: String, default: 'Download CV' },
    aboutRole: { type: String, default: 'Full-Stack Developer & Digital Creator' },
    aboutBio: { type: String, default: '' },
    aboutLong: { type: String, default: '' },
    whatIDo: { type: [String], default: [] },
    photo: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    instagram: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    available: { type: Boolean, default: true },
    stats: { type: [{ value: String, label: String }], default: [] },
    contactTitle: { type: String, default: "Let's Build Something" },
    contactTitleItalic: { type: String, default: 'Great Together.' },
    contactEyebrow: { type: String, default: 'Contact' },
    contactIntro: { type: String, default: "Have a project in mind or an opportunity to discuss? Let's connect and turn your ideas into meaningful digital solutions." },
    contactFormVisible: { type: Boolean, default: true },
    contactSubjectPlaceholder: { type: String, default: 'Subject' },
    contactPhoneLabel: { type: String, default: 'Phone' },
    contactLocationLabel: { type: String, default: 'Based in' },
    contactTimeLabel: { type: String, default: 'Local time' },
    contactInterestLabel: { type: String, default: 'I’m interested in' },
    contactNamePlaceholder: { type: String, default: 'Your name' },
    contactEmailPlaceholder: { type: String, default: 'Email address' },
    contactPhonePlaceholder: { type: String, default: 'Phone number' },
    contactMessagePlaceholder: { type: String, default: 'Tell me about your project…' },
    contactSubmitLabel: { type: String, default: 'Send message' },
    contactSendingLabel: { type: String, default: 'Sending…' },
    contactSuccessMessage: { type: String, default: 'Thanks! Your message is in — I’ll reply within 24 hours.' },
    footerText: { type: String, default: '' },
    footerRole: { type: String, default: 'Full-Stack Developer' },
    footerVisible: { type: Boolean, default: true },
    footerBookCta: { type: String, default: 'Book a free consultation' },
    footerNavigateLabel: { type: String, default: 'Navigate' },
    footerServicesLabel: { type: String, default: 'Services' },
    footerContactLabel: { type: String, default: 'Get in touch' },
    footerBackTopLabel: { type: String, default: 'Back to top ↑' },
  },
  opts
);
export const Profile = model('Profile', ProfileSchema);

/* ---------- Tech stack ---------- */
export const Tech = model(
  'Tech',
  new Schema({ name: String, category: String, logo: String, bgImage: String, color: { type: String, default: '#1a1a18' }, order: { type: Number, default: 0 } }, opts)
);

/* ---------- Services ---------- */
export const Service = model('Service', new Schema({ title: String, description: String, order: { type: Number, default: 0 } }, opts));

/* ---------- Experience ---------- */
export const Experience = model(
  'Experience',
  new Schema({ role: String, company: String, period: String, location: String, description: String, current: Boolean, order: { type: Number, default: 0 } }, opts)
);

/* ---------- Projects (case studies) ---------- */
const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true },
    category: String,
    year: String,
    shortDesc: String,
    tags: [String],
    coverImage: String,
    heroImage: String,
    liveUrl: String,
    client: String,
    whatIDid: [String],
    overview: String,
    started: String,
    process: String,
    gallery: [String],
    impact: [String],
    quote: String,
    quoteAuthor: String,
    quoteRole: String,
    featured: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  opts
);
ProjectSchema.pre('validate', function (next) {
  if (!this.slug || this.isModified('title')) this.slug = slugify(this.title || 'project', { lower: true, strict: true });
  next();
});
export const Project = model('Project', ProjectSchema);

/* ---------- Contact messages ---------- */
export const Message = model(
  'Message',
  new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    service: { type: String, default: '', trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
    status: { type: String, enum: ['new', 'read', 'replied'], default: 'new' },
    adminReply: { type: String, default: '' },
    repliedAt: Date,
    notificationSent: { type: Boolean, default: false },
  }, opts)
);
