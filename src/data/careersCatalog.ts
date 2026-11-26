import { CareerCategoryId, CareerProfile } from '../types/career.ts';

export interface CareerCategoryInfo {
  id: CareerCategoryId;
  name: string;
  shortDesc: string;
  outlook: string;
  image: string;
}

export const CAREER_CATEGORIES: CareerCategoryInfo[] = [
  {
    id: 'engineering-tech',
    name: 'Engineering and Technology',
    shortDesc: 'Build scalable software, cloud systems, semiconductors, and modern infrastructure.',
    outlook: 'High demand across cloud computing, cybersecurity, and embedded systems.',
    image: '/src/assets/images/domain_tech_ai_1795602348273.jpg',
  },
  {
    id: 'ai-ml',
    name: 'Artificial Intelligence and Machine Learning',
    shortDesc: 'Design intelligent models, data pipelines, and applied automation systems.',
    outlook: 'Fastest-expanding technology specialization with global research and industry adoption.',
    image: '/src/assets/images/domain_tech_ai_1795602348273.jpg',
  },
  {
    id: 'medical-healthcare',
    name: 'Medical and Healthcare',
    shortDesc: 'Deliver clinical care, diagnostics, public health leadership, and biomedical innovation.',
    outlook: 'Resilient, mission-critical careers spanning hospitals, biotech, and digital health.',
    image: '/src/assets/images/domain_science_design_1795602348603.jpg',
  },
  {
    id: 'business-management',
    name: 'Business and Management',
    shortDesc: 'Lead products, strategy, operations, and high-performing organizational teams.',
    outlook: 'Strong trajectory from analyst roles to executive and entrepreneurial leadership.',
    image: '/src/assets/images/domain_business_finance_1795602348743.jpg',
  },
  {
    id: 'government-jobs',
    name: 'Government Jobs',
    shortDesc: 'Serve in civil administration, diplomacy, public policy, defense, and regulatory bodies.',
    outlook: 'High societal impact, structured progression, and long-term institutional stability.',
    image: '/src/assets/images/domain_business_finance_1795602348743.jpg',
  },
  {
    id: 'design-creativity',
    name: 'Design and Creativity',
    shortDesc: 'Craft intuitive digital interfaces, brand systems, architecture, and visual media.',
    outlook: 'Growing need for human-centered product designers and creative technologists.',
    image: '/src/assets/images/domain_science_design_1795602348603.jpg',
  },
  {
    id: 'finance-accounting',
    name: 'Finance and Accounting',
    shortDesc: 'Manage capital markets, corporate valuation, auditing, and quantitative risk.',
    outlook: 'Global demand across investment banking, fintech, advisory, and corporate finance.',
    image: '/src/assets/images/domain_business_finance_1795602348743.jpg',
  },
  {
    id: 'science-research',
    name: 'Science and Research',
    shortDesc: 'Advance discovery in biotechnology, physics, climate science, and academic inquiry.',
    outlook: 'Expanding R&D investment in clean energy, genomics, and space exploration.',
    image: '/src/assets/images/domain_science_design_1795602348603.jpg',
  },
];

