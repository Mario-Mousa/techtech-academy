export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type Diploma = {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string;
  category: "Frontend" | "Backend" | "Full Stack" | "Career";
  icon: string;
  accent: "pink" | "teal" | "yellow" | "purple";
  description: string;
  price: number;
  originalPrice?: number;
  catalogPriority: number;
  verifiedRating?: { average: number; reviewCount: number };
  duration: string;
  level: CourseLevel;
  outcomes: string[];
  prerequisites: string[];
  instructor: { name: string; title: string; initials: string; bio: string };
};

export type Course = {
  id: string;
  diplomaId: string;
  slug: string;
  title: string;
  arabicTitle: string;
  category: Diploma["category"];
  icon: string;
  accent: Diploma["accent"];
  description: string;
  price: number;
  originalPrice?: number;
  catalogPriority: number;
  verifiedRating?: { average: number; reviewCount: number };
  level: CourseLevel;
  duration: string;
  lessons: number;
  modules: { title: string; lessons: string[] }[];
  instructor: { name: string; title: string; initials: string; bio: string };
};

export const diplomas: Diploma[] = [
  {
    id: "frontend-pro",
    slug: "frontend-pro-diploma",
    title: "Frontend Pro Diploma",
    arabicTitle: "دبلومة فرونت إند برو",
    category: "Frontend",
    icon: "✦",
    accent: "pink",
    description: "Build vibrant, accessible interfaces and graduate with a portfolio that makes your work impossible to ignore.",
    price: 3499,
    originalPrice: 4499,
    catalogPriority: 2,
    duration: "12 weeks",
    level: "Beginner",
    outcomes: ["Ship responsive React interfaces", "Work confidently with modern CSS", "Present a portfolio of real projects", "Understand practical accessibility"],
    prerequisites: ["A computer and a curious mindset", "No previous coding experience required"],
    instructor: { name: "Tech&Tech Team", title: "Frontend Mentors", initials: "TT", bio: "A practical instructor collective focused on shipping production-minded interfaces." },
  },
  {
    id: "backend-builder",
    slug: "backend-builder-diploma",
    title: "Backend Builder Diploma",
    arabicTitle: "دبلومة باك إند بيلدر",
    category: "Backend",
    icon: "⬡",
    accent: "teal",
    description: "Move from endpoints to dependable systems with APIs, databases, and deployment-minded backend practice.",
    price: 3799,
    originalPrice: 4699,
    catalogPriority: 3,
    duration: "14 weeks",
    level: "Intermediate",
    outcomes: ["Design RESTful API contracts", "Model relational data", "Secure common API flows", "Deploy a backend project"],
    prerequisites: ["Comfort with JavaScript or C# basics", "A computer with an internet connection"],
    instructor: { name: "Tech&Tech Team", title: "Backend Mentors", initials: "TT", bio: "Engineering mentors who break complex backend concepts into practical delivery steps." },
  },
  {
    id: "fullstack-launch",
    slug: "fullstack-launch-diploma",
    title: "Full Stack Launch Diploma",
    arabicTitle: "دبلومة فل ستاك لانش",
    category: "Full Stack",
    icon: "↯",
    accent: "yellow",
    description: "Connect product thinking, frontend craft, and backend delivery in one end-to-end learning path.",
    price: 5499,
    originalPrice: 6999,
    catalogPriority: 1,
    duration: "20 weeks",
    level: "Beginner",
    outcomes: ["Plan a product MVP", "Build a React storefront", "Create a .NET API", "Launch a complete capstone project"],
    prerequisites: ["Basic computer literacy", "Commitment to weekly project work"],
    instructor: { name: "Tech&Tech Team", title: "Full-Stack Mentors", initials: "TT", bio: "A cross-discipline team that teaches the workflow behind a complete digital product." },
  },
  {
    id: "career-sprint",
    slug: "career-sprint-diploma",
    title: "Career Sprint Diploma",
    arabicTitle: "دبلومة كارير سبرنت",
    category: "Career",
    icon: "★",
    accent: "purple",
    description: "Turn your technical work into an intentional portfolio, CV, and interview narrative for your next opportunity.",
    price: 1999,
    catalogPriority: 4,
    duration: "6 weeks",
    level: "Beginner",
    outcomes: ["Shape a focused portfolio", "Write a role-ready CV", "Practice technical interview stories", "Create a career action plan"],
    prerequisites: ["At least one project or learning track to present"],
    instructor: { name: "Tech&Tech Team", title: "Career Mentors", initials: "TT", bio: "Career-focused mentors who help learners communicate their technical value clearly." },
  },
];

