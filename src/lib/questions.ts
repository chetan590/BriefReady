import type { Category } from "./types";

// The only questions the brief asks. Edit this list to change them.
// Each row is: section, short label, question for the client.
export const BRIEF_QUESTIONS: [Category, string, string][] = [
  ["goals", "Primary objective", "What is the primary objective of the website?"],
  ["goals", "Problems to solve", "What problems should the website solve for your business?"],
  ["goals", "Success measure", "How will you measure the success of the website?"],

  ["audience", "Target audience", "Who is your target audience?"],
  ["audience", "Locations", "What geographical locations are you targeting?"],
  ["audience", "Devices", "What devices do your visitors primarily use?"],

  ["design", "Colour palette", "What colour palette should the website follow?"],
  ["design", "Typography", "Do you have any preferred typography or font styles?"],
  ["design", "Aesthetic", "What overall aesthetic are you looking for?"],
  ["design", "Reference websites", "Are there any websites whose design you particularly admire?"],
  ["design", "Styles to avoid", "Are there any design styles or elements you want to avoid?"],
  ["design", "Light or dark mode", "Do you prefer light mode, dark mode, or both?"],
  ["design", "Animations", "Should the website include animations or interactive visual elements?"],

  ["structure", "Number of pages", "How many pages should the website contain?"],
  ["structure", "Page content", "What information should each page communicate?"],
  ["structure", "Navigation", "How should visitors navigate between different sections?"],

  ["functionality", "Core features", "What specific functionalities should the website provide?"],
  ["functionality", "User accounts", "Do you require user registration and login?"],
  ["functionality", "Payments", "Do you require payment gateway integration?"],
  ["functionality", "Forms", "Should the website include contact forms or enquiry forms?"],
  ["functionality", "Admin or CMS", "Do you need an admin dashboard or content management system?"],
  ["functionality", "File uploads", "Should users be able to upload or download files?"],
  ["functionality", "Real-time features", "Do you require any real-time functionality, such as chat or notifications?"],

  ["content", "Content provider", "Who will provide the website's textual content?"],
  ["content", "Existing material", "Do you already have product descriptions, service descriptions, and other written material?"],
  ["content", "Languages", "Should the website support multiple languages?"],

  ["technical", "Domain", "Do you have an existing domain name?"],
  ["technical", "Tech stack", "Do you have a preferred technology stack?"],
  ["technical", "Integrations", "Does the website need to integrate with existing software or databases?"],
  ["technical", "Compatibility", "Do you require a particular browser or device compatibility?"],
  ["technical", "Performance", "Are there any specific performance requirements?"],

  ["security", "Personal data", "Will the website collect personal or sensitive user information?"],
  ["security", "Roles and access", "Do you require user authentication and role-based access?"],
  ["security", "Legal pages", "Do you require privacy policies, cookie consent, or terms and conditions?"],
  ["security", "Regulations", "Are there any industry-specific regulatory requirements?"],
  ["security", "Backups", "Do you require backups and disaster recovery mechanisms?"],

  ["design", "AI-assisted tools", "Would you be comfortable with us using AI-assisted tools to improve the look and feel of your website?"],
];
