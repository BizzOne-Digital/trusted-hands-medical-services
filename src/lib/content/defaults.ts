import type { PageData } from "./page-fields";
import type { PageSlug } from "@/models/Page";

export const BUSINESS = {
  name: "Trusted Hands Medical Services",
  phone: "(267) 970-7032",
  email: "cetias@yahoo.com",
};

export const DEFAULT_SETTINGS = {
  businessName: BUSINESS.name,
  tagline: "Care. Connection. Confidence.",
  logo: "/logo/logo.svg",
  logoDark: "/logo/logo-dark.svg",
  favicon: "/logo/favicon.svg",
  phone: BUSINESS.phone,
  email: BUSINESS.email,
  businessHours: "",
  socialLinks: [] as { label: string; url: string }[],
  seoTitle: "Trusted Hands Medical Services | Residential Support & Medical Courier",
  seoDescription:
    "Dependable shared living residential housing and medical courier services delivered with professionalism, compassion, and respect. Request a quote or book online.",
  ogImage: "/images/hero/hero-desktop.webp",
  footerText:
    "Dependable residential support and medical courier services, delivered with professionalism, compassion, and respect.",
  bookingEnabled: true,
  bookingNotice: "",
};
export type Settings = typeof DEFAULT_SETTINGS;

export const DEFAULT_SERVICES = [
  {
    title: "Shared Living Residential Housing",
    slug: "shared-living-housing",
    shortDescription:
      "A comfortable and supportive residential environment designed to promote everyday independence and well-being.",
    detailedDescription:
      "Our shared living residential housing service focuses on creating a supportive home setting where residents can live with comfort and dignity. We work to understand individual needs and encourage everyday independence in a respectful, caring environment.\n\nTo learn whether this service is a good fit, or to discuss availability, submit an inquiry and our team will follow up with you directly.",
    highlights: [
      "Supportive residential environment",
      "Comfort and dignity at home",
      "Encouragement of everyday independence",
      "Attention to individual needs",
      "Simple service inquiries",
    ],
    image: "/images/services/shared-living-housing.webp",
    imageAlt: "Welcoming single-story home with an accessible ramp and front porch",
    order: 1,
    ctaLabel: "Request a Quote",
    active: true,
    licensingStatus: "not_required" as const,
    bookingEnabled: true,
  },
  {
    title: "Medical Courier",
    slug: "medical-courier",
    shortDescription:
      "Dependable transportation services for medical supplies, diagnostic specimens, and other healthcare-related materials.",
    detailedDescription:
      "Our medical courier service supports healthcare-related transportation needs with responsible handling and attention to detail. Our driver has reported training in privacy and security, bloodborne pathogens, and infectious substance and temperature-control basics.\n\nContact us to discuss your transportation needs and receive a personalized quote.",
    highlights: [
      "Medical supplies",
      "Diagnostic specimens",
      "Responsible, careful handling",
      "Temperature-control awareness",
      "Professional driver training",
      "Privacy-conscious transportation",
    ],
    image: "/images/services/medical-courier.webp",
    imageAlt: "Medical courier carrying a secure transport case beside a delivery van",
    order: 2,
    ctaLabel: "Request Courier Service",
    active: true,
    licensingStatus: "not_required" as const,
    bookingEnabled: true,
  },
  {
    title: "Non-Medical Home Care",
    slug: "non-medical-home-care",
    shortDescription: "Compassionate assistance with everyday living activities in the comfort of home.",
    detailedDescription:
      "We intend to offer non-medical assistance with daily living activities in the comfort of home. This service does not include medical treatment.\n\nLicensing for this service is currently pending. It is not yet available for booking. You are welcome to request information and we will contact you once the service becomes available.",
    highlights: [
      "Non-medical daily living assistance",
      "Companionship and encouragement",
      "Support in the comfort of home",
      "Information requests welcome",
    ],
    image: "/images/services/non-medical-home-care.webp",
    imageAlt: "Support worker helping an older adult walk with a walker at home",
    order: 3,
    ctaLabel: "Request Information",
    active: true,
    licensingStatus: "pending" as const,
    bookingEnabled: false,
  },
];

export const DRIVER_CERTIFICATIONS = [
  "HIPAA Privacy & Security",
  "OSHA Bloodborne Pathogens",
  "DOT Infectious Substance and Temperature-Control Basics",
  "Transportation Worker Identification Credential (TWIC)",
];

