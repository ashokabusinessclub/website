export const EMAIL = "businessclub@ashoka.edu.in";
export const INSTAGRAM_URL = "https://www.instagram.com/ashokabusinessclub/";
export const LINKEDIN_URL = "https://www.linkedin.com/company/ashoka-business-club/";
export const NIBBL_FORM_URL = "https://forms.gle/ArExSJ6APP6by79AA";

export const NAV_LINKS = [
  { to: "/abr", label: "Review" },
  { to: "/events", label: "Events" },
  { to: "/what-awaits-you#departments", label: "Departments" },
  { to: "/nibbl", label: "nibbl." },
  { to: "/team", label: "Team" },
  { to: "/sponsors", label: "Partners" },
  { to: "/contact", label: "Contact" },
];

const INDUCTION_FORMS: Record<string, string> = {
  finance: "https://docs.google.com/forms/d/e/1FAIpQLSdjtL8iQbkeI4bvyrb3Xd3H_ZcXEXVGOu1r2LfQ-hVFpoai5g/viewform",
  "externals-collaborations": "https://docs.google.com/forms/d/e/1FAIpQLSfzWYWZqZFdate29PkgPtqgRVZorQfq3R5dPagvu5TbvE3h8w/viewform?usp=publish-editor",
  "industry-collaborations": "https://forms.gle/wd4QFwJgzQSBrHd56",
  "learning-development": "https://docs.google.com/forms/d/e/1FAIpQLScGNCRU_TftLkzsSmEPwFDXEiy6byi-IEzcnJF_rRLejVya0Q/viewform?usp=sharing&ouid=113533890438767511036",
  marketing: "https://docs.google.com/forms/d/e/1FAIpQLSeSK77B36HzlHYMx5ZOIkRpI1quI6UMSmYiGHYU80T5obd_TA/viewform?usp=header",
  "ashoka-business-review": "https://docs.google.com/forms/d/e/1FAIpQLSdPwHZPYkCaSV_7wLKuB70S-Swpr71pGO_fkkQVUG5PWROnCA/viewform?usp=header",
};

export const inductionForm = (slug: string): string | undefined => INDUCTION_FORMS[slug];
