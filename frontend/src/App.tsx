import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import { RootLayout } from './components/templates/RootLayout'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProjectsPage } from './pages/ProjectsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={
          <RootLayout navigation={[
            { label: 'Projects', href: '/projects' },
            { label: 'The work', href: '/#work' },
            { label: 'The approach', href: '/#approach' },
          ]}>
            <Outlet />
          </RootLayout>
        }>
          <Route index element={<HomePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