export const courses: Course[] = [
  {
    id: "react-pop",
    diplomaId: "frontend-pro",
    slug: "react-pop-interface",
    title: "React Pop Interface",
    arabicTitle: "ريأكت بوب إنترفيس",
    category: "Frontend",
    icon: "⚛",
    accent: "pink",
    description: "Create component-driven React experiences that are fast, readable, responsive, and full of personality.",
    price: 899,
    originalPrice: 1199,
    catalogPriority: 2,
    level: "Beginner",
    duration: "18 hours",
    lessons: 32,
    modules: [
      { title: "Kickoff: React essentials", lessons: ["Components and props", "State that stays simple", "Working with lists"] },
      { title: "Make it feel alive", lessons: ["Reusable UI patterns", "Responsive layouts", "Accessible interaction states"] },
      { title: "Portfolio finish", lessons: ["Project architecture", "Deployment checklist", "Presenting your work"] },
    ],
    instructor: diplomas[0].instructor,
  },
  {
    id: "css-loud",
    diplomaId: "frontend-pro",
    slug: "css-loud-layouts",
    title: "CSS Loud Layouts",
    arabicTitle: "سي إس إس لاود لياوتس",
    category: "Frontend",
    icon: "✳",
    accent: "purple",
    description: "Build crisp layouts, graphic shadows, responsive grids, and a visual system that feels unmistakably yours.",
    price: 699,
    catalogPriority: 3,
    level: "Beginner",
    duration: "12 hours",
    lessons: 24,
    modules: [
      { title: "Layout muscle", lessons: ["Flow, flex, grid", "Responsive constraints", "Spacing systems"] },
      { title: "Visual identity", lessons: ["Type hierarchy", "Colour systems", "Borders and shadows"] },
      { title: "Polish", lessons: ["Motion guidelines", "Focus states", "Visual QA"] },
    ],
    instructor: diplomas[0].instructor,
  },
  {
    id: "aspnet-api",
    diplomaId: "backend-builder",
    slug: "aspnet-api-foundations",
    title: "ASP.NET API Foundations",
    arabicTitle: "أساسيات واجهات ASP.NET",
    category: "Backend",
    icon: "#",
    accent: "teal",
    description: "Design clear .NET API endpoints, validate requests, and structure an application ready for real products.",
    price: 1099,
    originalPrice: 1399,
    catalogPriority: 4,
    level: "Intermediate",
    duration: "22 hours",
    lessons: 36,
    modules: [
      { title: "API contracts", lessons: ["Minimal APIs", "DTOs and validation", "Status codes"] },
      { title: "Data layer", lessons: ["Entity relationships", "Query patterns", "Migrations"] },
      { title: "Production thinking", lessons: ["Authentication flow", "Error handling", "Deployment readiness"] },
    ],
    instructor: diplomas[1].instructor,
  },
  {
    id: "database-bites",
    diplomaId: "backend-builder",
    slug: "database-bites",
    title: "Database Bites",
    arabicTitle: "داتابيز بايتس",
    category: "Backend",
    icon: "▦",
    accent: "yellow",
    description: "Learn data modeling, clean queries, and the habits that keep application data understandable as it grows.",
    price: 799,
    catalogPriority: 5,
    level: "Beginner",
    duration: "14 hours",
    lessons: 26,
    modules: [
      { title: "Model before code", lessons: ["Entities and relationships", "Normalization", "Naming patterns"] },
      { title: "Query with intent", lessons: ["Filtering", "Joins", "Indexes"] },
      { title: "Apply it", lessons: ["Schema review", "Migration flow", "Data safety"] },
    ],
    instructor: diplomas[1].instructor,
  },
  {
    id: "fullstack-shop",
    diplomaId: "fullstack-launch",
    slug: "fullstack-storefront",
    title: "Full Stack Storefront",
    arabicTitle: "فل ستاك ستورفرونت",
    category: "Full Stack",
    icon: "↯",
    accent: "pink",
    description: "Bring a React interface and an API together in a complete storefront project with cart and checkout flows.",
    price: 1499,
    originalPrice: 1899,
    catalogPriority: 1,
    level: "Intermediate",
    duration: "28 hours",
    lessons: 44,
    modules: [
      { title: "Product experience", lessons: ["Catalog pages", "Cart state", "Responsive product cards"] },
      { title: "Service layer", lessons: ["API endpoints", "Order workflow", "Validation"] },
      { title: "Launch", lessons: ["End-to-end test", "Performance pass", "Project handoff"] },
    ],
    instructor: diplomas[2].instructor,
  },
  {
    id: "portfolio-punch",
    diplomaId: "career-sprint",
    slug: "portfolio-punch",
    title: "Portfolio Punch",
    arabicTitle: "بورتفوليو بانش",
    category: "Career",
    icon: "✹",
    accent: "purple",
    description: "Package your strongest work into a focused technical portfolio with a story a hiring team can follow.",
    price: 499,
    catalogPriority: 6,
    level: "Beginner",
    duration: "8 hours",
    lessons: 15,
    modules: [
      { title: "Choose your story", lessons: ["Project selection", "Case-study structure", "Evidence of impact"] },
      { title: "Present with clarity", lessons: ["Portfolio layout", "Writing project copy", "Review checklist"] },
    ],
    instructor: diplomas[3].instructor,
  },
];

