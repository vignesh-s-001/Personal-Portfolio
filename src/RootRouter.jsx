import { useEffect, useState } from 'react'
import App from './App.jsx'
import V2Portfolio from './pages/V2Portfolio.jsx'

export default function RootRouter() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const isV2 = pathname === '/v2' || pathname.startsWith('/v2/')

  return isV2 ? <V2Portfolio /> : <App />
}
