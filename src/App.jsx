import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AppLayout } from './components/layout/AppLayout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Reports = lazy(() => import('./pages/Reports'))
const Assistant = lazy(() => import('./pages/Assistant'))
const Settings = lazy(() => import('./pages/Settings'))
const AuditLogs = lazy(() => import('./pages/AuditLogs'))
const NotFound = lazy(() => import('./pages/NotFound'))

const Houses = lazy(() => import('./pages/properties/Houses'))
const HouseForm = lazy(() => import('./pages/properties/HouseForm'))
const HouseDetail = lazy(() => import('./pages/properties/HouseDetail'))
const Rooms = lazy(() => import('./pages/properties/Rooms'))
const RoomForm = lazy(() => import('./pages/properties/RoomForm'))
const RoomDetail = lazy(() => import('./pages/properties/RoomDetail'))
const RoomTypes = lazy(() => import('./pages/properties/RoomTypes'))
const Amenities = lazy(() => import('./pages/properties/Amenities'))

const Tenants = lazy(() => import('./pages/tenants/Tenants'))
const TenantForm = lazy(() => import('./pages/tenants/TenantForm'))
const TenantDetail = lazy(() => import('./pages/tenants/TenantDetail'))

const Contracts = lazy(() => import('./pages/rentals/Contracts'))
const ContractForm = lazy(() => import('./pages/rentals/ContractForm'))
const ContractDetail = lazy(() => import('./pages/rentals/ContractDetail'))
const Renewals = lazy(() => import('./pages/rentals/Renewals'))
const Deposits = lazy(() => import('./pages/rentals/Deposits'))

const Invoices = lazy(() => import('./pages/billing/Invoices'))
const InvoiceDetail = lazy(() => import('./pages/billing/InvoiceDetail'))
const Payments = lazy(() => import('./pages/billing/Payments'))
const PaymentForm = lazy(() => import('./pages/billing/PaymentForm'))
const PaymentDetail = lazy(() => import('./pages/billing/PaymentDetail'))
const Refunds = lazy(() => import('./pages/billing/Refunds'))
const PaymentMethods = lazy(() => import('./pages/billing/PaymentMethods'))

const UtilityTypes = lazy(() => import('./pages/utilities/UtilityTypes'))
const Meters = lazy(() => import('./pages/utilities/Meters'))
const MeterForm = lazy(() => import('./pages/utilities/MeterForm'))
const MeterDetail = lazy(() => import('./pages/utilities/MeterDetail'))
const Readings = lazy(() => import('./pages/utilities/Readings'))
const Rates = lazy(() => import('./pages/utilities/Rates'))

const Requests = lazy(() => import('./pages/maintenance/Requests'))
const RequestDetail = lazy(() => import('./pages/maintenance/RequestDetail'))
const RequestForm = lazy(() => import('./pages/maintenance/RequestForm'))
const Categories = lazy(() => import('./pages/maintenance/Categories'))

const Expenses = lazy(() => import('./pages/expenses/Expenses'))
const ExpenseCategories = lazy(() => import('./pages/expenses/ExpenseCategories'))

const Users = lazy(() => import('./pages/access/Users'))
const Roles = lazy(() => import('./pages/access/Roles'))
const Permissions = lazy(() => import('./pages/access/Permissions'))

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="reports" element={<Reports />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="settings" element={<Settings />} />
        <Route path="settings/organization" element={<Settings />} />
        <Route path="audit-logs" element={<AuditLogs />} />

        <Route path="properties/houses" element={<Houses />} />
        <Route path="properties/houses/new" element={<HouseForm />} />
        <Route path="properties/houses/:id" element={<HouseDetail />} />
        <Route path="properties/houses/:id/edit" element={<HouseForm />} />
        <Route path="properties/rooms" element={<Rooms />} />
        <Route path="properties/rooms/new" element={<RoomForm />} />
        <Route path="properties/rooms/:id" element={<RoomDetail />} />
        <Route path="properties/rooms/:id/edit" element={<RoomForm />} />
        <Route path="properties/room-types" element={<RoomTypes />} />
        <Route path="properties/amenities" element={<Amenities />} />

        <Route path="tenants" element={<Tenants />} />
        <Route path="tenants/new" element={<TenantForm />} />
        <Route path="tenants/:id" element={<TenantDetail />} />
        <Route path="tenants/:id/edit" element={<TenantForm />} />

        <Route path="rentals/contracts" element={<Contracts />} />
        <Route path="rentals/contracts/new" element={<ContractForm />} />
        <Route path="rentals/contracts/:id" element={<ContractDetail />} />
        <Route path="rentals/contracts/:id/edit" element={<ContractForm />} />
        <Route path="rentals/renewals" element={<Renewals />} />
        <Route path="rentals/deposits" element={<Deposits />} />

        <Route path="billing/invoices" element={<Invoices />} />
        <Route path="billing/invoices/:id" element={<InvoiceDetail />} />
        <Route path="billing/payments" element={<Payments />} />
        <Route path="billing/payments/new" element={<PaymentForm />} />
        <Route path="billing/payments/:id" element={<PaymentDetail />} />
        <Route path="billing/payments/:id/edit" element={<PaymentForm />} />
        <Route path="billing/refunds" element={<Refunds />} />
        <Route path="billing/payment-methods" element={<PaymentMethods />} />

        <Route path="utilities/types" element={<UtilityTypes />} />
        <Route path="utilities/meters" element={<Meters />} />
        <Route path="utilities/meters/new" element={<MeterForm />} />
        <Route path="utilities/meters/:id" element={<MeterDetail />} />
        <Route path="utilities/meters/:id/edit" element={<MeterForm />} />
        <Route path="utilities/readings" element={<Readings />} />
        <Route path="utilities/rates" element={<Rates />} />

        <Route path="maintenance/requests" element={<Requests />} />
        <Route path="maintenance/requests/new" element={<RequestForm />} />
        <Route path="maintenance/requests/:id" element={<RequestDetail />} />
        <Route path="maintenance/requests/:id/edit" element={<RequestForm />} />
        <Route path="maintenance/categories" element={<Categories />} />

        <Route path="expenses" element={<Expenses />} />
        <Route path="expenses/categories" element={<ExpenseCategories />} />

        <Route path="users" element={<Users />} />
        <Route path="roles" element={<Roles />} />
        <Route path="permissions" element={<Permissions />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  )
}