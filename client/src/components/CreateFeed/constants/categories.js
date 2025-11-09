export const JOB_CATEGORIES = {
  "Accounting & Consulting": [
    "Personal & Professional Coaching",
    "Accounting & Bookkeeping",
    "Financial Planning",
    "Recruiting & Human Resources",
    "Management Consulting & Analysis",
    "Other - Accounting & Consulting"
  ],
  "Admin Support": [
    "Data Entry & Transcription Services",
    "Virtual Assistance",
    "Project Management",
    "Market Research & Product Reviews"
  ],
  "Customer Service": [
    "Community Management & Tagging",
    "Customer Service & Tech Support"
  ],
  "Data Science & Analytics": [
    "Data Analysis & Testing",
    "Data Extraction/ETL",
    "Data Mining & Management",
    "AI & Machine Learning"
  ],
  "Design & Creative": [
    "Art & Illustration",
    "Audio & Music Production",
    "Branding & Logo Design",
    "NFT, AR/VR & Game Art",
    "Graphic, Editorial & Presentation Design",
    "Photography",
    "Product Design",
    "Video & Animation"
  ],
  // ...add all other categories
  "Web, Mobile & Software Dev": [
    "Blockchain, NFT & Cryptocurrency",
    "AI Apps & Integration",
    "Desktop Application Development",
    "Ecommerce Development",
    "Game Design & Development",
    "Mobile Development",
    "Product Management & Scrum",
    "QA Testing",
    "Scripts & Utilities",
    "Web Development"
  ]
};

export const CATEGORY_LIST = Object.entries(JOB_CATEGORIES).map(([category]) => ({
  value: category,
  label: category
}));

export const ALL_SUBCATEGORIES = [
  "Personal & Professional Coaching",
  "Accounting & Bookkeeping",
  "Financial Planning",
  "Recruiting & Human Resources",
  "Management Consulting & Analysis",
  "Other - Accounting & Consulting",
  "Data Entry & Transcription Services",
  "Virtual Assistance",
  "Project Management",
  "Market Research & Product Reviews",
  "Community Management & Tagging",
  "Customer Service & Tech Support",
  "Data Analysis & Testing",
  "Data Extraction/ETL",
  "Data Mining & Management",
  "AI & Machine Learning",
  "Desktop Application Development",
  "Web Development",
  "Mobile Development",
  "QA Testing",
  "Scripts & Utilities",
  "Web Development"
];

export const ALL_CATEGORIES = [
  // Accounting & Consulting
  "Personal & Professional Coaching",
  "Accounting & Bookkeeping",
  "Financial Planning",
  "Recruiting & Human Resources",
  "Management Consulting & Analysis",
  "Other - Accounting & Consulting",
  "Data Entry & Transcription Services",
  "Virtual Assistance",
  "Project Management",
  "Market Research & Product Reviews",
  "Community Management & Tagging",
  "Customer Service & Tech Support",
  "Data Analysis & Testing",
  "Data Extraction/ETL",
  "Data Mining & Management",
  "AI & Machine Learning",
  "Art & Illustration",
  "Audio & Music Production",
  "Branding & Logo Design",
  "NFT, AR/VR & Game Art",
  "Graphic, Editorial & Presentation Design",
  "Performing Arts",
  "Photography",
  "Product Design",
  "Video & Animation",
  "Building & Landscape Architecture",
  "Chemical Engineering",
  "Civil & Structural Engineering",
  "Contract Manufacturing",
  "Electrical & Electronic Engineering",
  "Interior & Trade Show Design",
  "Energy & Mechanical Engineering",
  "Physical Sciences",
  "3D Modeling & CAD",
  "Database Management & Administration",
  "ERP/CRM Software",
  "Information Security & Compliance",
  "Network & System Administration",
  "DevOps & Solution Architecture",
  "Corporate & Contract Law",
  "International & Immigration Law",
  "Finance & Tax Law",
  "Public Law",
  "Digital Marketing",
  "Lead Generation & Telemarketing",
  "Marketing, PR & Brand Strategy",
  "Language Tutoring & Interpretation",
  "Translation & Localization Services",
  "Blockchain, NFT & Cryptocurrency",
  "AI Apps & Integration",
  "Desktop Application Development",
  "Ecommerce Development",
  "Game Design & Development",
  "Mobile Development",
  "Other - Software Development",
  "Product Management & Scrum",
  "QA Testing",
  "Scripts & Utilities",
  "Web & Mobile Design",
  "Web Development",
  "Content Writing",
  "Editing & Proofreading Services",
  "Professional & Business Writing"
].sort(); // Sort alphabetically for easier selection
