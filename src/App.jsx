import { useState } from 'react'
import OnboardingPage from './pages/OnboardingPage'
import ProjectSelectPage from './pages/ProjectSelectPage'
import DashboardPage from './pages/DashboardPage'

function App() {
  const [page, setPage] = useState(() => {
    const project = localStorage.getItem('active-project')
    return project ? 'dashboard' : localStorage.getItem('onboarding-done') ? 'projects' : 'onboarding'
  })

  const [activeProject, setActiveProject] = useState(() => {
    try {
      const saved = localStorage.getItem('active-project')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })

  function handleSelectProject(project) {
    setActiveProject(project)
    localStorage.setItem('active-project', JSON.stringify(project))
    setPage('dashboard')
  }
  function handleBack() {
    localStorage.removeItem('active-project')
    setActiveProject(null)
    setPage('projects')
  }

  if (page === 'onboarding') {
    return <OnboardingPage onGetStarted={() => {
      localStorage.setItem('onboarding-done', '1')
      setPage('projects')
    }} />
  }

  if (page === 'projects') {
    return <ProjectSelectPage onSelectProject={handleSelectProject} />
  }

  return (
    <DashboardPage
      project={activeProject}
      onBack={handleBack}
      onUpdateProject={(updated) => setActiveProject(updated)}
    />
  )
}

export default App
