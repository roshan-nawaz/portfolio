import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import { RootLayout } from './components/templates/RootLayout'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={
          <RootLayout navigation={[{ label: 'The work', href: '/#work' }, { label: 'The approach', href: '/#approach' }]}>
            <Outlet />
          </RootLayout>
        }>
          <Route index element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