export const CAREERS_CATALOG: CareerProfile[] = [
  // Engineering and Technology
  {
    id: 'software-engineer',
    name: 'Full-Stack Software Engineer',
    category: 'Engineering and Technology',
    categoryId: 'engineering-tech',
    description:
      'Designs, builds, tests, and maintains end-to-end web and distributed software applications across frontend interfaces, backend APIs, and cloud databases.',
    requiredSkills: ['TypeScript / JavaScript', 'React or Next.js', 'Node.js / Python', 'SQL & PostgreSQL', 'Git & CI/CD', 'System Design'],
    educationalQualifications: 'B.Tech / B.E. in Computer Science, BCA/MCA, or equivalent portfolio with strong computer science fundamentals.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹6L – ₹14L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹15L – ₹32L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$85,000 – $125,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$155,000 – $220,000 / yr' },
    ],
    futureOpportunities: 'Staff Engineer, Engineering Manager, Solutions Architect, or SaaS Technical Founder.',
    difficultyLevel: 'Moderate',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'cloud-devops-architect',
    name: 'Cloud & DevOps Engineer',
    category: 'Engineering and Technology',
    categoryId: 'engineering-tech',
    description:
      'Automates software delivery pipelines, manages containerized cloud infrastructure, and ensures high availability, security, and observability for production systems.',
    requiredSkills: ['Linux & Networking', 'Docker & Kubernetes', 'AWS / GCP / Azure', 'Terraform (IaC)', 'CI/CD Pipelines', 'Monitoring & SRE'],
    educationalQualifications: 'B.Tech in CS/IT or Electronics with cloud practitioner and Kubernetes certifications.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹6.5L – ₹13L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹16L – ₹34L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$90,000 – $120,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$150,000 – $210,000 / yr' },
    ],
    futureOpportunities: 'Principal Cloud Architect, VP of Infrastructure, Site Reliability Lead.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'cybersecurity-analyst',
    name: 'Cybersecurity Engineer',
    category: 'Engineering and Technology',
    categoryId: 'engineering-tech',
    description:
      'Protects enterprise networks, cloud applications, and sensitive user data by identifying vulnerabilities, conducting threat modeling, and responding to incidents.',
    requiredSkills: ['Network Security', 'Penetration Testing', 'Identity & Access Management', 'Python / Bash', 'SIEM Tools', 'Cloud Security'],
    educationalQualifications: 'B.Tech in Cybersecurity / CS, supplemented by Security+, CEH, or OSCP certifications.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹5.5L – ₹12L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹14L – ₹28L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$82,000 – $115,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$145,000 – $195,000 / yr' },
    ],
    futureOpportunities: 'Chief Information Security Officer (CISO), Security Architect, Red Team Lead.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'embedded-robotics-engineer',
    name: 'Robotics & Embedded Systems Engineer',
    category: 'Engineering and Technology',
    categoryId: 'engineering-tech',
    description:
      'Develops firmware, sensor fusion pipelines, and real-time control software for autonomous hardware, drones, EVs, and industrial robotics.',
    requiredSkills: ['C / C++', 'RTOS & Microcontrollers', 'ROS2', 'Control Theory', 'PCB & Hardware Interfacing', 'Computer Vision'],
    educationalQualifications: 'B.Tech / M.Tech in Electronics, Mechatronics, Mechanical, or Robotics Engineering.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹5L – ₹11L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹13L – ₹26L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$85,000 – $118,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$140,000 – $190,000 / yr' },
    ],
    futureOpportunities: 'Autonomous Systems Lead, Hardware-Software Architect, Deep-Tech Startup Founder.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'High',
  },

  // Artificial Intelligence and Machine Learning
  {
    id: 'machine-learning-engineer',
    name: 'Machine Learning Engineer',
    category: 'Artificial Intelligence and Machine Learning',
    categoryId: 'ai-ml',
    description:
      'Trains, fine-tunes, evaluates, and deploys predictive models and LLM-powered systems into scalable real-world products.',
    requiredSkills: ['Python', 'PyTorch / TensorFlow', 'Linear Algebra & Probability', 'LLM Fine-Tuning & RAG', 'MLOps', 'Data Engineering'],
    educationalQualifications: 'B.Tech / M.S. in Computer Science, Data Science, or Applied Mathematics with strong ML portfolio.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹8L – ₹18L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹20L – ₹42L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$110,000 – $145,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$175,000 – $260,000 / yr' },
    ],
    futureOpportunities: 'Principal AI Architect, Applied AI Research Lead, Head of Machine Learning.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'Exponential',
  },
  {
    id: 'data-scientist',
    name: 'Data Scientist',
    category: 'Artificial Intelligence and Machine Learning',
    categoryId: 'ai-ml',
    description:
      'Transforms complex structured and unstructured datasets into statistical insights, experimentation frameworks, and business-critical forecasts.',
    requiredSkills: ['Python / R', 'SQL', 'Statistical Inference & A/B Testing', 'Scikit-Learn', 'Data Visualization', 'Feature Engineering'],
    educationalQualifications: 'Bachelor’s or Master’s in Statistics, Data Science, Economics, Engineering, or Mathematics.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹7L – ₹15L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹16L – ₹32L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$95,000 – $128,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$155,000 – $215,000 / yr' },
    ],
    futureOpportunities: 'Lead Data Scientist, Director of Analytics, Chief Data Officer.',
    difficultyLevel: 'Moderate',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'ai-product-engineer',
    name: 'Applied Generative AI Engineer',
    category: 'Artificial Intelligence and Machine Learning',
    categoryId: 'ai-ml',
    description:
      'Builds intelligent copilots, agentic workflows, multimodal pipelines, and retrieval-augmented enterprise applications using foundation models.',
    requiredSkills: ['TypeScript & Python', 'Foundation Model APIs', 'Vector Databases', 'Prompt & Eval Engineering', 'API Architecture', 'Guardrails'],
    educationalQualifications: 'B.Tech / B.Sc in CS or self-taught software engineers with deployed AI projects.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹8L – ₹16L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹18L – ₹38L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$105,000 – $140,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$170,000 – $240,000 / yr' },
    ],
    futureOpportunities: 'AI Staff Engineer, AI Product Architect, Applied AI Founder.',
    difficultyLevel: 'Moderate',
    careerGrowthPotential: 'Exponential',
  },

  // Medical and Healthcare
  {
    id: 'medical-doctor',
    name: 'Physician & Clinical Specialist',
    category: 'Medical and Healthcare',
    categoryId: 'medical-healthcare',
    description:
      'Diagnoses and treats acute and chronic health conditions, prescribes evidence-based therapies, and leads patient care teams.',
    requiredSkills: ['Clinical Diagnostics', 'Human Anatomy & Physiology', 'Patient Empathy & Communication', 'Medical Ethics', 'Emergency Decision-Making'],
    educationalQualifications: 'MBBS / MD (India & Commonwealth) or BS + MD/DO + Residency (United States) with licensing exams.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹8L – ₹14L / yr' },
      { country: 'India', level: 'Senior-Level', range: '₹24L – ₹60L+ / yr' },
      { country: 'United States', level: 'Mid-Level', range: '$210,000 – $290,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$300,000 – $450,000+ / yr' },
    ],
    futureOpportunities: 'Department Chief, Academic Medical Researcher, Telehealth Clinical Director.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'High',
  },
  {
    id: 'biomedical-engineer',
    name: 'Biomedical & Health-Tech Engineer',
    category: 'Medical and Healthcare',
    categoryId: 'medical-healthcare',
    description:
      'Combines engineering principles with medical biology to design diagnostic devices, prosthetics, imaging systems, and wearable health sensors.',
    requiredSkills: ['Biomedical Instrumentation', 'Signal Processing', 'CAD & Prototyping', 'Python / MATLAB', 'Regulatory Standards (FDA/ISO)'],
    educationalQualifications: 'B.Tech / B.S. or Master’s in Biomedical Engineering, Bioengineering, or Biotechnology.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹4.5L – ₹9L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹11L – ₹22L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$72,000 – $95,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$118,000 – $158,000 / yr' },
    ],
    futureOpportunities: 'MedTech R&D Lead, Clinical Systems Director, Medical Device Entrepreneur.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'High',
  },
  {
    id: 'public-health-epidemiologist',
    name: 'Public Health & Epidemiology Specialist',
    category: 'Medical and Healthcare',
    categoryId: 'medical-healthcare',
    description:
      'Investigates disease patterns, designs community health interventions, and informs national and global healthcare policy using biostatistics.',
    requiredSkills: ['Biostatistics', 'Epidemiological Modeling', 'Health Policy Analysis', 'R / SAS / Python', 'Grant & Research Writing'],
    educationalQualifications: 'Bachelor’s in Life Sciences / Medicine followed by Master of Public Health (MPH) or PhD.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹5L – ₹10L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹12L – ₹22L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$65,000 – $88,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$105,000 – $145,000 / yr' },
    ],
    futureOpportunities: 'WHO/Global Health Advisor, State Epidemiologist, Health Analytics Director.',
    difficultyLevel: 'Moderate',
    careerGrowthPotential: 'High',
  },

  // Business and Management
  {
    id: 'product-manager',
    name: 'Product Manager',
    category: 'Business and Management',
    categoryId: 'business-management',
    description:
      'Defines product vision, prioritizes roadmaps based on customer research and data, and aligns engineering, design, and business teams.',
    requiredSkills: ['Product Strategy', 'User Research', 'SQL & Product Analytics', 'Wireframing', 'Agile Execution', 'Stakeholder Alignment'],
    educationalQualifications: 'Bachelor’s in Engineering, Business, or Design; MBA or proven product shipping experience helps.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹10L – ₹18L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹22L – ₹45L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$100,000 – $135,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$165,000 – $235,000 / yr' },
    ],
    futureOpportunities: 'Group Product Manager, VP of Product, Chief Product Officer (CPO).',
    difficultyLevel: 'Moderate',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'management-consultant',
    name: 'Management & Strategy Consultant',
    category: 'Business and Management',
    categoryId: 'business-management',
    description:
      'Advises executive leadership on market entry, operational turnaround, pricing strategy, and digital transformation across industries.',
    requiredSkills: ['Structured Problem Solving', 'Financial Modeling', 'Market Sizing', 'Executive Storytelling', 'Excel & Presentation Design'],
    educationalQualifications: 'Top-tier Bachelor’s in Business, Economics, or Engineering; often followed by an MBA.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹10L – ₹20L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹25L – ₹50L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$95,000 – $130,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$175,000 – $260,000 / yr' },
    ],
    futureOpportunities: 'Partner at Consulting Firm, Corporate Strategy VP, Private Equity Operating Executive.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'digital-growth-strategist',
    name: 'Growth & Digital Marketing Lead',
    category: 'Business and Management',
    categoryId: 'business-management',
    description:
      'Drives customer acquisition, retention funnels, brand positioning, and revenue attribution across paid, organic, and lifecycle channels.',
    requiredSkills: ['Performance Analytics', 'SEO & Content Strategy', 'Conversion Rate Optimization', 'CRM & Lifecycle', 'A/B Experimentation'],
    educationalQualifications: 'BBA / B.Com / B.A. / B.Tech with hands-on campaign portfolio and analytics certifications.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹4.5L – ₹9L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹12L – ₹24L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$62,000 – $85,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$125,000 – $175,000 / yr' },
    ],
    futureOpportunities: 'Head of Growth, Chief Marketing Officer (CMO), Brand Consultancy Founder.',
    difficultyLevel: 'Beginner Friendly',
    careerGrowthPotential: 'High',
  },

  // Government Jobs
  {
    id: 'civil-services-officer',
    name: 'Civil Services & Public Administration Officer (IAS / IPS / IFS)',
    category: 'Government Jobs',
    categoryId: 'government-jobs',
    description:
      'Formulates and implements public policy, leads district and ministry governance, manages public programs, and represents national administration.',
    requiredSkills: ['Public Policy & Governance', 'Constitutional & Legal Literacy', 'Analytical Essay Writing', 'Crisis Management', 'Ethical Leadership'],
    educationalQualifications: 'Bachelor’s degree in any recognized discipline plus clearing UPSC Civil Services / equivalent national exam.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹10L – ₹14L / yr (plus perks)' },
      { country: 'India', level: 'Senior-Level', range: '₹22L – ₹34L+ / yr (Cabinet/Secretary)' },
      { country: 'United States', level: 'Entry-Level', range: '$65,000 – $85,000 / yr (GS-9/11)' },
      { country: 'United States', level: 'Senior-Level', range: '$145,000 – $195,000 / yr (SES)' },
    ],
    futureOpportunities: 'District Magistrate, Ministry Joint Secretary, Ambassador, International Policy Advisor.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'Steady',
  },
  {
    id: 'public-sector-banking-officer',
    name: 'Central Bank & Regulatory Economist (RBI / SEBI / Federal)',
    category: 'Government Jobs',
    categoryId: 'government-jobs',
    description:
      'Oversees monetary policy, financial market regulation, banking supervision, and macroeconomic research in national institutions.',
    requiredSkills: ['Macroeconomics', 'Financial Regulation', 'Quantitative Aptitude', 'Data Interpretation', 'Policy Drafting'],
    educationalQualifications: 'Bachelor’s or Master’s in Economics, Finance, Commerce, or Engineering + competitive regulatory exams.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹12L – ₹18L / yr (Grade B)' },
      { country: 'India', level: 'Senior-Level', range: '₹28L – ₹45L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$78,000 – $105,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$150,000 – $210,000 / yr' },
    ],
    futureOpportunities: 'Executive Director at Central Bank, IMF/World Bank Policy Economist.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'High',
  },
  {
    id: 'psu-engineering-scientist',
    name: 'Public Sector Aerospace & Defense Scientist (ISRO / DRDO / NASA)',
    category: 'Government Jobs',
    categoryId: 'government-jobs',
    description:
      'Designs propulsion systems, satellite payloads, national communication networks, and defense instrumentation for public research agencies.',
    requiredSkills: ['Applied Physics & Math', 'Thermodynamics / Avionics', 'MATLAB / Simulink', 'CAD & FEA', 'Systems Engineering'],
    educationalQualifications: 'B.Tech / M.Tech with strong GATE score or agency-specific scientist recruitment examinations.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹9L – ₹13L / yr' },
      { country: 'India', level: 'Senior-Level', range: '₹20L – ₹32L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$75,000 – $98,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$135,000 – $180,000 / yr' },
    ],
    futureOpportunities: 'Mission Director, Distinguished Scientist, National Program Lead.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'High',
  },

  // Design and Creativity
  {
    id: 'ui-ux-product-designer',
    name: 'UI/UX & Product Designer',
    category: 'Design and Creativity',
    categoryId: 'design-creativity',
    description:
      'Crafts accessible, intuitive digital interfaces, design systems, and end-to-end user journeys grounded in usability testing and typography.',
    requiredSkills: ['Figma & Prototyping', 'Design Systems', 'Information Architecture', 'User Research', 'Accessibility (WCAG)', 'Interaction Design'],
    educationalQualifications: 'B.Des / B.F.A. / B.Tech or strong case-study portfolio demonstrating solved user problems.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹5.5L – ₹12L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹14L – ₹28L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$78,000 – $108,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$140,000 – $195,000 / yr' },
    ],
    futureOpportunities: 'Staff Product Designer, Head of Design, VP of Experience.',
    difficultyLevel: 'Moderate',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'brand-motion-director',
    name: 'Brand Identity & Motion Designer',
    category: 'Design and Creativity',
    categoryId: 'design-creativity',
    description:
      'Shapes visual brand languages, kinetic typography, editorial campaigns, and 3D/2D motion assets for tech companies and studios.',
    requiredSkills: ['Adobe Creative Suite', 'After Effects / Rive', 'Typography & Grid Systems', 'Brand Strategy', '3D Basics (Blender)'],
    educationalQualifications: 'Degree in Visual Communication, Graphic Design, or curated creative showreel.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹4L – ₹8.5L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹10L – ₹22L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$60,000 – $82,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$115,000 – $160,000 / yr' },
    ],
    futureOpportunities: 'Creative Director, Design Studio Founder, Brand Systems Consultant.',
    difficultyLevel: 'Beginner Friendly',
    careerGrowthPotential: 'High',
  },
  {
    id: 'architectural-spatial-designer',
    name: 'Sustainable Architect & Spatial Designer',
    category: 'Design and Creativity',
    categoryId: 'design-creativity',
    description:
      'Designs energy-efficient buildings, urban public spaces, and human-centric interior environments combining aesthetics with structural rigor.',
    requiredSkills: ['AutoCAD & Revit', '3D Spatial Modeling', 'Sustainable Materials', 'Building Codes', 'Client Visualization'],
    educationalQualifications: 'B.Arch (5-year professional degree) with architectural licensing (COA / NCARB).',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹4L – ₹8L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹10L – ₹20L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$62,000 – $82,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$110,000 – $155,000 / yr' },
    ],
    futureOpportunities: 'Principal Architect, Urban Design Director, Green Building Consultant.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'Steady',
  },

  // Finance and Accounting
  {
    id: 'investment-banking-analyst',
    name: 'Investment Banking & Corporate Finance Analyst',
    category: 'Finance and Accounting',
    categoryId: 'finance-accounting',
    description:
      'Builds complex valuation models, advises on mergers, acquisitions, and capital raises, and prepares institutional deal memoranda.',
    requiredSkills: ['Financial Statement Modeling', 'DCF & Comps Valuation', 'Excel & Capital IQ', 'Accounting Fundamentals', 'Deal Structuring'],
    educationalQualifications: 'B.Com / BBA / Economics / Engineering + CFA or MBA in Finance.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹10L – ₹20L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹25L – ₹55L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$110,000 – $150,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$220,000 – $400,000+ / yr' },
    ],
    futureOpportunities: 'Private Equity Associate, Venture Capital Investor, Chief Financial Officer (CFO).',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'chartered-accountant-cpa',
    name: 'Chartered Accountant (CA) / CPA & Tax Advisor',
    category: 'Finance and Accounting',
    categoryId: 'finance-accounting',
    description:
      'Leads statutory audits, corporate taxation strategy, financial compliance, and advisory for startups and multinational enterprises.',
    requiredSkills: ['IFRS / GAAP / IndAS', 'Taxation & Compliance', 'Forensic Auditing', 'Financial Reporting', 'ERP Systems'],
    educationalQualifications: 'B.Com plus Chartered Accountancy (ICAI) or Certified Public Accountant (CPA) credential.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹8L – ₹14L / yr' },
      { country: 'India', level: 'Senior-Level', range: '₹22L – ₹50L+ / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$68,000 – $88,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$130,000 – $200,000 / yr' },
    ],
    futureOpportunities: 'Audit Partner, Corporate Controller, VP of Finance, Independent Practice.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'High',
  },
  {
    id: 'quantitative-risk-analyst',
    name: 'Quantitative Finance & Risk Analyst',
    category: 'Finance and Accounting',
    categoryId: 'finance-accounting',
    description:
      'Uses stochastic calculus, algorithmic modeling, and statistical risk engines to price derivatives and manage institutional portfolios.',
    requiredSkills: ['Python / C++', 'Probability & Stochastic Math', 'Time-Series Analysis', 'Portfolio Optimization', 'SQL'],
    educationalQualifications: 'Bachelor’s or Master’s in Mathematics, Physics, Financial Engineering, or Computer Science.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹12L – ₹24L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹28L – ₹60L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$125,000 – $175,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$240,000 – $450,000+ / yr' },
    ],
    futureOpportunities: 'Quantitative Portfolio Manager, Head of Risk Engineering, Algorithmic Trading Lead.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'Exponential',
  },

  // Science and Research
  {
    id: 'computational-biologist',
    name: 'Bioinformatics & Computational Biologist',
    category: 'Science and Research',
    categoryId: 'science-research',
    description:
      'Analyzes genomic sequencing data, protein structures, and clinical trial datasets to accelerate drug discovery and precision medicine.',
    requiredSkills: ['Python & R', 'Genomic Data Pipelines', 'Molecular Biology', 'Statistical Modeling', 'Machine Learning in Biotech'],
    educationalQualifications: 'B.Sc / B.Tech in Bioinformatics or Biotechnology; M.S. or PhD strongly valued for research leadership.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹5L – ₹10L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹12L – ₹25L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$82,000 – $110,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$140,000 – $185,000 / yr' },
    ],
    futureOpportunities: 'Principal Computational Scientist, Biotech R&D Director, Genomics Founder.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'climate-renewable-scientist',
    name: 'Climate & Clean Energy Research Scientist',
    category: 'Science and Research',
    categoryId: 'science-research',
    description:
      'Models climate systems, researches next-generation battery chemistry and solar efficiency, and guides industrial decarbonization.',
    requiredSkills: ['Environmental Modeling', 'Python / GIS', 'Material Science or Atmospheric Physics', 'Life-Cycle Assessment', 'Scientific Writing'],
    educationalQualifications: 'B.Sc / B.Tech in Environmental Science, Chemical Engineering, or Physics + M.S./PhD.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹5L – ₹9.5L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹11L – ₹22L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$72,000 – $96,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$120,000 – $165,000 / yr' },
    ],
    futureOpportunities: 'Chief Sustainability Scientist, CleanTech R&D Lead, IPCC/Policy Researcher.',
    difficultyLevel: 'Challenging',
    careerGrowthPotential: 'Very High',
  },
  {
    id: 'quantum-physics-researcher',
    name: 'Quantum Computing & Applied Physics Researcher',
    category: 'Science and Research',
    categoryId: 'science-research',
    description:
      'Explores quantum algorithms, superconducting qubits, photonics, and advanced materials for next-generation computing hardware.',
    requiredSkills: ['Quantum Mechanics', 'Linear Algebra', 'Qiskit / Cirq / Python', 'Experimental Lab Control', 'Research Publishing'],
    educationalQualifications: 'B.Sc / B.Tech in Physics or Engineering Physics, followed by M.S. or PhD.',
    salaryRanges: [
      { country: 'India', level: 'Entry-Level', range: '₹6L – ₹12L / yr' },
      { country: 'India', level: 'Mid-Level', range: '₹15L – ₹30L / yr' },
      { country: 'United States', level: 'Entry-Level', range: '$95,000 – $130,000 / yr' },
      { country: 'United States', level: 'Senior-Level', range: '$155,000 – $220,000 / yr' },
    ],
    futureOpportunities: 'Quantum Hardware Lead, Principal Research Scientist, University Professor.',
    difficultyLevel: 'Highly Competitive',
    careerGrowthPotential: 'High',
  },
];
