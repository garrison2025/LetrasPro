
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider, HelmetServerState } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageLoader from './components/PageLoader';
import ErrorBoundary from './components/ErrorBoundary';
import RouteNavigation from './components/RouteNavigation';
import SiteIdentity from './components/SiteIdentity';
import { PAGE_CONFIGS } from './constants';
import { ThemeProvider } from './context/ThemeContext';

// Lazy Load Pages for Performance Optimization (Core Web Vitals)
const GeneratorPage = lazy(() => import('./pages/GeneratorPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const BlogIndexPage = lazy(() => import('./pages/BlogIndexPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const RepeaterPage = lazy(() => import('./pages/RepeaterPage'));
const GlitchPage = lazy(() => import('./pages/GlitchPage'));
const InvisibleTextPage = lazy(() => import('./pages/InvisibleTextPage'));
const FlipTextPage = lazy(() => import('./pages/FlipTextPage'));
const BigTextPage = lazy(() => import('./pages/BigTextPage'));
const PrintableLettersPage = lazy(() => import('./pages/PrintableLettersPage'));
const SignaturePage = lazy(() => import('./pages/SignaturePage'));
const CurvedTextPage = lazy(() => import('./pages/CurvedTextPage'));
const SmallLettersPage = lazy(() => import('./pages/SmallLettersPage'));
const SymbolsPage = lazy(() => import('./pages/SymbolsPage'));
const RareLettersPage = lazy(() => import('./pages/RareLettersPage'));
const CholasPage = lazy(() => import('./pages/CholasPage'));
const DecoratedPage = lazy(() => import('./pages/DecoratedPage'));
const BoldPage = lazy(() => import('./pages/BoldPage'));
const StyleComposerPage = lazy(() => import('./pages/StyleComposerPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function App({ isStatic = false, helmetContext }: { isStatic?: boolean; helmetContext?: { helmet?: HelmetServerState } }) {
  const AppRouter = isStatic ? React.Fragment : Router;
  return (
    <HelmetProvider context={helmetContext}>
      <ThemeProvider>
        <AppRouter>
          <SiteIdentity />
          <ErrorBoundary>
            <div className="lp-site flex flex-col min-h-screen font-sans relative dark:bg-slate-900 transition-colors duration-300">
              <div aria-hidden="true" className="site-ambient-background fixed inset-0 -z-10 pointer-events-none" />

              <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-slate-900 focus:p-3 focus:rounded-xl">Saltar al contenido</a>
              <RouteNavigation />
              <Navbar />
              
              <main id="main-content" tabIndex={-1} className="flex-grow z-10">
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Generator Pages */}
                    <Route path="/" element={<GeneratorPage config={PAGE_CONFIGS.home} />} />
                    <Route path="/letras-cursivas" element={<GeneratorPage config={PAGE_CONFIGS.cursivas} />} />
                    <Route path="/letras-tatuajes" element={<GeneratorPage config={PAGE_CONFIGS.tatuajes} />} />
                    <Route path="/letras-goticas" element={<GeneratorPage config={PAGE_CONFIGS.goticas} />} />
                    <Route path="/letras-graffiti" element={<GeneratorPage config={PAGE_CONFIGS.graffiti} />} />
                    <Route path="/letras-amino" element={<GeneratorPage config={PAGE_CONFIGS.amino} />} />
                    <Route path="/letras-facebook" element={<GeneratorPage config={PAGE_CONFIGS.facebook} />} />
                    <Route path="/letras-tattoo" element={<GeneratorPage config={PAGE_CONFIGS.tattoo} />} />
                    
                    {/* Platform Specific Landing Pages (Expansion Strategy) */}
                    <Route path="/letras-para-instagram" element={<GeneratorPage config={PAGE_CONFIGS.instagram} />} />
                    <Route path="/nicks-para-free-fire" element={<GeneratorPage config={PAGE_CONFIGS.freefire} />} />
                    <Route path="/letras-para-whatsapp" element={<GeneratorPage config={PAGE_CONFIGS.whatsapp} />} />
                    <Route path="/letras-para-tiktok" element={<GeneratorPage config={PAGE_CONFIGS.tiktok} />} />
                    <Route path="/letras-para-discord" element={<GeneratorPage config={PAGE_CONFIGS.discord} />} />

                    {/* Tool Pages */}
                    <Route path="/repetidor-de-texto" element={<RepeaterPage />} />
                    <Route path="/texto-glitch" element={<GlitchPage />} />
                    <Route path="/texto-invisible" element={<InvisibleTextPage />} />
                    <Route path="/texto-al-reves" element={<FlipTextPage />} />
                    <Route path="/letras-grandes" element={<BigTextPage />} />
                    <Route path="/moldes-de-letras-para-imprimir" element={<PrintableLettersPage />} />
                    <Route path="/generador-de-firmas-bonitas" element={<SignaturePage />} />
                    <Route path="/generador-de-texto-curvo" element={<CurvedTextPage />} />

                    <Route path="/letras-pequenas" element={<SmallLettersPage />} />
                    <Route path="/simbolos" element={<SymbolsPage key="symbols" />} />
                    <Route path="/simbolos/corazones" element={<SymbolsPage key="hearts" hearts />} />
                    <Route path="/simbolos/coronas" element={<SymbolsPage key="crowns" crowns />} />

                    <Route path="/letras-aesthetic" element={<StyleComposerPage key="aesthetic" />} />
                    <Route path="/letras-elegantes" element={<StyleComposerPage key="elegant" elegant />} />

                    <Route path="/letras-raras" element={<RareLettersPage />} />
                    <Route path="/letras-cholas" element={<CholasPage />} />
                    <Route path="/letras-decoradas" element={<DecoratedPage />} />
                    <Route path="/letras-negritas" element={<BoldPage />} />

                    {/* Blog Pages */}
                    <Route path="/blog" element={<BlogIndexPage />} />
                    <Route path="/blog/:slug" element={<BlogPostPage />} />

                    {/* Static Content Pages */}
                    <Route path="/sobre-nosotros" element={<AboutPage />} />
                    <Route path="/contacto" element={<ContactPage />} />
                    <Route path="/politica-de-privacidad" element={<PrivacyPage />} />
                    <Route path="/terminos-y-condiciones" element={<TermsPage />} />
                    
                    {/* 404 Route */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </main>
              
              <Footer />
            </div>
          </ErrorBoundary>
        </AppRouter>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
