import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Wind,
  ThermometerSun,
  Droplets,
  ShieldCheck,
  MapPin,
  Sprout,
  SlidersHorizontal,
  History,
  BellRing,
  CheckCircle2,
  CloudOff,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { Badge, SeverityBadge } from '../components/common/Badge.jsx';

const FEATURES = [
  {
    icon: MapPin,
    title: 'Precision Location Search',
    description:
      'Search any city, town, or district via Open-Meteo Geocoding and save your preferred farming coordinates.',
  },
  {
    icon: CloudRain,
    title: 'Live Weather & 7-Day Forecast',
    description:
      'Track temperature, humidity, wind speed, rain probability, and precipitation with clear visual charts.',
  },
  {
    icon: Sprout,
    title: 'Crop & Growth-Stage Context',
    description:
      'Choose from managed crops such as Wheat, Rice, Maize, Cotton, and Tomato along with their current stage.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Rule Engine',
    description:
      'Every advisory cites its exact rule ID (R01–R05), detected weather condition, threshold, and reasoning.',
  },
  {
    icon: BellRing,
    title: 'Weather Risk Alerts',
    description:
      'Receive clear Low, Moderate, and High severity indicators whenever conditions cross configured limits.',
  },
  {
    icon: History,
    title: 'Advisory History Log',
    description:
      'Review past weather snapshots, crop stages, and generated guidance anytime from your farmer portal.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Register & Set Location',
    description: 'Create your farmer account and choose your field location to retrieve verified coordinates.',
  },
  {
    step: '02',
    title: 'Select Crop & Stage',
    description: 'Pick the crop you are growing and its active growth stage from the database-managed catalog.',
  },
  {
    step: '03',
    title: 'Fetch Live Weather',
    description: 'The backend validates live observations and forecast data from Open-Meteo before evaluation.',
  },
  {
    step: '04',
    title: 'Review Advisory Rules',
    description: 'Inspect matched rules, recommended actions, alert severity, and decision-support guidance.',
  },
];