export function diplomaForCourse(course: Course) {
  return diplomas.find((diploma) => diploma.id === course.diplomaId);
}

export function categoryOptions() {
  return ["All", ...Array.from(new Set(diplomas.map((diploma) => diploma.category)))];
}

const arabicCategories: Record<string, string> = {
  All: "الكل",
  Frontend: "فرونت إند",
  Backend: "باك إند",
  "Full Stack": "فل ستاك",
  Career: "المسار المهني",
};

const arabicLevels: Record<CourseLevel, string> = {
  Beginner: "مبتدئ",
  Intermediate: "متوسط",
  Advanced: "متقدم",
};

const arabicDescriptions: Record<string, string> = {
  "frontend-pro": "ابنِ واجهات نابضة بالحياة وسهلة الوصول، وتخرج ببورتفوليو يجعل عملك واضحًا ولا يُنسى.",
  "backend-builder": "انتقل من نقاط النهاية إلى أنظمة موثوقة عبر واجهات API وقواعد البيانات وممارسة الباك إند الجاهزة للنشر.",
  "fullstack-launch": "اربط تفكير المنتج وحرفة الفرونت إند وتنفيذ الباك إند في مسار تعليمي متكامل من البداية إلى النهاية.",
  "career-sprint": "حوّل أعمالك التقنية إلى بورتفوليو وسيرة ذاتية وقصة مقابلة واضحة لفرصتك القادمة.",
  "react-pop": "أنشئ تجارب React قائمة على المكوّنات، سريعة وواضحة ومتجاوبة ومليئة بالشخصية.",
  "css-loud": "ابنِ تخطيطات دقيقة وظلالًا رسومية وشبكات متجاوبة ونظامًا بصريًا يحمل بصمتك الخاصة.",
  "aspnet-api": "صمّم نقاط نهاية .NET API واضحة، وتحقق من الطلبات، ونظّم تطبيقًا جاهزًا لمنتجات حقيقية.",
  "database-bites": "تعلّم نمذجة البيانات والاستعلامات النظيفة والعادات التي تحافظ على وضوح بيانات التطبيق مع نموه.",
  "fullstack-shop": "اجمع واجهة React وواجهة API في مشروع متجر متكامل يشمل السلة وتدفقات إتمام الشراء.",
  "portfolio-punch": "حوّل أقوى أعمالك إلى بورتفوليو تقني مركز بقصة يمكن لفريق التوظيف متابعتها بسهولة.",
};

