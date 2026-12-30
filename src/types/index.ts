export interface Service {
  id: string;
  slug: string;
  title: string;
  category: 'digital' | 'ai';
  short_description: string | null;
  description: string | null;
  features: string[];
  problems_solved: string[];
  benefits: string[];
  process: { step: string; detail: string }[];
  tools: string[];
  icon: string | null;
  cover_image: string | null;
  sort_order: number;
  status: 'draft' | 'published';
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
}

export interface ProjectCategory {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category_id: string | null;
  client: string | null;
  summary: string | null;
  cover_image: string | null;
  gallery: string[];
  tags: string[];
  featured: boolean;
  status: 'draft' | 'published';
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  project_categories?: { name: string; slug: string } | null;
}

export type BlockType =
  | 'rich-text'
  | 'single-image'
  | 'multiple-images'
  | 'image-gallery'
  | 'masonry-gallery'
  | 'image-slider'
  | 'video-player'
  | 'pdf-viewer'
  | 'coin-viewer'
  | 'book-viewer'
  | 'hub-diagram'
  | 'google-map'
  | 'statistics'
  | 'html-embed'
  | 'spacer'
  | 'divider';

export interface CaseStudyBlock {
  id: string;
  type: BlockType;
  data: Record<string, unknown>;
}

export interface CaseStudy {
  id: string;
  project_id: string;
  title: string;
  blocks: CaseStudyBlock[];
  block_version: number;
  status: 'draft' | 'published';
  seo_title: string | null;
  seo_description: string | null;
  projects?: { slug: string; title: string } | null;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  quote: string;
  avatar_image: string | null;
  rating: number;
  status: 'draft' | 'published';
  sort_order: number;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  scope: string;
  sort_order: number;
  status: 'draft' | 'published';
}

export interface Enquiry {
  id: string;
  reference_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  budget: string | null;
  timeline: string | null;
  message: string;
  status: 'new' | 'in_progress' | 'closed';
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  read: boolean;
  created_at: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  category_id: string | null;
  tags: string[];
  status: 'draft' | 'published';
  publish_at: string | null;
  published_at: string | null;
  related_posts: string[];
  seo_title: string | null;
  seo_description: string | null;
  blog_categories?: { name: string; slug: string } | null;
}

export interface SeoSetting {
  id: string;
  page_key: string;
  title: string | null;
  description: string | null;
  primary_keyword: string | null;
  supporting_keywords: string[];
  canonical_url: string | null;
  social_image: string | null;
  robots: string;
  structured_data: Record<string, unknown>;
}

export interface SiteSettings {
  site_name: string;
  tagline: string;
  email: string;
  whatsapp_number: string;
  whatsapp_message: string;
  phone: string;
  address: string;
  social_links: Record<string, string>;
  counters: {
    projects_completed: number;
    services_offered: number;
    industries_served: number;
    client_satisfaction: number;
  };
  ga4_measurement_id: string;
  about: {
    who_we_are: string;
    vision: string;
    mission: string;
    philosophy: string;
    why_maharavi: string;
  };
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string | null;
  caption: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  username: string;
  role: 'admin' | 'editor';
}
