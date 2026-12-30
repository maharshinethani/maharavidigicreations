/*
# Seed default content

1. Data seeded
- `services`: all eight services (5 digital + 3 AI) with slugs, descriptions, features, process, tools, SEO defaults.
- `project_categories`: the six portfolio categories.
- `faqs`: default home FAQs covering services, pricing, timeline, revisions, support, SEO, AI, process.
- `site_settings`: single row with editable defaults (contact placeholders, counters, analytics).
- `seo_settings`: global default SEO entry.

2. Security
- No changes; tables and policies already exist.

3. Notes
- Idempotent: uses ON CONFLICT on unique slugs/keys so re-running does not duplicate.
- Contact details are clearly-marked placeholder values the owner edits in Admin > Website Settings.
*/

INSERT INTO public.services (slug, title, category, short_description, description, features, problems_solved, benefits, process, tools, icon, sort_order, status, seo_title, seo_description, seo_keywords)
VALUES
('website-development', 'Website Development', 'digital',
 'Fast, responsive, conversion-focused websites built with modern technology.',
 'We design and develop business websites, portfolio websites, e-commerce stores, landing pages and custom web applications. Every build is responsive, performance-optimized and deployed with care, including redesigns, deployment and ongoing maintenance.',
 '["Business websites","Portfolio websites","E-commerce websites","Landing pages","Custom web applications","Responsive development","Website redesign","Deployment & maintenance"]'::jsonb,
 '["Outdated or slow websites","Poor mobile experience","Low conversion rates","No technical support"]'::jsonb,
 '["Modern, premium design","Fast loading pages","SEO-ready structure","Ongoing support"]'::jsonb,
 '[{"step":"Discovery","detail":"We understand your business, audience and goals."},{"step":"Design","detail":"Wireframes and premium visual design."},{"step":"Development","detail":"Clean, fast, scalable build."},{"step":"Launch","detail":"Deployment, testing and handover."}]'::jsonb,
 '["React","Vite","TypeScript","Tailwind CSS","Supabase"]'::jsonb,
 'Globe', 1, 'published',
 'Website Development Company | Website Development Services - Maharavi Digi Solutions',
 'Custom website development services for businesses in India and Dubai. Business websites, e-commerce, landing pages and web applications designed, built and deployed by experts.',
 'Website Development Company, Website Development Services, Custom Website Development, Business Website Design, Ecommerce Website Development, Website Development in Vijayawada, Website Development in India'),
('logo-designing', 'Logo Designing', 'digital',
 'Memorable, brand-ready logos crafted to represent your business perfectly.',
 'We create business logos, startup logos, minimalist and modern logo concepts, brand marks and complete logo variation sets — delivered as brand-ready files for every use.',
 '["Business logos","Startup logos","Minimalist logos","Modern logo concepts","Brand marks","Logo variations","Brand-ready files"]'::jsonb,
 '["Generic template logos","Inconsistent brand marks","Unusable file formats"]'::jsonb,
 '["Distinctive identity","Scalable vector files","Full ownership","Fast delivery"]'::jsonb,
 '[{"step":"Brief","detail":"We learn your story, values and audience."},{"step":"Concepts","detail":"Multiple original directions explored."},{"step":"Refinement","detail":"Chosen concept refined with your feedback."},{"step":"Delivery","detail":"All file formats and variations handed over."}]'::jsonb,
 '["Illustrator","Figma","Vector workflows"]'::jsonb,
 'PenTool', 2, 'published',
 'Professional Logo Design Services | Logo Design Company - Maharavi Digi Solutions',
 'Professional logo design services for startups and businesses. Custom business logo design, modern logo concepts and complete brand-ready file delivery.',
 'Professional Logo Design Services, Logo Design Company, Business Logo Design, Custom Logo Designer, Modern Logo Design, Startup Logo Design'),
