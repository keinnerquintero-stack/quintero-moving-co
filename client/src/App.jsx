import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import RequireRole from './components/RequireRole.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import Areas from './pages/Areas.jsx'
import Quote from './pages/Quote.jsx'
import Status from './pages/Status.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import { Account, AccountLayout, AccountMoves, AccountProfile, AccountRequest, AccountRequests } from './pages/Account.jsx'
import NotFound from './pages/NotFound.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import Overview from './pages/admin/Overview.jsx'
import Requests from './pages/admin/Requests.jsx'
import RequestDetail from './pages/admin/RequestDetail.jsx'
import Bookings from './pages/admin/Bookings.jsx'
import Calendar from './pages/admin/Calendar.jsx'
import AdminAreas from './pages/admin/Areas.jsx'
import Customers from './pages/admin/Customers.jsx'
import AdminServices from './pages/admin/Services.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="areas" element={<Areas />} />
        <Route path="quote" element={<Quote />} />
        <Route path="status" element={<Status />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="account" element={<RequireRole role="customer"><AccountLayout /></RequireRole>}>
          <Route index element={<Account />} />
          <Route path="requests" element={<AccountRequests />} />
          <Route path="requests/:id" element={<AccountRequest />} />
          <Route path="moves" element={<AccountMoves />} />
          <Route path="profile" element={<AccountProfile />} />
        </Route>
        <Route path="admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
          <Route index element={<Overview />} />
          <Route path="requests" element={<Requests />} />
          <Route path="requests/:id" element={<RequestDetail />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="areas" element={<AdminAreas />} />
          <Route path="customers" element={<Customers />} />
          <Route path="services" element={<AdminServices />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