const RULE_PREVIEW = [
  {
    id: 'R01',
    title: 'High Probability of Rain',
    condition: 'Rain probability ≥ 70%',
    action: 'Consider postponing irrigation when immediate watering is not required.',
    severity: 'High',
    icon: CloudRain,
  },
  {
    id: 'R02',
    title: 'Strong or Unsuitable Wind',
    condition: 'Wind speed ≥ 20 km/h',
    action: 'Avoid pesticide or fertilizer spraying during unsuitable wind conditions.',
    severity: 'High',
    icon: Wind,
  },
  {
    id: 'R03',
    title: 'Very High Temperature',
    condition: 'Temperature ≥ 35 °C',
    action: 'Check soil moisture and irrigation requirements more frequently.',
    severity: 'Moderate',
    icon: ThermometerSun,
  },
  {
    id: 'R04',
    title: 'High Humidity & Wet Conditions',
    condition: 'Humidity ≥ 80% with rain or wet conditions',
    action: 'Increase attention to weather-related crop risks.',
    severity: 'Moderate',
    icon: Droplets,
  },
  {
    id: 'R05',
    title: 'Weather Data Unavailable',
    condition: 'Provider data missing or invalid',
    action: 'Display data-unavailable status and suppress weather-based advice.',
    severity: 'High',
    icon: CloudOff,
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <BrandLogo to="/" />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted">
            <a href="#features" className="hover:text-ink transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ink transition-colors">
              How It Works
            </a>
            <a href="#advisory-preview" className="hover:text-ink transition-colors">
              Advisory Rules
            </a>
            <a href="#benefits" className="hover:text-ink transition-colors">
              Benefits
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-3.5 py-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge tone="brand">Rule-Based Agricultural Decision Support</Badge>
              <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-ink leading-[1.12] tracking-tight">
                Smarter Farming Starts With Better Weather Insights
              </h1>
              <p className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
                Combine live Open-Meteo weather forecasts with crop-specific growth stages and
                transparent, configurable advisory rules to plan irrigation, spraying, and daily
                field monitoring with clarity.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-border bg-surface text-ink text-sm font-semibold hover:bg-subtle transition-colors"
                >
                  Explore Features
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600" />
                  Live Open-Meteo API
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600" />
                  Explainable Rules (R01–R05)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-600" />
                  Admin Rule Management
                </span>
              </div>
            </div>

            {/* Hero visual card (clearly marked sample) */}
            <div className="lg:col-span-5">
              <div className="card-surface p-5 sm:p-6 bg-canvas/70 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                      Illustrative Rule Preview
                    </p>
                    <p className="text-sm font-semibold text-ink mt-0.5">
                      Wheat · Flowering Stage
                    </p>
                  </div>
                  <SeverityBadge severity="High" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-surface border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Rain Prob.</span>
                      <CloudRain className="w-4 h-4 text-sky-600" />
                    </div>
                    <p className="text-xl font-bold text-ink mt-1 tabular-nums">78%</p>
                  </div>
                  <div className="bg-surface border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>Wind Speed</span>
                      <Wind className="w-4 h-4 text-brand-600" />
                    </div>
                    <p className="text-xl font-bold text-ink mt-1 tabular-nums">23 km/h</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-lg border border-red-200 bg-red-50/70 p-3 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-red-900">
                      <span className="px-1.5 py-0.5 rounded bg-surface border border-red-200 text-[10px]">
                        R01
                      </span>
                      High Probability of Rain
                    </div>
                    <p className="text-red-800 mt-1">
                      Consider postponing irrigation when immediate watering is not required.
                    </p>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50/70 p-3 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-red-900">
                      <span className="px-1.5 py-0.5 rounded bg-surface border border-red-200 text-[10px]">
                        R02
                      </span>
                      Strong or Unsuitable Wind
                    </div>
                    <p className="text-red-800 mt-1">
                      Avoid pesticide or fertilizer spraying during unsuitable wind conditions.
                    </p>
                  </div>
                </div>

                <p className="text-[11px] text-ink-soft leading-snug">
                  Sample values shown for demonstration. Logged-in dashboards always fetch live
                  weather data from Open-Meteo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
              Core Capabilities
            </p>
            <h2 className="text-3xl font-display font-bold text-ink mt-2">
              Everything needed for weather-aware field decisions
            </h2>
            <p className="text-sm text-ink-muted mt-2 leading-relaxed">
              Designed for clarity and reliability without black-box predictions—every recommendation
              traces directly back to measured weather values and admin-configured rules.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card-surface p-5 space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-ink">{feature.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-surface border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                Workflow
              </p>
              <h2 className="text-3xl font-display font-bold text-ink mt-2">
                From live weather to crop advisory in four steps
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {STEPS.map((item) => (
                <div key={item.step} className="rounded-xl border border-border bg-canvas/60 p-5">
                  <span className="inline-block text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 rounded-md px-2 py-1 tabular-nums">
                    STEP {item.step}
                  </span>
                  <h3 className="text-base font-semibold text-ink mt-4">{item.title}</h3>
                  <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Advisory Preview */}
        <section id="advisory-preview" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
              Advisory Rule Engine
            </p>
            <h2 className="text-3xl font-display font-bold text-ink mt-2">
              Five transparent, configurable advisory rules
            </h2>
            <p className="text-sm text-ink-muted mt-2 leading-relaxed">
              Thresholds are stored in MongoDB and can be adjusted, activated, or deactivated by
              authorized administrators without modifying application code.
            </p>
          </div>
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-subtle border-b border-border text-xs font-semibold text-ink-muted uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">Rule ID</th>
                    <th className="px-5 py-3.5">Condition</th>
                    <th className="px-5 py-3.5">Recommended Guidance</th>
                    <th className="px-5 py-3.5">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {RULE_PREVIEW.map((rule) => {
                    const Icon = rule.icon;
                    return (
                      <tr key={rule.id} className="hover:bg-subtle/40 transition-colors">
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 font-semibold text-ink">
                            <Icon className="w-4 h-4 text-brand-600" />
                            {rule.id}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-ink">{rule.title}</p>
                          <p className="text-xs text-ink-muted mt-0.5">{rule.condition}</p>
                        </td>
                        <td className="px-5 py-4 text-ink-muted max-w-md">{rule.action}</td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <SeverityBadge severity={rule.severity} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="benefits" className="bg-brand-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-3xl font-display font-bold text-white">
                Built for practical farming guidance and academic rigor
              </h2>
              <p className="text-brand-100 text-sm sm:text-base leading-relaxed max-w-2xl">
                General weather apps show raw numbers. AgroWeather translates live conditions into
                plain-language, crop-aware guidance while strictly avoiding misleading output when
                weather data is unavailable.
              </p>
              <div className="grid sm:grid-cols-2 gap-3 pt-2 text-sm text-brand-50">
                <div className="flex items-start gap-2.5">
                  <SlidersHorizontal className="w-4 h-4 shrink-0 mt-0.5 text-brand-300" />
                  <span>Admin-configurable rule thresholds &amp; activation toggles</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-brand-300" />
                  <span>Role-based JWT authentication with bcrypt hashing</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CloudOff className="w-4 h-4 shrink-0 mt-0.5 text-brand-300" />
                  <span>Safe data-unavailable handling (R05) with zero fabricated weather</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <History className="w-4 h-4 shrink-0 mt-0.5 text-brand-300" />
                  <span>Persistent advisory history tied to weather snapshots</span>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white text-brand-800 text-sm font-semibold hover:bg-brand-50 transition-colors"
              >
                Create Farmer Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-brand-500 text-brand-50 text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                Administrator Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex items-center gap-3">
            <BrandLogo to="/" size="sm" />
            <span className="hidden sm:inline text-border">|</span>
            <span>Weather-Based Crop Advisory System (SEDP Project)</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-ink transition-colors">
              Farmer Login
            </Link>
            <Link to="/admin/login" className="hover:text-ink transition-colors">
              Admin Login
            </Link>
            <span>Weather data via Open-Meteo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
