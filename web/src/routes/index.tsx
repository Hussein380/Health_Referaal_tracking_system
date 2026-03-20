import { createFileRoute } from '@tanstack/react-router'
import {
  MapPin,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  BellRing,
  Truck,
  HelpCircle,
  ArrowRight,
  HeartPulse,
} from 'lucide-react'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

const GREEN = '#1B4332'
const GREEN_DARK = '#0f2d1e'

function LandingPage() {
  return (
    <div className="font-sans overflow-x-hidden">
      <LandingNav />
      <HeroSection />
      <StatsStrip />
      <ProblemSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
      <LandingFooter />
    </div>
  )
}

function LandingNav() {
  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-green-100">
      <div className="max-w-6xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: GREEN }}
          >
            <HeartPulse className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg" style={{ color: GREEN }}>
            <span className="font-bold">LastMile</span>
            <span className="font-normal"> Health</span>
          </span>
        </div>
        <button
          className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
          style={{ borderColor: GREEN, color: GREEN }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f0fdf4')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          Sign In
        </button>
      </div>
    </nav>
  )
}

function HeroSection() {
  return (
    <section
      className="relative py-24 md:py-32"
      style={{
        backgroundColor: GREEN,
        backgroundImage:
          'radial-gradient(ellipse at 5% 10%, rgba(52,211,153,0.12) 0%, transparent 55%), radial-gradient(ellipse at 95% 90%, rgba(251,191,36,0.06) 0%, transparent 55%)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 lg:px-6">
        <div className="max-w-3xl">
          {/* Badge — lives outside any overflow-hidden container */}
          <div className="fade-in-up inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-green-200 text-xs font-medium mb-8 tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
            Built for frontline health workers in low-resource settings
          </div>

          {/* Headline */}
          <h1
            className="fade-in-up delay-100 font-serif text-5xl md:text-6xl lg:text-[4.5rem] text-white leading-[1.05] mb-5"
          >
            Close the<br />referral loop.
          </h1>

          <p className="fade-in-up delay-200 text-xl md:text-2xl font-light text-green-100 mb-5">
            Ensure every patient reaches care.
          </p>

          <p className="fade-in-up delay-300 text-green-300 text-base leading-relaxed mb-10 max-w-xl">
            Transport barriers, process confusion, and lack of follow-up leave
            patients stranded after referral. LastMile Health puts health workers
            in control of the entire referral journey — from the first form to
            confirmed attendance.
          </p>

          {/* CTAs */}
          <div className="fade-in-up delay-400 flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-colors"
              style={{ backgroundColor: '#FBBF24', color: GREEN }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#FCD34D')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FBBF24')}
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
            <button className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium text-white border border-white/25 hover:bg-white/10 transition-colors">
              See How It Works
            </button>
          </div>
        </div>
      </div>

      {/* Decorative concentric circles — overflow-x-hidden on page wrapper prevents scroll */}
      <div className="absolute right-[-80px] top-1/2 -translate-y-1/2 pointer-events-none hidden lg:block">
        <div className="relative w-[420px] h-[420px]">
          <div className="absolute inset-0 rounded-full border border-white/5" />
          <div className="absolute inset-[60px] rounded-full border border-white/5" />
          <div className="absolute inset-[120px] rounded-full border border-white/5" />
          <div className="absolute inset-[180px] rounded-full border border-white/8" />
        </div>
      </div>
    </section>
  )
}

function StatsStrip() {
  const stats = [
    {
      value: 'Up to 67%',
      label: 'of referrals are never completed in low-resource settings',
    },
    {
      value: '1 in 3',
      label: 'patients cite transport cost as the primary barrier to follow-through',
    },
    {
      value: '3×',
      label: 'increase in completion rates with structured follow-up',
    },
  ]

  return (
    <section className="bg-green-50 border-y border-green-100">
      <div className="max-w-6xl mx-auto px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {stats.map((stat, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <span
                className="font-serif text-4xl leading-none"
                style={{ color: GREEN }}
              >
                {stat.value}
              </span>
              <span className="text-sm text-gray-500 leading-relaxed">{stat.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-gray-400">
          * Statistics are approximate estimates based on published research in sub-Saharan Africa and low-resource settings.
        </p>
      </div>
    </section>
  )
}

function ProblemSection() {
  const problems = [
    {
      icon: Truck,
      title: 'Transport Barriers',
      description:
        'Distance and cost make it impossible for many patients to reach referral facilities. Without visibility into these barriers, health workers cannot intervene in time.',
    },
    {
      icon: HelpCircle,
      title: 'Process Confusion',
      description:
        'Health workers and patients often do not know which facility to attend, what documents to bring, or what to expect — leading to wasted journeys and missed care.',
    },
    {
      icon: BellRing,
      title: 'No Follow-Up',
      description:
        'Once a referral is issued, there is typically no mechanism to confirm the patient arrived. Lost patients are invisible in manual, paper-based systems.',
    },
  ]

  return (
    <section className="bg-white py-20 md:py-24">
      <div className="max-w-6xl mx-auto px-4 lg:px-6">
        <div className="mb-12">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-widest mb-3">
            The Referral Gap
          </p>
          <h2
            className="font-serif text-3xl md:text-4xl leading-tight"
            style={{ color: GREEN }}
          >
            Why referrals go<br />uncompleted
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {problems.map((problem, i) => (
            <div key={i} className="flex flex-col gap-4">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#f0fdf4' }}
              >
                <problem.icon className="w-5 h-5" style={{ color: GREEN }} />
              </div>
              <div>
                <h3
                  className="font-semibold text-base mb-2"
                  style={{ color: GREEN }}
                >
                  {problem.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {problem.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    {
      icon: ClipboardList,
      title: 'Create Referrals',
      description:
        'Guided, standardized forms capture everything the receiving facility needs — patient info, clinical reason, and referring worker. No lost notes, no missing details.',
    },
    {
      icon: MapPin,
      title: 'Distance & Cost Scoring',
      description:
        'Automatically calculate a referral risk score based on distance to the facility and estimated transport cost. Surface the hardest cases before they become crises.',
    },
    {
      icon: AlertTriangle,
      title: 'Flag High-Risk Referrals',
      description:
        'When a referral scores as high-risk, supervisors are alerted immediately — so transport support or extra guidance can be arranged before the patient misses care.',
    },
    {
      icon: CheckCircle2,
      title: 'Track Completion',
      description:
        'Every referral has a live status. Follow up, confirm attendance, and mark referrals complete. No patient is invisible. No referral is forgotten.',
    },
  ]

  return (
    <section className="py-20 md:py-24" style={{ backgroundColor: '#fffbeb' }}>
      <div className="max-w-6xl mx-auto px-4 lg:px-6">
        <div className="mb-12">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-widest mb-3">
            Core Features
          </p>
          <h2
            className="font-serif text-3xl md:text-4xl leading-tight"
            style={{ color: GREEN }}
          >
            Built for the frontline
          </h2>
          <p className="text-gray-500 mt-3 text-sm leading-relaxed max-w-lg">
            Four tools designed to address the four most critical breakdowns
            in the referral chain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((feature, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-6 border border-amber-100 flex gap-4"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: GREEN }}
              >
                <feature.icon className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1.5 text-sm">
                  {feature.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      title: 'Refer',
      description:
        'Health worker creates a structured referral at the point of care — with all the information patients and facilities need to act.',
    },
    {
      number: '02',
      title: 'Assess',
      description:
        'The system automatically scores the referral for risk based on distance, transport cost, and patient context. High-risk cases are flagged immediately.',
    },
    {
      number: '03',
      title: 'Track',
      description:
        'Follow up with the patient until they reach care. Mark the referral complete. Close the loop — and know every patient made it.',
    },
  ]

  return (
    <section className="bg-white py-20 md:py-24 border-t border-green-50">
      <div className="max-w-6xl mx-auto px-4 lg:px-6">
        <div className="mb-14">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-widest mb-3">
            How It Works
          </p>
          <h2
            className="font-serif text-3xl md:text-4xl leading-tight"
            style={{ color: GREEN }}
          >
            Three steps to close the loop
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col">
              <span
                className="font-serif text-6xl leading-none mb-5 select-none"
                style={{ color: '#bbf7d0' }}
              >
                {step.number}
              </span>
              <h3
                className="font-semibold text-lg mb-3"
                style={{ color: GREEN }}
              >
                {step.title}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section
      className="py-24 md:py-28"
      style={{ backgroundColor: GREEN }}
    >
      <div className="max-w-6xl mx-auto px-4 lg:px-6 text-center">
        <h2
          className="font-serif text-3xl md:text-4xl text-white mb-4"
        >
          Ready to close the referral loop?
        </h2>
        <p className="text-green-300 mb-8 max-w-sm mx-auto text-sm leading-relaxed">
          Join health workers ensuring their patients reach care — from
          first referral to confirmed attendance.
        </p>
        <button
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg text-sm font-semibold transition-colors"
          style={{ backgroundColor: '#FBBF24', color: GREEN }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#FCD34D')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FBBF24')}
        >
          Get Started
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  )
}

function LandingFooter() {
  return (
    <footer style={{ backgroundColor: GREEN_DARK }}>
      <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded flex items-center justify-center bg-green-800">
            <HeartPulse className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-green-400 text-sm font-medium">LastMile Health</span>
        </div>
        <p className="text-green-800 text-xs">
          © 2025 LastMile Health — Closing the referral gap.
        </p>
        <a
          href="/admin/"
          className="text-green-800 hover:text-green-600 text-xs transition-colors"
        >
          Admin
        </a>
      </div>
    </footer>
  )
}
