import React, { useState } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'Feedback', message: '' });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      return setError('Please fill in name, email, and message.');
    }
    
    setSuccess(true);
    setError('');
    setForm({ name: '', email: '', subject: 'Feedback', message: '' });
    
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Contact EcoTrack</h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Have feedback, integration proposals, or customer questions? Get in touch with our team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Columns: Contact Form */}
        <div className="glass-card lg:col-span-2 space-y-6">
          <h3 className="text-base font-bold flex items-center gap-1.5 text-emerald-500">
            <Mail className="h-5 w-5" />
            Send Feedback Message
          </h3>

          {success && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2" role="alert">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Feedback message received. Thank you!</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center gap-2" role="alert">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold mb-1 text-slate-400">YOUR FULL NAME</label>
                <input 
                  id="contact-name"
                  type="text" 
                  required 
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="glass-input" 
                  placeholder="Alex Johnson"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold mb-1 text-slate-400">EMAIL ADDRESS</label>
                <input 
                  id="contact-email"
                  type="email" 
                  required 
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="glass-input" 
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold mb-1 text-slate-400">INQUIRY SUBJECT</label>
              <select 
                id="contact-subject"
                value={form.subject} 
                onChange={e => setForm({ ...form, subject: e.target.value })}
                className="glass-input cursor-pointer"
              >
                <option value="Feedback">Feedback / Enhancement Suggestions</option>
                <option value="Integration">API / Business Integration</option>
                <option value="Account">Account Security & Issues</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold mb-1 text-slate-400">YOUR MESSAGE</label>
              <textarea 
                id="contact-message"
                rows="5" 
                required 
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                className="glass-input text-sm" 
                placeholder="Write your feedback..."
              ></textarea>
            </div>

            <button type="submit" className="btn-primary px-6 py-2.5 text-xs font-semibold rounded-xl">
              Submit Message
            </button>
          </form>

        </div>

        {/* Right Column: Contact details */}
        <div className="space-y-6">
          
          {/* Metadata Card */}
          <div className="glass-card space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <HelpCircle className="h-4.5 w-4.5 text-emerald-500" />
              Contact Information
            </h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-semibold">Support Desk</p>
                  <p className="text-slate-400 dark:text-zinc-500 mt-0.5">support@ecotrack.com</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-semibold">Hotline Call center</p>
                  <p className="text-slate-400 dark:text-zinc-500 mt-0.5">+1 (555) 326-8722</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-semibold">Office Address</p>
                  <p className="text-slate-400 dark:text-zinc-500 mt-0.5">100 Green Plaza, San Francisco, CA</p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
