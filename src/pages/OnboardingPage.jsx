export default function OnboardingPage({ onGetStarted }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 flex flex-col items-center justify-center px-6 text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-16">
        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.004-1.005z"/>
            <path d="M5.943 5.858H17.51a5.218 5.218 0 0 1-5.232 5.215h-2.13v2.057A5.215 5.215 0 0 1 4.94 18.345V6.863a1.005 1.005 0 0 1 1.003-1.005z" opacity=".5"/>
            <path d="M.372.001H11.94a5.218 5.218 0 0 1-5.232 5.215H4.578v2.057A5.215 5.215 0 0 1-.245 12.488V1.006A1.005 1.005 0 0 1 .372.001z" opacity=".25"/>
          </svg>
        </div>
        <span className="text-2xl font-bold tracking-tight">Jira Clone</span>
      </div>

      {/* Hero */}
      <div className="text-center max-w-2xl mb-12">
        <h1 className="text-5xl font-extrabold mb-5 leading-tight">
          Ship faster,<br />
          <span className="text-blue-400">stay organized.</span>
        </h1>
        <p className="text-blue-200 text-lg leading-relaxed">
          Plan, track, and manage your team's work in one place. From backlog to done — every ticket, every sprint, every time.
        </p>
      </div>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-3 mb-12">
        {['Kanban Boards', 'Sprint Planning', 'Team Collaboration', 'Progress Tracking'].map((f) => (
          <span key={f} className="px-4 py-2 bg-white/10 border border-white/20 rounded-full text-sm text-blue-100 backdrop-blur-sm">
            {f}
          </span>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={onGetStarted}
        className="px-8 py-4 bg-blue-500 hover:bg-blue-400 text-white font-semibold rounded-xl text-lg transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-blue-400/40 hover:-translate-y-0.5 cursor-pointer"
      >
        Get Started →
      </button>

      <p className="mt-6 text-blue-300 text-sm">No credit card required. Free forever.</p>

      {/* Bottom decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
    </div>
  )
}
