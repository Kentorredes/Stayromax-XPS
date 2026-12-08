import Link from 'next/link';

export default function HomePage() {
  return (
    <main id="main-content" className="flex-1">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-charcoal text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('/hero-bg.jpg')] bg-cover bg-center opacity-10" aria-hidden="true" />
        <div className="relative z-10 container px-6 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-sage/20 text-sage-light text-body-sm font-medium mb-8 animate-fade-in">
              Factory Direct · 100-Night Trial · 10-Year Warranty
            </span>
            <h1 className="text-display-xl font-bold leading-tight mb-6 animate-slide-up">
              Sleep on the
              <span className="text-sage"> Science</span>
              {' '}
              of Rest
            </h1>
            <p className="text-body-lg text-slate/80 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Premium mattresses engineered with certified materials. No middlemen. No markup. Just better sleep, delivered.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Link href="/products" className="btn-primary text-lg px-8">
                Explore Mattresses
              </Link>
              <Link href="/quiz" className="btn-secondary text-lg px-8 border-white/20 text-white hover:bg-white/10">
                Take Sleep Quiz
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce" aria-hidden="true">
          <svg className="w-6 h-6 text-slate/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 bg-pearl border-y border-slate/10">
        <div className="container px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 bg-sage-light rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-sage" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-heading-md font-semibold mb-2">100-Night Trial</h3>
              <p className="text-body-sm text-slate">Sleep on it risk-free</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 bg-sage-light rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-sage" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m10-12v4m2-2h4m-10 10v4m2-2h4m-6 0a2 2 0 100-4 2 2 0 000 4zm-6 0a2 2 0 100-4 2 2 0 000 4zm12 0a2 2 0 100-4 2 2 0 000 4z" />
                </svg>
              </div>
              <h3 className="text-heading-md font-semibold mb-2">Free Delivery</h3>
              <p className="text-body-sm text-slate">Saudi Arabia nationwide</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 bg-sage-light rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-sage" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-heading-md font-semibold mb-2">10-Year Warranty</h3>
              <p className="text-body-sm text-slate">Long-term peace of mind</p>
            </div>
            <div className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 bg-sage-light rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-sage" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-heading-md font-semibold mb-2">Certified Materials</h3>
              <p className="text-body-sm text-slate">OEKO-TEX & CertiPUR-US</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="py-24">
        <div className="container px-6">
          <header className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-display-md font-bold mb-4">Find Your Perfect Match</h2>
            <p className="text-body-lg text-slate">Three distinct mattress technologies. One perfect night's sleep.</p>
          </header>

          <div className="grid md:grid-cols-3 gap-8">
            {/* XPS Premium */}
            <article className="card overflow-hidden group">
              <div className="aspect-[4/3] bg-slate/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="inline-block px-3 py-1 bg-sage/90 text-white text-caption font-medium rounded-full">Best Seller</span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-heading-lg font-semibold mb-2">XPS Premium</h3>
                <p className="text-body-md text-slate mb-4">5-zone pocket springs with adaptive foam layers. Medium-firm feel for universal comfort.</p>
                <ul className="space-y-2 mb-6 text-body-sm text-graphite">
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> 28cm height</li>
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> 5 comfort zones</li>
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> OEKO-TEX certified</li>
                </ul>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-display-md font-bold">SAR 4,999</span>
                  <span className="text-body-sm text-slate line-through">SAR 6,499</span>
                </div>
                <Link href="/products/xps-premium" className="btn-primary w-full">
                  View Details
                </Link>
              </div>
            </article>

            {/* Hybrid */}
            <article className="card overflow-hidden group">
              <div className="aspect-[4/3] bg-slate/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="text-heading-lg font-semibold mb-2">Hybrid Elite</h3>
                <p className="text-body-md text-slate mb-4">Micro-coil transition layer with gel-infused memory foam. Cooling technology for hot sleepers.</p>
                <ul className="space-y-2 mb-6 text-body-sm text-graphite">
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> 26cm height</li>
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> Cooling gel layer</li>
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> CertiPUR-US certified</li>
                </ul>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-display-md font-bold">SAR 3,799</span>
                </div>
                <Link href="/products/hybrid-elite" className="btn-primary w-full">
                  View Details
                </Link>
              </div>
            </article>

            {/* Essential Foam */}
            <article className="card overflow-hidden group">
              <div className="aspect-[4/3] bg-slate/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="text-heading-lg font-semibold mb-2">Essential Foam</h3>
                <p className="text-body-md text-slate mb-4">High-density foam core with responsive transition layer. Exceptional value without compromise.</p>
                <ul className="space-y-2 mb-6 text-body-sm text-graphite">
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> 22cm height</li>
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> High-resilience foam</li>
                  <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sage" /> OEKO-TEX certified</li>
                </ul>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-display-md font-bold">SAR 2,499</span>
                </div>
                <Link href="/products/essential-foam" className="btn-primary w-full">
                  View Details
                </Link>
              </div>
            </article>
          </div>

          <div className="text-center mt-12">
            <Link href="/products" className="btn-secondary">
              View All Mattresses →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-charcoal text-white">
        <div className="container px-6 text-center">
          <h2 className="text-display-md font-bold mb-4">Not Sure Which Mattress?</h2>
          <p className="text-body-lg text-slate/80 max-w-xl mx-auto mb-8">
            Take our 2-minute sleep quiz for a personalized recommendation based on your sleep position, body type, and preferences.
          </p>
          <Link href="/quiz" className="btn-primary text-lg px-10">
            Start Sleep Quiz
          </Link>
        </div>
      </section>
    </main>
  );
}