const arabicCatalogText: Record<string, string> = {
  "Ship responsive React interfaces": "أنشئ واجهات React متجاوبة",
  "Work confidently with modern CSS": "استخدم CSS الحديث بثقة",
  "Present a portfolio of real projects": "اعرض بورتفوليو من مشاريع حقيقية",
  "Understand practical accessibility": "افهم أساسيات الإتاحة العملية",
  "A computer and a curious mindset": "كمبيوتر وعقلية فضولية",
  "No previous coding experience required": "لا تحتاج إلى خبرة سابقة في البرمجة",
  "Design RESTful API contracts": "صمّم عقود RESTful API",
  "Model relational data": "نمذج البيانات العلائقية",
  "Secure common API flows": "أمّن تدفقات API الشائعة",
  "Deploy a backend project": "انشر مشروع باك إند",
  "Comfort with JavaScript or C# basics": "إلمام بأساسيات JavaScript أو C#",
  "A computer with an internet connection": "كمبيوتر متصل بالإنترنت",
  "Plan a product MVP": "خطّط لنسخة MVP من منتج",
  "Build a React storefront": "ابنِ واجهة متجر بـ React",
  "Create a .NET API": "أنشئ واجهة .NET API",
  "Launch a complete capstone project": "أطلق مشروع تخرج متكامل",
  "Basic computer literacy": "مهارات أساسية في استخدام الكمبيوتر",
  "Commitment to weekly project work": "التزام بالعمل الأسبوعي على المشروع",
  "Shape a focused portfolio": "اصنع بورتفوليو مركزًا",
  "Write a role-ready CV": "اكتب سيرة ذاتية جاهزة للوظيفة",
  "Practice technical interview stories": "تدرّب على قصص المقابلات التقنية",
  "Create a career action plan": "أنشئ خطة عمل لمسارك المهني",
  "At least one project or learning track to present": "مشروع واحد أو مسار تعليمي واحد على الأقل لعرضه",
  "Kickoff: React essentials": "البداية: أساسيات React",
  "Components and props": "المكوّنات وخصائصها",
  "State that stays simple": "حالة بسيطة وسهلة الإدارة",
  "Working with lists": "العمل مع القوائم",
  "Make it feel alive": "اجعله نابضًا بالحياة",
  "Reusable UI patterns": "أنماط واجهة قابلة لإعادة الاستخدام",
  "Responsive layouts": "تخطيطات متجاوبة",
  "Accessible interaction states": "حالات تفاعل متاحة للجميع",
  "Portfolio finish": "لمسة البورتفوليو الأخيرة",
  "Project architecture": "معمارية المشروع",
  "Deployment checklist": "قائمة مراجعة النشر",
  "Presenting your work": "عرض عملك",
  "Layout muscle": "إتقان التخطيطات",
  "Flow, flex, grid": "التدفق وFlex وGrid",
  "Responsive constraints": "قيود التصميم المتجاوب",
  "Spacing systems": "أنظمة المسافات",
  "Visual identity": "الهوية البصرية",
  "Type hierarchy": "هرمية الخطوط",
  "Colour systems": "أنظمة الألوان",
  "Borders and shadows": "الحدود والظلال",
  "Polish": "اللمسات النهائية",
  "Motion guidelines": "إرشادات الحركة",
  "Focus states": "حالات التركيز",
  "Visual QA": "مراجعة الجودة البصرية",
  "API contracts": "عقود API",
  "Minimal APIs": "واجهات API البسيطة",
  "DTOs and validation": "كائنات DTO والتحقق",
  "Status codes": "رموز الحالة",
  "Data layer": "طبقة البيانات",
  "Entity relationships": "علاقات الكيانات",
  "Query patterns": "أنماط الاستعلامات",
  "Migrations": "عمليات الترحيل",
  "Production thinking": "تفكير الإنتاج",
  "Authentication flow": "تدفق المصادقة",
  "Error handling": "معالجة الأخطاء",
  "Deployment readiness": "الاستعداد للنشر",
  "Model before code": "نمذج قبل أن تكتب الكود",
  "Entities and relationships": "الكيانات والعلاقات",
  "Normalization": "التطبيع",
  "Naming patterns": "أنماط التسمية",
  "Query with intent": "استعلم بهدف واضح",
  "Filtering": "التصفية",
  "Joins": "عمليات الربط",
  "Indexes": "الفهارس",
  "Apply it": "طبّق ما تعلمته",
  "Schema review": "مراجعة المخطط",
  "Migration flow": "تدفق الترحيل",
  "Data safety": "أمان البيانات",
  "Product experience": "تجربة المنتج",
  "Catalog pages": "صفحات الكتالوج",
  "Cart state": "حالة السلة",
  "Responsive product cards": "بطاقات منتجات متجاوبة",
  "Service layer": "طبقة الخدمات",
  "API endpoints": "نقاط نهاية API",
  "Order workflow": "مسار الطلب",
  "Validation": "التحقق",
  "Launch": "الإطلاق",
  "End-to-end test": "اختبار شامل من البداية للنهاية",
  "Performance pass": "مراجعة الأداء",
  "Project handoff": "تسليم المشروع",
  "Choose your story": "اختر قصتك",
  "Project selection": "اختيار المشروع",
  "Case-study structure": "بنية دراسة الحالة",
  "Evidence of impact": "أدلة التأثير",
  "Present with clarity": "اعرض بوضوح",
  "Portfolio layout": "تخطيط البورتفوليو",
  "Writing project copy": "كتابة محتوى المشروع",
  "Review checklist": "قائمة مراجعة",
  "Frontend Mentors": "مرشدو الفرونت إند",
  "Backend Mentors": "مرشدو الباك إند",
  "Full-Stack Mentors": "مرشدو الفل ستاك",
  "Career Mentors": "مرشدو المسار المهني",
  "A practical instructor collective focused on shipping production-minded interfaces.": "فريق تدريبي عملي يركز على بناء واجهات جاهزة للإنتاج.",
  "Engineering mentors who break complex backend concepts into practical delivery steps.": "مرشدون هندسيون يحولون مفاهيم الباك إند المعقدة إلى خطوات عملية قابلة للتنفيذ.",
  "A cross-discipline team that teaches the workflow behind a complete digital product.": "فريق متعدد التخصصات يعلّم سير العمل خلف منتج رقمي متكامل.",
  "Career-focused mentors who help learners communicate their technical value clearly.": "مرشدون مهنيون يساعدون المتعلمين على توصيل قيمتهم التقنية بوضوح.",
};

export function localizedCategory(category: string, language: "en" | "ar") {
  return language === "ar" ? arabicCategories[category] ?? category : category;
}

export function localizedLevel(level: CourseLevel, language: "en" | "ar") {
  return language === "ar" ? arabicLevels[level] : level;
}

export function localizedDuration(duration: string, language: "en" | "ar") {
  if (language !== "ar") return duration;
  return duration.replace(/(\d+) hours?/i, "$1 ساعة").replace(/(\d+) weeks?/i, "$1 أسبوع");
}

export function localizedDescription(item: Pick<Course | Diploma, "id" | "description">, language: "en" | "ar") {
  return language === "ar" ? arabicDescriptions[item.id] ?? item.description : item.description;
}

export function localizedCatalogText(text: string, language: "en" | "ar") {
  return language === "ar" ? arabicCatalogText[text] ?? text : text;
}
