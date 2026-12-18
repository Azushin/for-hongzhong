import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import { useMobileKeyboard } from './hooks/useMobileKeyboard'
import { useT, tr } from './hooks/useT'

const About = lazy(() => import('./pages/About'))
const Services = lazy(() => import('./pages/Services'))
const Products = lazy(() => import('./pages/Products'))
const Contact = lazy(() => import('./pages/Contact'))
const Policy = lazy(() => import('./pages/Policy'))
const Shop = lazy(() => import('./pages/Shop'))
const Order = lazy(() => import('./pages/Order'))
const Orders = lazy(() => import('./pages/Orders'))
const Inbox = lazy(() => import('./pages/Inbox'))
const InquiryStatus = lazy(() => import('./pages/InquiryStatus'))

export default function App() {
  useMobileKeyboard()
  const t = useT()
  const loading = <div className="wrap loading" role="status">{t(tr('読み込み中…','正在加载…','Loading…'))}</div>
  return <Suspense fallback={loading}><Routes>
    <Route path="/orders" element={<Orders />} />
    <Route path="/inbox" element={<Inbox />} />
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="services" element={<Services />} />
      <Route path="products" element={<Products />} />
      <Route path="contact" element={<Contact />} />
      <Route path="inquiry" element={<InquiryStatus />} />
      <Route path="shop" element={<Shop />} />
      <Route path="order" element={<Order />} />
      {['privacy','disclaimer','commerce','*'].map(path => <Route key={path} path={path} element={<Policy />} />)}
    </Route>
  </Routes></Suspense>
}
