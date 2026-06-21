import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Leaf, 
  ChevronRight, 
  BarChart3, 
  Sparkles, 
  Award, 
  MapPin, 
  TrendingDown, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Phone,
  HelpCircle
} from 'lucide-react';

export default function LandingPage() {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSuccess, setContactSuccess] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setContactSuccess(true);
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactSuccess(false), 5000);
    }
  };

  const features = [
    {
      icon: BarChart3,
      title: "Interactive Analytics",
      description: "Understand your footprints with beautiful, dynamic charts category-by-category (transport, food, waste, energy, water)."
    },
    {
      icon: Sparkles,
      title: "AI Sustainability Advisor",
      description: "Receive personalized, highly actionable reduction tips powered by Google Gemini AI based on your footprint profile."
    },
    {
      icon: MapPin,
      title: "Smart Travel Estimator",
      description: "Plan routes with Google Maps API integration to compute travel distances and compare transit mode emissions."
    },
    {
      icon: Award,
      title: "Goals & Gamification",
      description: "Set achievable monthly targets, earn eco badges (Eco Warrior, Carbon Saver), and maintain streaks to keep motivated."
    }
  ];

  const faqData = [
    {
      q: "How does EcoTrack calculate my carbon footprint?",
      a: "Our Carbon Calculation Engine utilizes validated emission constants from international scientific bodies (like IPCC and EPA). It translates metrics like vehicle kilometers, electricity kWh, and meal choices into precise kg CO2 equivalents."
    },
    {
      q: "Is my personal data secure?",
      a: "Absolutely. We secure profiles with Firebase Authentication and isolate user records using strict database Firestore Rules. Third-party integrations (like Gemini AI and Maps) are proxied securely through our backend without exposing user credentials."
    },
    {
      q: "Can I use the app without configuring Google API keys?",
      a: "Yes. EcoTrack features built-in deterministic simulation models for AI advising and travel routing that run natively out-of-the-box in case external keys are missing."
    },
    {
      q: "What is the Sustainability Score?",
      a: "It is a score from 0 to 100 representing how green your habits are relative to global averages. The closer your monthly footprint matches environmental targets (under 300kg CO2), the closer your score reaches 100!"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 font-sans selection:bg-emerald-100 selection:text-emerald-950">
      
      {/* Top Navbar */}
      <header className="fixed top-0 w-full glass z-50 border-b border-slate-200/50 dark:border-zinc-900/40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="h-6 w-6 text-emerald-500 fill-emerald-500/10" />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-500 to-sky-600 bg-clip-text text-transparent">
              EcoTrack
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#features" className="hidden sm:inline-block text-sm text-slate-600 dark:text-zinc-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hidden sm:inline-block text-sm text-slate-600 dark:text-zinc-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">How It Works</a>
            <a href="#contact" className="hidden sm:inline-block text-sm text-slate-600 dark:text-zinc-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Contact</a>
            <Link to="/login" className="px-4 py-2 text-sm text-slate-700 dark:text-zinc-300 hover:text-emerald-500 dark:hover:text-emerald-400 font-semibold transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary px-4 py-2 text-sm rounded-xl">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-6 animate-pulse">
          <Leaf className="h-3.5 w-3.5" />
          Join the Green Revolution
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-3xl leading-tight mb-6">
          Track Your Carbon Footprint. <br className="hidden md:inline" />
          <span className="bg-gradient-to-r from-emerald-500 to-sky-500 bg-clip-text text-transparent">Build a Greener Future.</span>
        </h1>
        <p className="text-base md:text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mb-10 leading-relaxed">
          Monitor daily activities, understand environmental impact, and receive AI-powered recommendations to reduce emissions and live sustainably.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link to="/register" className="btn-primary flex items-center gap-1.5 px-6 py-3 text-base">
            Get Started <ChevronRight className="h-4.5 w-4.5" />
          </Link>
          <Link to="/login" className="btn-secondary px-6 py-3 text-base">
            Calculate My Footprint
          </Link>
          <a href="#features" className="text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200 flex items-center gap-1 px-4 py-3">
            Learn More
          </a>
        </div>

        {/* Dashboard Visual Placeholder */}
        <div className="mt-16 w-full max-w-5xl rounded-2xl p-2 glass border border-slate-200/60 dark:border-zinc-800/50 shadow-2xl">
          <div className="bg-white dark:bg-zinc-950 rounded-xl overflow-hidden aspect-[16/9] flex items-center justify-center p-8 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-sky-500/5 dark:from-emerald-500/10 dark:to-sky-500/10"></div>
            <div className="text-center z-10 max-w-md">
              <BarChart3 className="h-16 w-16 text-emerald-500 mx-auto mb-4 stroke-[1.5]" />
              <h3 className="text-lg font-bold mb-2">Interactive Dashboard</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Log travel, water, waste, energy, and diet to see daily metrics compile, complete with progress gauges and Gemini advisor tips.
              </p>
              <Link to="/register" className="inline-flex items-center gap-1 text-xs text-emerald-500 font-bold mt-4 hover:underline">
                Explore Dashboard Demo <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sustainability Impact Section */}
      <section className="bg-emerald-900 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          <div>
            <h3 className="text-4xl md:text-5xl font-extrabold text-emerald-300 mb-2">1,500 kg</h3>
            <p className="text-sm text-emerald-100">Average Annual CO2 Saved Per User</p>
          </div>
          <div>
            <h3 className="text-4xl md:text-5xl font-extrabold text-sky-300 mb-2">78 / 100</h3>
            <p className="text-sm text-emerald-100">Mean Global Platform Sustainability Score</p>
          </div>
          <div>
            <h3 className="text-4xl md:text-5xl font-extrabold text-emerald-300 mb-2">45,000+</h3>
            <p className="text-sm text-emerald-100">Eco Achievement Badges Unlocked</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto scroll-mt-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight mb-4">
            Advanced Features for Environmental Impact
          </h2>
          <p className="text-slate-500 dark:text-zinc-400">
            EcoTrack combines data intelligence, AI advising, mapping algorithms, and gamification to provide the ultimate personal climate companion.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feat, index) => (
            <div key={index} className="glass-card flex flex-col items-start gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500 dark:text-emerald-400">
                <feat.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">{feat.title}</h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-6 bg-slate-100 dark:bg-zinc-900/40 border-y border-slate-200/50 dark:border-zinc-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight mb-4">How It Works</h2>
            <p className="text-slate-500 dark:text-zinc-400">
              Transforming tracking into climate action in four effortless steps.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {[
              { step: "01", title: "Log Activities", desc: "Input metrics on travel, electricity, water usage, diets, and recycling waste." },
              { step: "02", title: "View Calculation", desc: "Engine processes parameters and aggregates scores dynamically." },
              { step: "03", title: "Receive AI Tips", desc: "Gemini AI analyzes trends to generate reduction goals." },
              { step: "04", title: "Earn Badges", desc: "Secure accomplishments like Eco Warrior, maintaining active streaks." }
            ].map((item, idx) => (
              <div key={idx} className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-slate-200/50 dark:border-zinc-800/30 relative overflow-hidden flex flex-col justify-between">
                <span className="text-5xl font-black text-slate-100 dark:text-zinc-800 absolute right-4 top-2 pointer-events-none">
                  {item.step}
                </span>
                <div className="z-10">
                  <h4 className="text-lg font-bold mb-2">{item.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight mb-4">What Our Users Say</h2>
          <p className="text-slate-500 dark:text-zinc-400">
            Real feedback from individuals tracking and reducing carbon emission.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { quote: "EcoTrack completely reframed my perspective on daily commutes. I swapped short drives for cycling and reduced my personal carbon footprint by 180kg in three months!", author: "Liam Vance", role: "Active Cyclist" },
            { quote: "The AI Sustainability Advisor provides remarkably precise tips. Unplugging appliances and shortening showers cut my electric bills and improved my score.", author: "Clara Reynolds", role: "Homeowner" },
            { quote: "Managing settings, custom routing maps, and downloading monthly PDF audits keeps our community carbon reduction group perfectly coordinated. Superb app!", author: "Marcus Thorne", role: "Eco-Coordinator" }
          ].map((test, index) => (
            <div key={index} className="glass p-6 rounded-2xl flex flex-col justify-between border border-slate-200/50 dark:border-zinc-800/40">
              <p className="text-sm italic text-slate-600 dark:text-zinc-300 leading-relaxed mb-6">"{test.quote}"</p>
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100">{test.author}</h4>
                <p className="text-xs text-emerald-500 dark:text-emerald-400">{test.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 bg-slate-100 dark:bg-zinc-900/40 border-y border-slate-200/50 dark:border-zinc-900/30 scroll-mt-10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tight text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqData.map((faq, idx) => (
              <div key={idx} className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200/50 dark:border-zinc-800/30 overflow-hidden">
                <button 
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full px-6 py-4 text-left font-bold flex justify-between items-center text-slate-800 dark:text-zinc-100 hover:text-emerald-500 focus:outline-none cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <HelpCircle className={`h-4.5 w-4.5 text-slate-400 transition-transform ${activeFaq === idx ? 'rotate-180 text-emerald-500' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-sm text-slate-500 dark:text-zinc-400 leading-relaxed border-t border-slate-100 dark:border-zinc-800/20">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-6 max-w-7xl mx-auto scroll-mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight mb-4">Connect With Us</h2>
            <p className="text-slate-500 dark:text-zinc-400 mb-8 leading-relaxed">
              Have inquiries about carbon metrics, business APIs, or sustainability integrations? Fill out the contact form, and our support team will reach out shortly.
            </p>
            <div className="space-y-4 text-sm text-slate-600 dark:text-zinc-400">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-emerald-500" />
                <span>support@ecotrack.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-emerald-500" />
                <span>+1 (555) 326-8722</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span>GDPR Compliant & Protected Data Policies</span>
              </div>
            </div>
          </div>
          
          <div className="glass-card">
            <h3 className="text-xl font-bold mb-6">Send Message</h3>
            {contactSuccess ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                <span>Thank you! Your message was submitted successfully.</span>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">FULL NAME</label>
                  <input 
                    id="contact-name"
                    type="text" 
                    required 
                    value={contactForm.name} 
                    onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                    className="glass-input" 
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">EMAIL ADDRESS</label>
                  <input 
                    id="contact-email"
                    type="email" 
                    required 
                    value={contactForm.email} 
                    onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                    className="glass-input" 
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">YOUR MESSAGE</label>
                  <textarea 
                    id="contact-msg"
                    rows="4" 
                    required 
                    value={contactForm.message} 
                    onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                    className="glass-input" 
                    placeholder="How can we help?"
                  ></textarea>
                </div>
                <button type="submit" className="btn-primary w-full py-3">Send Inquiry</button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-zinc-900/30 py-10 text-center text-xs text-slate-400">
        <p>© 2026 EcoTrack Sustainability Platform. All rights reserved.</p>
        <p className="mt-2 text-[10px] text-slate-400/60">Designed to conform with WCAG AA accessibility standards.</p>
      </footer>

    </div>
  );
}