('brand-identity', 'Brand Identity', 'digital',
 'Complete brand identity systems: color, type, guidelines and assets.',
 'We build complete brand identities — color systems, typography, visual identity, brand guidelines, stationery design and every asset your brand needs to look consistent everywhere.',
 '["Complete brand identity","Color systems","Typography","Visual identity","Brand guidelines","Stationery design","Brand assets"]'::jsonb,
 '["Inconsistent visual presence","No brand guidelines","Unprofessional collateral"]'::jsonb,
 '["Consistent branding","Professional perception","Ready-to-use guidelines"]'::jsonb,
 '[{"step":"Audit","detail":"Review of current brand presence."},{"step":"Strategy","detail":"Positioning and personality definition."},{"step":"System","detail":"Colors, type and visual language."},{"step":"Guidelines","detail":"Documented rules and asset library."}]'::jsonb,
 '["Figma","Illustrator","Brand documentation"]'::jsonb,
 'Palette', 3, 'published',
 'Brand Identity Design Agency | Branding Services - Maharavi Digi Solutions',
 'Brand identity design agency offering complete branding services: color systems, typography, visual identity design and brand guidelines for growing businesses.',
 'Brand Identity Design Agency, Branding Services, Business Branding, Complete Brand Identity, Visual Identity Design, Brand Guidelines Design'),
('cards-menu-invitations', 'Cards, Menu & Invitation Design', 'digital',
 'Beautiful print and digital designs for every occasion.',
 'From wedding invitations and digital invites to visiting cards, business cards and restaurant menus — we design custom graphics that make every occasion and business touchpoint memorable.',
 '["Wedding invitations","Digital invitations","Visiting cards","Business cards","Restaurant menus","Event invitations","Custom graphic design"]'::jsonb,
 '["Generic templates","Print-ready issues","Off-brand designs"]'::jsonb,
 '["Print-ready files","Distinctive designs","Fast turnaround"]'::jsonb,
 '[{"step":"Requirement","detail":"Occasion, style and content gathered."},{"step":"Design","detail":"Custom concepts created."},{"step":"Review","detail":"Revisions until perfect."},{"step":"Files","detail":"Print and digital ready delivery."}]'::jsonb,
 '["Illustrator","InDesign","Photoshop"]'::jsonb,
 'CreditCard', 4, 'published',
 'Wedding Invitation Design | Visiting Card & Menu Design - Maharavi Digi Solutions',
 'Wedding invitation design, digital invitations, visiting card design, business card design and restaurant menu design services. Custom graphic design, print-ready.',
 'Wedding Invitation Design, Digital Wedding Invitations, Visiting Card Design, Business Card Design, Restaurant Menu Design, Custom Invitation Design, Graphic Design Services'),
('seo-optimization', 'SEO Optimization', 'digital',
 'Technical, on-page, off-page and local SEO that grows organic traffic.',
 'Complete SEO optimization services: technical SEO audits, on-page and off-page optimization, local SEO, keyword research, content optimization, website performance tuning and Search Console integration.',
 '["Technical SEO","On-page SEO","Off-page SEO","Local SEO","Keyword research","Content optimization","Website performance","Search Console integration"]'::jsonb,
 '["Invisible in search results","Slow pages","Missing local presence"]'::jsonb,
 '["Higher rankings","More organic leads","Measurable growth"]'::jsonb,
 '[{"step":"Audit","detail":"Full technical and content audit."},{"step":"Research","detail":"Keyword and competitor analysis."},{"step":"Optimize","detail":"On-page, technical and local fixes."},{"step":"Monitor","detail":"Tracking and continuous improvement."}]'::jsonb,
 '["Search Console","GA4","Schema.org","Lighthouse"]'::jsonb,
 'Search', 5, 'published',
 'SEO Optimization Services | SEO Company - Maharavi Digi Solutions',
 'SEO optimization services from a results-focused SEO company. Technical SEO, on-page SEO, local SEO services and complete website SEO audits.',
 'SEO Optimization Services, SEO Company, Technical SEO Services, On Page SEO, Local SEO Services, Search Engine Optimization Agency, Website SEO Audit'),
