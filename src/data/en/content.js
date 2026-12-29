/* English version of ../content.js: same lists, same order. */
export const studioSlides = ["Strategy", "Development", "Partnership"];

export const projectPhases = [
  {
    title: "Planning",
    description: "Needs analysis, scope and goals of the project.",
    duration: "1 to 2 weeks",
  },
  {
    title: "Design",
    description: "UI/UX design and architecture for the best user experience.",
    duration: "2 to 3 weeks",
  },
  {
    title: "Development",
    description: "Full-stack development with modern technologies and best practices.",
    duration: "4 to 8 weeks",
  },
  {
    title: "Testing",
    description: "Full testing and quality assurance before going live.",
    duration: "1 to 2 weeks",
  },
  {
    title: "Launch",
    description: "Deployment and go-live, with ongoing support and follow-up.",
    duration: "1 week",
  },
];

export const projects = [
  {
    id: "stock",
    title: "Stock management",
    text: "For shops and distributors. We built in a forecasting model that estimates future sales from past ones.",
    points: ["When to order, and how much", "Alerts before stock runs out or expires", "Several points of sale"],
    alt: "Forecast page: expected sales, upcoming shortages and quantities to order",
  },
  {
    id: "credit",
    title: "Credit sales and payments",
    text: "For businesses that sell on credit: who owes how much, since when, and who to follow up with today.",
    points: ["Follow-ups by WhatsApp or phone", "Sales and cash reports", "An account for each employee"],
    alt: "Credit sales dashboard: amount to collect, late payments and money received over six months",
  },
];

export const serviceScreens = {
  "dev-web": {
    screen: "site",
    alt: "About page of the SenDev Vision website, with the team photo",
    caption: "Our own website, designed and built by the team.",
  },
  branding: {
    screen: "credit",
    alt: "Credit sales dashboard: amount to collect, late payments and money received over six months",
    caption: "Credit sales, software we built. Fictional data.",
  },
  "data-ia": {
    screen: "stock",
    alt: "Forecast page: expected sales, upcoming shortages and quantities to order",
    caption: "The forecasting model in our stock management software. Fictional data.",
  },
  cloud: {
    nodes: [
      { label: "Going live", text: "Your website or app is hosted in the cloud, at your own address." },
      { label: "AI models", text: "The model goes online too, and your website or app can query it." },
      { label: "Updates", text: "Each new version is tested, then put online automatically." },
      { label: "Monitoring", text: "We keep an eye on how it runs and back up your data." },
    ],
  },
};

export const demos = [
  {
    title: "Business software",
    name: "Grenier",
    text: "The software of a food wholesaler in Dakar. Sell ten bags of rice: the stock goes down, the till goes up. Then follow the trucks on the map and remind a client who is late.",
  },
  {
    title: "Online booking",
    name: "Monrang",
    text: "A subscription service for medical practices. Drag an appointment to another time, open a record, answer a patient, or book for yourself on the practice's page.",
  },
  {
    title: "Mobile app",
    name: "Bol Bi",
    text: "A food delivery app. Choose a thieboudienne or a yassa, pay with Wave or Orange Money and follow the motorbike to your door.",
  },
  {
    title: "Website",
    name: "Le Ponton",
    text: "The website of a lodge in Sine Saloum. Look around the cabins, see which nights are still free and book your stay in three steps.",
  },
];

export const addedValues = [
  { title: "Innovation", text: "Boundless creativity to push back the limits." },
  { title: "Excellence", text: "Flawless quality in every detail." },
  { title: "Collaboration", text: "Collective strength for exceptional results." },
  { title: "Sustainability", text: "A positive impact to build the future." },
  { title: "Adaptability", text: "The flexibility to grow with every challenge." },
];

export const methodSteps = [
  {
    title: "Needs analysis",
    description: "An in-depth look at your requirements and business goals.",
    details: ["Technical audit", "Scope definition", "Risk identification"],
  },
  {
    title: "Concept and design",
    description: "Solution architecture and prototyping.",
    details: ["Wireframing", "Prototyping", "System architecture"],
  },
  {
    title: "Development",
    description: "Built with the best practices and technologies.",
    details: ["Quality code", "Automated tests", "Continuous integration"],
  },
  {
    title: "Deployment",
    description: "Secure release to production and team training.",
    details: ["Deployment", "Training", "Ongoing support"],
  },
];

export const technologies = [
  {
    title: "Frontend",
    description: "Modern, animated and highly responsive interfaces.",
    techs: ["React", "TypeScript", "JavaScript", "Angular", "Tailwind CSS", "Framer Motion"],
  },
  {
    title: "Backend",
    description: "Robust APIs and microservice architectures.",
    techs: ["Spring Boot", "C#", "Java", "PostgreSQL", "MongoDB", "RESTful APIs"],
  },
  {
    title: "Mobile",
    description: "Fast, native cross-platform apps.",
    techs: ["Dart", "Flutter", "iOS", "Android", "GetX"],
  },
  {
    title: "Data and AI",
    description: "Model creation, data analysis and assistants.",
    techs: ["Python", "Pandas", "scikit-learn", "TensorFlow", "Jupyter"],
  },
  {
    title: "Cloud and DevOps",
    description: "Infrastructure as Code and continuous deployment.",
    techs: ["AWS", "Docker", "Kubernetes", "Firebase", "Vercel", "CI/CD"],
  },
  {
    title: "Security",
    description: "Strong authentication and data protection.",
    techs: ["Auth0", "JWT", "OAuth 2.0", "Encryption"],
  },
];

export const vision = {
  statement:
    "To become the leading technology partner in Senegal and across Africa, by creating innovative digital solutions that transform businesses and improve users' lives.",
  text: "We aim to be recognised for our technical excellence and our positive impact on Africa's digital ecosystem.",
};

export const aboutTabs = [
  {
    id: "histoire",
    label: "Our story",
    text: "SenDev Vision is a shared adventure that began at school, where we learned, grew and worked together. Today, that mutual trust is the technical strength behind each of our projects.",
  },
  {
    id: "mission",
    label: "Our mission",
    text: "To support businesses in their digital transformation by building custom web and mobile solutions. We are committed to delivering high-quality products that meet our clients' specific needs, on time and within the agreed budget.",
  },
  {
    id: "values",
    label: "Our values",
    values: [
      { title: "Innovation", text: "We constantly push the limits of technology to create groundbreaking solutions." },
      { title: "Passion", text: "Every line of code is written with passion and dedication to create exceptional experiences." },
      { title: "Excellence", text: "We aim for perfection in every detail, from design to final delivery." },
      { title: "Impact", text: "We create solutions that bring positive change to businesses and their users." },
    ],
  },
];

export const faq = [
  {
    title: "How long does a project take?",
    content: "Allow 9 to 16 weeks from planning to launch, depending on the size of the project. Development takes up the largest part, from 4 to 8 weeks.",
  },
  {
    title: "Do you work with clients outside Dakar?",
    content: "Yes. Our team is based in Dakar and available remotely.",
  },
  {
    title: "When will I get a reply?",
    content: "We reply to emails within 24 hours. You can reach us by phone every day.",
  },
  {
    title: "What happens after the launch?",
    content: "The launch includes deployment, training for your teams and ongoing support.",
  },
];