export const DEFAULT_PAGES: Record<PageSlug, PageData> = {
  home: {
    slug: "home",
    seoTitle: "Trusted Hands Medical Services | Residential Support & Medical Courier",
    seoDescription:
      "Dependable shared living residential housing and medical courier services delivered with professionalism and compassion. Book online or request a quote.",
    content: {
      heroHeading: "Care. Connection. Confidence.",
      heroText: "Dependable support for everyday living and medical logistics.",
      heroPrimaryCta: "Book Online",
      heroSecondaryCta: "Explore Services",
      heroImage: "/images/hero/hero-desktop.webp",
      heroImageMobile: "/images/hero/hero-mobile.webp",
      servicesHeading: "Services You Can Count On",
      aboutHeading: "Your Trust. Our Commitment.",
      aboutText:
        "At Trusted Hands Medical Services, we are committed to providing dependable residential support and medical courier services. Our approach is centered on professionalism, compassion, respect, and responsible service delivery.",
      aboutImage: "/images/sections/compassionate-support.webp",
      aboutCta: "About Us",
      whyHeading: "Why Choose Trusted Hands",
      whyText: "Every request is handled with the same care, respect, and attention we would want for our own families.",
      certHeading: "Professional Standards That Matter",
      certText:
        "Our driver has reported completing the following certifications and training, supporting careful and privacy-conscious handling of healthcare-related materials.",
      certifications: DRIVER_CERTIFICATIONS,
      stepsHeading: "How It Works",
      steps: [
        "Choose Your Service | Review our services and select the support that fits your needs.",
        "Submit a Service Request | Share your contact details and preferred date and time online.",
        "Our Team Contacts You | We review your request and reach out to discuss next steps and a quote.",
      ],
      testimonialsHeading: "What People Are Saying",
      ctaHeading: "Reliable Support Starts With Trusted Hands.",
      ctaText: "Contact our team to learn more about our services or request a personalized quote.",
      ctaPrimary: "Request a Quote",
      ctaSecondary: "Contact Us",
    },
  },
  about: {
    slug: "about",
    seoTitle: "About Us | Trusted Hands Medical Services",
    seoDescription:
      "Learn about Trusted Hands Medical Services, our mission, values, and commitment to compassionate residential support and responsible medical courier services.",
    content: {
      heroHeading: "About Trusted Hands Medical Services",
      heroText: "Dependable support built on professionalism, compassion, and respect.",
      heroImage: "/images/pages/about-hero.webp",
      overviewHeading: "Who We Are",
      overviewText:
        "Trusted Hands Medical Services provides shared living residential housing and medical courier services. We focus on dependable, respectful service and clear communication with every individual and organization we support.\n\nWe are also preparing to offer non-medical home care. Licensing for that service is currently pending, and it is not yet available for booking.",
      overviewImage: "/images/sections/about-team.webp",
      mission:
        "To provide dependable support and medical logistics services with professionalism, compassion, and respect for every individual.",
      vision:
        "To be a trusted name for residential support and medical logistics in the communities we serve, known for reliability and genuine care.",
      valuesHeading: "Our Core Values",
      values: [
        "Compassion | We treat every person with kindness, patience, and understanding.",
        "Integrity | We are honest and transparent in everything we do.",
        "Respect | We honor the dignity, privacy, and choices of every individual.",
        "Reliability | We follow through on our commitments and communicate clearly.",
        "Professionalism | We take pride in careful, responsible service delivery.",
      ],
      standardsHeading: "Professional Standards",
      standardsText:
        "Responsible service starts with preparation. Our driver has reported completing training in privacy and security, bloodborne pathogens, and infectious substance and temperature-control basics, and holds a Transportation Worker Identification Credential.",
      standardsImage: "/images/sections/professional-standards.webp",
      commitmentHeading: "Our Commitment to Compassionate Support",
      commitmentText:
        "Behind every request is a person who deserves to feel heard and respected. We listen first, communicate clearly, and approach every interaction with patience and care.",
      commitmentImage: "/images/sections/compassionate-support.webp",
      ctaHeading: "Let's Talk About Your Needs",
      ctaText: "Reach out to learn more about our services or to request a personalized quote.",
      ctaLabel: "Contact Us",
    },
  },
  services: {
    slug: "services",
    seoTitle: "Services | Residential Housing & Medical Courier | Trusted Hands",
    seoDescription:
      "Shared living residential housing, medical courier services, and non-medical home care (licensing pending). Request a personalized quote today.",
    content: {
      heroHeading: "Dependable Services. Compassionate Support.",
      heroText: "Support for everyday living and responsible medical logistics, tailored to your needs.",
      heroImage: "/images/pages/services-hero.webp",
      introText:
        "Every situation is different. Explore our services below, then request a quote or submit a service request and our team will follow up personally.",
      pricingHeading: "Pricing Tailored to Your Needs",
      pricingText:
        "We do not list fixed prices because every request is unique. Share a few details and we will prepare a personalized quote.",
      pricingCta: "Request a Quote",
    },
  },
  testimonials: {
    slug: "testimonials",
    seoTitle: "Testimonials | Trusted Hands Medical Services",
    seoDescription:
      "Read feedback from people who have worked with Trusted Hands Medical Services, or share your own experience.",
    content: {
      heroHeading: "Testimonials",
      heroText: "Hear from the people and organizations we support.",
      heroImage: "/images/pages/testimonials-hero.webp",
      emptyHeading: "Testimonials Coming Soon",
      emptyText:
        "We are a growing business and are collecting feedback from the people we serve. If you have worked with us, we would be grateful to hear about your experience.",
      formHeading: "Share Your Experience",
      formText:
        "Your feedback helps us improve and helps others learn about our services. Submissions are reviewed before they are published.",
    },
  },
  contact: {
    slug: "contact",
    seoTitle: "Contact & Book Online | Trusted Hands Medical Services",
    seoDescription:
      "Contact Trusted Hands Medical Services by phone or email, submit a service request, or book online. Request a personalized quote.",
    content: {
      heroHeading: "Contact Us",
      heroText: "Questions, quotes, or bookings — we are here to help.",
      heroImage: "/images/pages/contact-hero.webp",
      formHeading: "Send a Service Request",
      formText:
        "Tell us what you need and our team will contact you. Please do not include medical records, health histories, or other sensitive medical information.",
      bookingHeading: "Book Online",
      bookingText:
        "Select a service and your preferred date and time. Every booking is a request until our team confirms it with you directly.",
      sideImage: "/images/sections/contact-support.webp",
    },
  },
};
