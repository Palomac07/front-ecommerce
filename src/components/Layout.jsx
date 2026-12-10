import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function Layout() {
  const { pathname } = useLocation()

  // Al cambiar de pantalla, arriba de todo (el navegador no lo hace solo en una SPA).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="layout">
      <Navbar />
      <main className="contenido">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
