import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import AdminRoute from "./components/AdminRoute";
import PolicyPage from "./pages/PolicyPage"; // Direct import to avoid blocking

// Simple lazy imports without complex error handling
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Project = lazy(() => import("./pages/Project"));
const ProjectsCatalog = lazy(() => import("./pages/ProjectsCatalog"));
const NewsCatalog = lazy(() => import("./pages/NewsCatalog"));
const NewsArticle = lazy(() => import("./pages/NewsArticle"));
const Startup = lazy(() => import("./pages/Startup"));
const Profile = lazy(() => import("./pages/Profile"));
const CreateStartup = lazy(() => import("./pages/CreateStartup"));
const StartupDetails = lazy(() => import("./pages/StartupDetails"));
const EventsCalendar = lazy(() => import("./pages/EventsCalendar"));
const About = lazy(() => import('./pages/About'));
const Testevent = lazy(() => import("./components/EventsExample"));
const Messages = lazy(() => import("./pages/Messages"));
const ManageNews = lazy(() => import("./pages/ManageNews"));

// Admin components
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminStartups = lazy(() => import("./pages/AdminStartups"));
const AdminNews = lazy(() => import("./pages/AdminNews"));
const AdminEvents = lazy(() => import("./pages/AdminEvents"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));

// Loading component
const LoadingFallback = () => (
  <div className="flex justify-center items-center h-screen">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
  </div>
);

const getPageTitle = (pathname) => {
  if (pathname === "/") return "Home";
  if (pathname === "/login") return "Login";
  if (pathname === "/register") return "Register";
  if (pathname === "/reset-password") return "Reset Password";
  if (pathname === "/profile") return "Profile";
  if (pathname.startsWith("/projects/")) return "Project";
  if (pathname === "/projects-catalog") return "Projects Catalog";
  if (pathname === "/news-catalog") return "News Catalog";
  if (pathname.startsWith("/news-article/")) return "News Article";
  if (pathname === "/startup") return "Startup";
  if (pathname === "/startup/create") return "Create a startup";
  if (pathname.startsWith("/startup/")) return "Startup details";
  if (pathname === "/events-calendar") return "Events Calendar";
  if (pathname === "/about") return "About";
  if (pathname === "/testevent") return "Test Event";
  if (pathname === "/privacy-policy") return "Privacy Policy";
  if (pathname.startsWith("/admin")) return "Admin";
  if (pathname === "/messages") return "Messages";
  if (pathname === "/manage-news") return "Manage News";
  return "Home";
};

const AppRoutes = () => {
  const location = useLocation();

  useEffect(() => {
    const page = getPageTitle(location.pathname);
    document.title = `${page} - JEB Incubator`;
  }, [location.pathname]);

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/projects-catalog" element={<ProjectsCatalog />} />
        <Route path="/projects/:id" element={<Project />} />
        <Route path="/news-catalog" element={<NewsCatalog />} />
        <Route path="/news-article/:id" element={<NewsArticle />} />
        <Route path="/startup" element={<Startup />} />
        <Route path="/startup/create" element={<CreateStartup />} />
        <Route path="/startup/:id" element={<StartupDetails />} />
        <Route path="/events-calendar" element={<EventsCalendar />} />
        <Route path="/about" element={<About />} />
        <Route path="/testevent" element={<Testevent />} />
        <Route path="/privacy-policy" element={<PolicyPage />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:conversationId" element={<Messages />} />
        <Route path="/news-manage" element={<ManageNews />} />
        {/* Admin routes */}
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/startups" element={<AdminRoute><AdminStartups /></AdminRoute>} />
        <Route path="/admin/startups/create" element={<AdminRoute><AdminStartups /></AdminRoute>} />
        <Route path="/admin/startups/:id" element={<AdminRoute><AdminStartups /></AdminRoute>} />
        <Route path="/admin/news" element={<AdminRoute><AdminNews /></AdminRoute>} />
        <Route path="/admin/news/create" element={<AdminRoute><AdminNews /></AdminRoute>} />
        <Route path="/admin/news/:id" element={<AdminRoute><AdminNews /></AdminRoute>} />
        <Route path="/admin/events" element={<AdminRoute><AdminEvents /></AdminRoute>} />
        <Route path="/admin/events/create" element={<AdminRoute><AdminEvents /></AdminRoute>} />
        <Route path="/admin/events/:id" element={<AdminRoute><AdminEvents /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path="/admin/users/:id" element={<AdminRoute><AdminUsers /></AdminRoute>} />

        {/* Redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;