('ai-video-generation', 'AI Video Generation', 'ai',
 'Cinematic AI videos, ads and UGC-style content produced fast.',
 'We produce AI advertisements, product videos, UGC-style videos, cinematic AI videos, promotional content and social media videos that used to take weeks — delivered in days.',
 '["AI advertisements","Product videos","UGC-style videos","Cinematic AI videos","Promotional videos","Brand storytelling","Social media video content"]'::jsonb,
 '["Expensive video production","Slow turnaround","Inconsistent content supply"]'::jsonb,
 '["Cost-effective production","Fast delivery","Scroll-stopping content"]'::jsonb,
 '[{"step":"Concept","detail":"Script and visual direction."},{"step":"Generation","detail":"AI production with quality control."},{"step":"Edit","detail":"Sound, cuts and polish."},{"step":"Deliver","detail":"Formats for every platform."}]'::jsonb,
 '["Runway","Sora-class models","ElevenLabs","CapCut"]'::jsonb,
 'Video', 6, 'published',
 'AI Video Generation Services | AI Video Creation Agency - Maharavi Digi Solutions',
 'AI video generation services: AI advertisement creation, AI product videos, UGC-style videos and cinematic AI video production for brands and startups.',
 'AI Video Generation Services, AI Video Creation Agency, AI Advertisement Creation, AI Product Video Creation, AI UGC Video Creation, AI Promotional Videos, Cinematic AI Video Production'),
('ai-calling-agents', 'AI Calling Agents', 'ai',
 'AI voice agents that handle inbound and outbound calls 24/7.',
 'We build and deploy AI voice agents for inbound and outbound calling, customer support, lead qualification and appointment scheduling — with clear integration guidance and real deployment requirements explained up front.',
 '["AI voice agents","Inbound calling agents","Outbound calling agents","Customer support agents","Lead qualification","Appointment scheduling","Business call workflows"]'::jsonb,
 '["Missed calls","Slow response times","Expensive call centers"]'::jsonb,
 '["24/7 availability","Consistent call handling","Lower costs"]'::jsonb,
 '[{"step":"Discovery","detail":"Call flows and use cases mapped."},{"step":"Build","detail":"Agent configured with your knowledge."},{"step":"Integrate","detail":"Phone system and CRM integrations."},{"step":"Deploy","detail":"Testing, launch and monitoring."}]'::jsonb,
 '["Twilio","Vapi","Retell AI","CRM integrations"]'::jsonb,
 'PhoneCall', 7, 'published',
 'AI Calling Agents | AI Voice Agent Development - Maharavi Digi Solutions',
 'AI calling agents and AI voice agent development: phone call automation, AI customer support agents, outbound calling solutions and appointment booking agents.',
 'AI Calling Agents, AI Voice Agent Development, AI Phone Call Automation, AI Customer Support Agents, AI Outbound Calling Solutions, AI Appointment Booking Agents, AI Inbound Voice Agents'),
