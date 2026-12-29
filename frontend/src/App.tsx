import { lazy, Suspense, useEffect } from "react";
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

const load = {
  Home: () => import("./pages/Home"),
  Team: () => import("./pages/Team"),
  Nibbl: () => import("./pages/Nibbl"),
  DepartmentDetail: () => import("./pages/DepartmentDetail"),
  Abr: () => import("./pages/Abr"),
  AbrDetail: () => import("./pages/AbrDetail"),
  Events: () => import("./pages/Events"),
  EventDetail: () => import("./pages/EventDetail"),
  Sponsors: () => import("./pages/Sponsors"),
  WhatAwaitsYou: () => import("./pages/WhatAwaitsYou"),
  Contact: () => import("./pages/Contact"),
  Legal: () => import("./pages/Legal"),
  NotFound: () => import("./pages/NotFound"),
};

const Home = lazy(load.Home);
const Team = lazy(load.Team);
const Nibbl = lazy(load.Nibbl);
const DepartmentDetail = lazy(load.DepartmentDetail);
const Abr = lazy(load.Abr);
const AbrDetail = lazy(load.AbrDetail);
const Events = lazy(load.Events);
const EventDetail = lazy(load.EventDetail);
const Sponsors = lazy(load.Sponsors);
const WhatAwaitsYou = lazy(load.WhatAwaitsYou);
const Contact = lazy(load.Contact);
const Legal = lazy(load.Legal);
const NotFound = lazy(load.NotFound);

/** Fetches the other pages once the browser is idle, so opening one does not wait on the network. */
function usePagesReady() {
  useEffect(() => {
    const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const fetchPages = () => Object.values(load).forEach((page) => void page().catch((): void => undefined));
    // Safari has no requestIdleCallback.
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(fetchPages);
      else fetchPages();
    }, 2500);
    return () => window.clearTimeout(timer);
  }, []);
}

/* Quick, so moving between pages never feels slower than the page itself. The old
   page clears before the new one shows, or their headlines would ghost together. */
const ENTER = { duration: 0.2, delay: 0.07 };
const LEAVE = { duration: 0.07 };

function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={location.pathname}
        initial={navigationType === "POP" ? false : { opacity: 0 }}
        animate={{ opacity: 1, transition: ENTER }}
        exit={{ opacity: 0, transition: LEAVE }}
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
  usePagesReady();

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
