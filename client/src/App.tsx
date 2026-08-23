import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/contexts/CartContext";
import About from "@/pages/About";
import Account from "@/pages/Account";
import AdminDashboard from "@/pages/AdminDashboard";
import Auth from "@/pages/Auth";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Contact from "@/pages/Contact";
import CourseDetail from "@/pages/CourseDetail";
import Courses from "@/pages/Courses";
import DiplomaDetail from "@/pages/DiplomaDetail";
import Diplomas from "@/pages/Diplomas";
import Home from "@/pages/Home";
import InfoPage from "@/pages/InfoPage";
import NotFound from "@/pages/NotFound";
import OrderConfirmation from "@/pages/OrderConfirmation";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { Route, Switch } from "wouter";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/diplomas" component={Diplomas} />
    <Route path="/diplomas/:slug" component={DiplomaDetail} />
    <Route path="/courses" component={Courses} />
    <Route path="/courses/:slug" component={CourseDetail} />
    <Route path="/cart" component={Cart} />
    <Route path="/checkout" component={Checkout} />
    <Route path="/order/:orderId" component={OrderConfirmation} />
    <Route path="/account" component={Account} />
    <Route path="/admin" component={AdminDashboard} />
    <Route path="/login" component={() => <Auth mode="login" />} />
    <Route path="/register" component={() => <Auth mode="register" />} />
    <Route path="/about" component={About} />
    <Route path="/contact" component={Contact} />
    <Route path="/faq" component={() => <InfoPage variant="faq" />} />
    <Route path="/terms" component={() => <InfoPage variant="terms" />} />
    <Route path="/privacy" component={() => <InfoPage variant="privacy" />} />
    <Route component={NotFound} />
  </Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="dark"><LanguageProvider><TooltipProvider><CartProvider><Toaster richColors position="top-center" /><Router /></CartProvider></TooltipProvider></LanguageProvider></ThemeProvider></ErrorBoundary>;
}