('ai-working-agents', 'AI Working Agents', 'ai',
 'Custom AI agents that automate real business workflows.',
 'We develop custom AI agents: research agents, business workflow agents, intelligent task execution, information processing and multi-step AI workflows that boost business productivity.',
 '["Custom AI agents","Research agents","Business workflow agents","Intelligent task execution","Information processing","Multi-step AI workflows","Business productivity"]'::jsonb,
 '["Repetitive manual work","Slow research cycles","Error-prone processes"]'::jsonb,
 '["Hours saved weekly","Reliable outputs","Scalable automation"]'::jsonb,
 '[{"step":"Analysis","detail":"Workflow and data assessment."},{"step":"Design","detail":"Agent architecture and guardrails."},{"step":"Build","detail":"Development and internal testing."},{"step":"Operate","detail":"Deployment with monitoring."}]'::jsonb,
 '["LLM APIs","LangGraph-class orchestration","Automation tools"]'::jsonb,
 'Bot', 8, 'published',
 'AI Agent Development Services | Custom AI Agents - Maharavi Digi Solutions',
 'AI agent development services: custom AI agents, AI business agents, workflow agents and intelligent AI solutions for business task automation.',
 'AI Agent Development Services, Custom AI Agents, AI Business Agents, AI Workflow Agents, Intelligent AI Solutions, Custom Business AI Automation, AI Task Automation Agents')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.project_categories (name, slug, sort_order) VALUES
  ('Web Development', 'web-development', 1),
  ('Branding & Logo Design', 'branding-logo-design', 2),
  ('Graphic Design', 'graphic-design', 3),
  ('AI Video Projects', 'ai-video-projects', 4),
  ('AI Solutions', 'ai-solutions', 5),
  ('Other Digital Projects', 'other-digital-projects', 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.faqs (question, answer, scope, sort_order) VALUES
  ('What services does Maharavi Digi Solutions offer?', 'We offer website development, logo designing, brand identity, cards/menu/invitation design, SEO optimization, AI video generation, AI calling agents and AI working agents.', 'home', 1),
  ('How much does a project cost?', 'Every project is scoped individually based on requirements, pages and complexity. Share your requirements through the contact form and we will send a detailed quote.', 'home', 2),
  ('How long does a typical project take?', 'A business website typically takes 1-3 weeks; branding projects 1-2 weeks. AI projects vary by scope. You receive a clear timeline before work begins.', 'home', 3),
  ('How many revisions are included?', 'Our packages include structured revision rounds so the final result matches your vision. The exact number is confirmed in your quote.', 'home', 4),
  ('Do you provide support after launch?', 'Yes. Every project includes post-launch support, and we offer ongoing maintenance plans for websites and AI systems.', 'home', 5),
  ('Will my website be SEO optimized?', 'Yes. All websites are built with technical SEO best practices: meta tags, structured data, performance optimization and Search Console integration.', 'home', 6),
  ('How do AI solutions actually work?', 'AI solutions use modern language and voice models connected to your business data and tools through secure integrations, with clear deployment requirements explained before starting.', 'home', 7),
  ('What is the project process?', 'Every project follows four steps: discovery, design/development, review and launch — with clear communication at each stage.', 'home', 8)
ON CONFLICT DO NOTHING;

INSERT INTO public.site_settings (id, data) VALUES (
  1,
  '{
    "site_name": "Maharavi Digi Solutions",
    "tagline": "Innovate. Design. Deliver.",
    "email": "hello@maharavidigisolutions.com",
    "whatsapp_number": "910000000000",
    "whatsapp_message": "Hello Maharavi Digi Solutions! I would like to discuss a project.",
    "phone": "+91 00000 00000",
    "address": "Vijayawada, Andhra Pradesh, India",
    "social_links": {"instagram": "", "linkedin": "", "twitter": "", "youtube": "", "facebook": ""},
    "counters": {"projects_completed": 0, "services_offered": 8, "industries_served": 0, "client_satisfaction": 0},
    "ga4_measurement_id": "",
    "about": {
      "who_we_are": "Maharavi Digi Solutions is a creative digital solutions agency building premium websites, brands and intelligent AI experiences for businesses in India and beyond.",
      "vision": "To become the most trusted digital partner for ambitious businesses across India and international markets.",
      "mission": "To deliver exceptional digital experiences through design, technology and intelligent automation.",
      "philosophy": "We believe great digital products are built at the intersection of creativity, strategy and engineering — never compromising one for another.",
      "why_maharavi": "Premium design quality, honest communication, fast clean delivery and real AI expertise under one roof."
    }
  }'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.seo_settings (page_key, title, description, primary_keyword, robots) VALUES
  ('global', 'Maharavi Digi Solutions | Digital Agency in India', 'Creative digital solutions and intelligent AI experiences. Website development, branding, SEO and AI solutions for businesses in India and Dubai.', 'Digital Solutions Company', 'index,follow')
ON CONFLICT (page_key) DO NOTHING;
