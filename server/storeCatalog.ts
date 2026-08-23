export type StoreCatalogSeed = {
  id: string;
  kind: "course" | "diploma";
  slug: string;
  title: string;
  category: string;
  price: number;
  originalPrice?: number;
  catalogPriority: number;
};

export const storeCatalogSeed: StoreCatalogSeed[] = [
  { id: "react-pop", kind: "course", slug: "react-pop-interface", title: "React Pop Interface", category: "Frontend", price: 899, originalPrice: 1199, catalogPriority: 2 },
  { id: "css-loud", kind: "course", slug: "css-loud-layouts", title: "CSS Loud Layouts", category: "Frontend", price: 699, catalogPriority: 3 },
  { id: "aspnet-api", kind: "course", slug: "aspnet-api-foundations", title: "ASP.NET API Foundations", category: "Backend", price: 1099, originalPrice: 1399, catalogPriority: 4 },
  { id: "database-bites", kind: "course", slug: "database-bites", title: "Database Bites", category: "Backend", price: 799, catalogPriority: 5 },
  { id: "fullstack-shop", kind: "course", slug: "fullstack-storefront", title: "Full Stack Storefront", category: "Full Stack", price: 1499, originalPrice: 1899, catalogPriority: 1 },
  { id: "portfolio-punch", kind: "course", slug: "portfolio-punch", title: "Portfolio Punch", category: "Career", price: 499, catalogPriority: 6 },
  { id: "frontend-pro", kind: "diploma", slug: "frontend-pro-diploma", title: "Frontend Pro Diploma", category: "Frontend", price: 3499, originalPrice: 4499, catalogPriority: 2 },
  { id: "backend-builder", kind: "diploma", slug: "backend-builder-diploma", title: "Backend Builder Diploma", category: "Backend", price: 3799, originalPrice: 4699, catalogPriority: 3 },
  { id: "fullstack-launch", kind: "diploma", slug: "fullstack-launch-diploma", title: "Full Stack Launch Diploma", category: "Full Stack", price: 5499, originalPrice: 6999, catalogPriority: 1 },
  { id: "career-sprint", kind: "diploma", slug: "career-sprint-diploma", title: "Career Sprint Diploma", category: "Career", price: 1999, catalogPriority: 4 },
];
