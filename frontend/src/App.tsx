import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Layout } from "./components/layout/Layout";
import { RouteMetadata } from "./components/RouteMetadata";
import { RouteErrorBoundary } from "./components/RouteErrorBoundary";

const Home = lazy(() => import("./pages/Home"));
const Team = lazy(() => import("./pages/Team"));
const Nibbl = lazy(() => import("./pages/Nibbl"));
const DepartmentDetail = lazy(() => import("./pages/DepartmentDetail"));
const Abr = lazy(() => import("./pages/Abr"));
const AbrDetail = lazy(() => import("./pages/AbrDetail"));
const Events = lazy(() => import("./pages/Events"));
const EventDetail = lazy(() => import("./pages/EventDetail"));
const Sponsors = lazy(() => import("./pages/Sponsors"));
const WhatAwaitsYou = lazy(() => import("./pages/WhatAwaitsYou"));
const Contact = lazy(() => import("./pages/Contact"));
const Legal = lazy(() => import("./pages/Legal"));
const NotFound = lazy(() => import("./pages/NotFound"));

/* Quick, so moving between pages never feels slower than the page itself. */
const FADE = { duration: 0.18 };

function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={location.pathname}
        initial={navigationType === "POP" ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={FADE}
      >
        <RouteErrorBoundary key={location.pathname}>
          <Suspense fallback={<div className="page-wait" />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<Navigate to="/" replace />} />
              <Route path="/team" element={<Team />} />
              <Route path="/nibbl" element={<Nibbl />} />
              <Route path="/departments/:slug" element={<DepartmentDetail />} />
              <Route path="/abr" element={<Abr />} />
              <Route path="/abr/:slug" element={<AbrDetail />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:slug" element={<EventDetail />} />
              <Route path="/sponsors" element={<Sponsors />} />
              <Route path="/what-awaits-you" element={<WhatAwaitsYou />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Legal page="privacy" />} />
              <Route path="/terms" element={<Legal page="terms" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <RouteMetadata />
        <Layout>
          <AnimatedRoutes />
        </Layout>
      </MotionConfig>
    </BrowserRouter>
  );
}
