import React from 'react';
import { 
  BookOpen, 
  Leaf, 
  Zap, 
  Car, 
  Trash2, 
  Droplet,
  Info,
  ExternalLink
} from 'lucide-react';

export default function About() {
  const categories = [
    {
      icon: Car,
      title: "Transportation Impact",
      desc: "Combustion engine travel accounts for over 25% of global greenhouse gases. Standard gas vehicles emit roughly 180g of CO2 per kilometer. Transitioning to metro systems, trains, or cycling reduces transit footprints by up to 90%.",
      tip: "Swapping drive commutes twice a week saves ~20kg CO2 monthly."
    },
    {
      icon: Zap,
      title: "Energy & Utilities Grid",
      desc: "Household electricity draw represents a high share of indirect coal/gas emissions. Coal releases 0.9kg of carbon per kWh generated. Optimizing thermostats and shutting down standby devices trim household grid load.",
      tip: "Lowering thermostats by 2 degrees in winter saves 15kg CO2 monthly."
    },
    {
      icon: BookOpen,
      title: "Agricultural Food Choices",
      desc: "Livestock farming produces high volumes of agricultural methane (which absorbs heat 25x more than carbon). Animal protein represents up to 10-50x more life-cycle emissions than grains or legumes.",
      tip: "Adopting vegetarian meals 4 times a week offsets 25kg CO2 monthly."
    },
    {
      icon: Trash2,
      title: "Waste & Methane Release",
      desc: "Landfills undergo anaerobic decomposition, producing large volumes of methane. Recycling metals and paper reduces raw material refinement energy by 60-90%. Composting prevents carbon conversion to methane.",
      tip: "Composting organic kitchen scraps offsets ~8kg CO2 monthly."
    }
  ];

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">About Carbon Footprints</h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Learn about carbon footprints, climate impact data, and scientific calculation frameworks.
        </p>
      </div>

      {/* Main Educational Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Columns: Main Content */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Banner */}
          <div className="glass-card bg-gradient-to-tr from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 rounded-3xl p-8 flex items-start gap-4">
            <div className="p-3 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm text-emerald-500">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold mb-2">Climate Science Overview</h2>
              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                A carbon footprint represents the total greenhouse gas emissions (carbon dioxide, methane, nitrous oxide) caused directly and indirectly by an individual, organization, or product. It is measured in equivalents of carbon dioxide (CO₂e).
              </p>
            </div>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {categories.map((cat, i) => (
              <div key={i} className="glass-card flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="p-2.5 bg-slate-100 dark:bg-zinc-900 rounded-xl text-emerald-500 self-start w-fit">
                    <cat.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-sm">{cat.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {cat.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/10 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Quick Action: {cat.tip}
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right Column: References */}
        <div className="space-y-6">
          
          {/* Scientific Reference Box */}
          <div className="glass-card space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Info className="h-4.5 w-4.5 text-emerald-500" />
              Calculation Standards
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-500 leading-relaxed">
              EcoTrack calculations are derived from standardized parameters verified by IPCC (Intergovernmental Panel on Climate Change) and EPA coefficients.
            </p>
            
            <div className="space-y-2.5 text-xs font-semibold">
              <a 
                href="https://www.ipcc.ch/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 rounded-lg bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 hover:text-emerald-500"
              >
                <span>IPCC Website</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a 
                href="https://www.epa.gov/ghgreporting" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 rounded-lg bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 hover:text-emerald-500"
              >
                <span>EPA Greenhouse Gas Reporting</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
