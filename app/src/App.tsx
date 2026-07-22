import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Overview from './pages/Overview'
import Marketing from './pages/Marketing'
import Content from './pages/Content'
import Accounts from './pages/Accounts'
import AccountDetail from './pages/AccountDetail'
import Fans from './pages/Fans'
import Finance from './pages/Finance'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="marketing" element={<Marketing />} />
        <Route path="content" element={<Content />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="accounts/:platform" element={<AccountDetail />} />
        <Route path="fans" element={<Fans />} />
        <Route path="finance" element={<Finance />} />
      </Route>
    </Routes>
  )
}
