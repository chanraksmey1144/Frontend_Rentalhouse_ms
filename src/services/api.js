import * as seed from '../data/seed'

export const LATENCY = 350

const store = {
  organizations: [...seed.organizations],
  brands: [...seed.brands],
  houses: [...seed.houses],
  roomTypes: [...seed.roomTypes],
  amenities: [...seed.amenities],
  rooms: [...seed.rooms],
  tenants: [...seed.tenants],
  tenantDocuments: [...seed.tenantDocuments],
  emergencyContacts: [...seed.emergencyContacts],
  contracts: [...seed.contracts],
  contractRenewals: [...seed.contractRenewals],
  deposits: [...seed.deposits],
  invoices: [...seed.invoices],
  invoiceItems: seed.invoiceItems.flat(),
  payments: [...seed.payments],
  refunds: [...seed.refunds],
  utilityTypes: [...seed.utilityTypes],
  meters: [...seed.meters],
  readings: [...seed.readings],
  utilityRates: [...seed.utilityRates],
  maintenanceCategories: [...seed.maintenanceCategories],
  maintenanceRequests: [...seed.maintenanceRequests],
  maintenanceComments: [...seed.maintenanceComments],
  maintenanceCosts: [...seed.maintenanceCosts],
  expenseCategories: [...seed.expenseCategories],
  expenses: [...seed.expenses],
  roles: [...seed.roles],
  permissions: [...seed.permissions],
  users: [...seed.users],
  notifications: [...seed.notifications],
  auditLogs: [...seed.auditLogs],
  activity: [...seed.activity],
}

const delay = (ms = LATENCY) => new Promise((resolve) => setTimeout(resolve, ms))

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function nextId(prefix, key) {
  const max = store[key].reduce((acc, item) => {
    const num = Number(item.id.replace(`${prefix}_`, ''))
    return Number.isFinite(num) && num > acc ? num : acc
  }, 0)
  return `${prefix}_${max + 1}`
}

function throwIfDuplicate(collection, field, value, excludeId) {
  const exists = store[collection].some(
    (item) => item[field] === value && item.id !== excludeId,
  )
  if (exists) {
    const error = new Error(`A record with this ${field} already exists (${value}).`)
    error.status = 409
    error.field = field
    throw error
  }
}

function call(fn) {
  return delay().then(() => {
    try {
      return clone(fn())
    } catch (err) {
      return Promise.reject(err)
    }
  })
}

export const api = {
  _store: store,

  async list(key, { query, filters } = {}) {
    return call(() => {
      let rows = store[key]
      if (query) {
        const q = query.toLowerCase()
        rows = rows.filter((row) =>
          Object.values(row).some((value) =>
            value != null && String(value).toLowerCase().includes(q),
          ),
        )
      }
      if (filters) {
        rows = rows.filter((row) =>
          Object.entries(filters).every(([field, value]) => {
            if (value == null || value === '' || value === 'all') return true
            return row[field] === value
          }),
        )
      }
      return rows
    })
  },

  async get(key, id) {
    return call(() => {
      const row = store[key].find((item) => item.id === id)
      if (!row) {
        const error = new Error(`Record not found (${key}:${id}).`)
        error.status = 404
        throw error
      }
      return row
    })
  },

  async create(key, data, { uniqueFields = [] } = {}) {
    return call(() => {
      uniqueFields.forEach((field) => {
        if (data[field]) throwIfDuplicate(key, field, data[field])
      })
      const record = {
        id: nextId(key.split('s').length > 1 ? key.replace(/s$/, '') : key, key),
        ...data,
        createdAt: new Date().toISOString(),
      }
      store[key].unshift(record)
      return record
    })
  },

  async update(key, id, data) {
    return call(() => {
      const index = store[key].findIndex((item) => item.id === id)
      if (index === -1) {
        const error = new Error(`Record not found (${key}:${id}).`)
        error.status = 404
        throw error
      }
      store[key][index] = { ...store[key][index], ...data }
      return store[key][index]
    })
  },

  async remove(key, id) {
    return call(() => {
      const index = store[key].findIndex((item) => item.id === id)
      if (index === -1) {
        const error = new Error(`Record not found (${key}:${id}).`)
        error.status = 404
        throw error
      }
      const [removed] = store[key].splice(index, 1)
      return removed
    })
  },

  async reset() {
    Object.keys(store).forEach((key) => {
      if (seed[key]) store[key] = [...seed[key]]
    })
    return true
  },

  async dashboard() {
    return call(() => {
      const rooms = store.rooms
      const activeContracts = store.contracts.filter((c) => c.status === 'Active')

      const revenueByMonth = (() => {
        const months = []
        const now = new Date()
        for (let i = 5; i >= 0; i -= 1) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
          months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString('en-US', { month: 'short' }), value: 0 })
        }
        store.payments
          .filter((p) => p.status === 'Paid')
          .forEach((p) => {
            const d = new Date(p.paidDate)
            const key = `${d.getFullYear()}-${d.getMonth()}`
            const bucket = months.find((m) => m.key === key)
            if (bucket) bucket.value += p.amount
          })
        return months
      })()

      const invoiceStatus = ['Paid', 'Pending', 'Overdue', 'Partially Paid', 'Cancelled'].map((s) => ({
        status: s,
        count: store.invoices.filter((i) => i.status === s).length,
        value: store.invoices.filter((i) => i.status === s).reduce((sum, i) => sum + i.total, 0),
      }))

      const recentPayments = [...store.payments]
        .sort((a, b) => new Date(b.paidDate) - new Date(a.paidDate))
        .slice(0, 6)
        .map((p) => ({
          ...p,
          tenant: store.tenants.find((t) => t.id === p.tenantId),
          invoice: store.invoices.find((i) => i.id === p.invoiceId),
        }))

      const upcoming = store.invoices
        .filter((i) => i.status === 'Pending' || i.status === 'Overdue')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 6)
        .map((i) => ({ ...i, contract: store.contracts.find((c) => c.id === i.contractId) }))

      const recentMaintenance = [...store.maintenanceRequests]
        .sort((a, b) => new Date(b.reportedDate) - new Date(a.reportedDate))
        .slice(0, 5)
        .map((m) => ({
          ...m,
          category: store.maintenanceCategories.find((c) => c.id === m.categoryId),
          house: store.houses.find((h) => h.id === m.houseId),
        }))

      return {
        kpis: {
          houses: store.houses.filter((h) => h.status === 'Active').length,
          totalRooms: rooms.length,
          availableRooms: rooms.filter((r) => r.status === 'Available').length,
          occupiedRooms: rooms.filter((r) => r.status === 'Occupied').length,
          occupancyRate: rooms.length ? Math.round((rooms.filter((r) => r.status === 'Occupied').length / rooms.length) * 100) : 0,
          activeTenants: store.tenants.filter((t) => t.status === 'Active').length,
          activeContracts: activeContracts.length,
          monthlyRent: activeContracts.reduce((sum, c) => sum + c.monthlyRent, 0),
          collected: store.payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0),
          outstanding: store.invoices
            .filter((i) => i.status === 'Pending' || i.status === 'Overdue' || i.status === 'Partially Paid')
            .reduce((sum, i) => sum + i.total, 0),
          overdue: store.invoices.filter((i) => i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0),
          pendingMaintenance: store.maintenanceRequests.filter((m) => m.status !== 'Completed').length,
          monthlyExpenses: (() => {
            const now = new Date()
            return store.expenses
              .filter((e) => {
                const d = new Date(e.expenseDate)
                return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
              })
              .reduce((sum, e) => sum + e.amount, 0)
          })(),
        },
        occupancy: {
          occupied: rooms.filter((r) => r.status === 'Occupied').length,
          available: rooms.filter((r) => r.status === 'Available').length,
          maintenance: rooms.filter((r) => r.status === 'Maintenance').length,
          vacant: rooms.filter((r) => r.status === 'Vacant').length,
        },
        revenueByMonth,
        invoiceStatus,
        recentPayments,
        upcoming,
        recentMaintenance,
        activity: [...store.activity].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8),
      }
    })
  },
}

export const selectors = {
  getHouse(id) {
    return store.houses.find((h) => h.id === id)
  },
  getBrand(id) {
    return store.brands.find((b) => b.id === id)
  },
  getRoom(id) {
    return store.rooms.find((r) => r.id === id)
  },
  getRoomType(id) {
    return store.roomTypes.find((r) => r.id === id)
  },
  getAmenity(id) {
    return store.amenities.find((a) => a.id === id)
  },
  getTenant(id) {
    return store.tenants.find((t) => t.id === id)
  },
  getContract(id) {
    return store.contracts.find((c) => c.id === id)
  },
  getInvoice(id) {
    return store.invoices.find((i) => i.id === id)
  },
  getPayment(id) {
    return store.payments.find((p) => p.id === id)
  },
  getMeter(id) {
    return store.meters.find((m) => m.id === id)
  },
  getUtilityType(id) {
    return store.utilityTypes.find((u) => u.id === id)
  },
  getMaintenanceRequest(id) {
    return store.maintenanceRequests.find((m) => m.id === id)
  },
  getCategory(id) {
    return store.maintenanceCategories.find((c) => c.id === id)
  },
  getExpenseCategory(id) {
    return store.expenseCategories.find((c) => c.id === id)
  },
  getExpense(id) {
    return store.expenses.find((e) => e.id === id)
  },
  getUser(id) {
    return store.users.find((u) => u.id === id)
  },
  getRole(id) {
    return store.roles.find((r) => r.id === id)
  },

  roomsByHouse(houseId) {
    return store.rooms.filter((r) => r.houseId === houseId)
  },
  tenantsByContract(contractId) {
    const contract = store.contracts.find((c) => c.id === contractId)
    if (!contract) return []
    return contract.tenantIds.map((id) => store.tenants.find((t) => t.id === id)).filter(Boolean)
  },
  invoicesByContract(contractId) {
    return store.invoices
      .filter((i) => i.contractId === contractId)
      .sort((a, b) => new Date(b.billingPeriodEnd) - new Date(a.billingPeriodEnd))
  },
  paymentsByInvoice(invoiceId) {
    return store.payments.filter((p) => p.invoiceId === invoiceId)
  },
  documentsByTenant(tenantId) {
    return store.tenantDocuments.filter((d) => d.tenantId === tenantId)
  },
  contactsByTenant(tenantId) {
    return store.emergencyContacts.filter((c) => c.tenantId === tenantId)
  },
  contractsByTenant(tenantId) {
    return store.contracts.filter((c) => c.tenantIds.includes(tenantId))
  },
  paymentsByTenant(tenantId) {
    return store.payments.filter((p) => p.tenantId === tenantId)
  },
  maintenanceByTenant(tenantId) {
    return store.maintenanceRequests.filter((m) => m.tenantId === tenantId)
  },
  readingsByMeter(meterId) {
    return store.readings
      .filter((r) => r.meterId === meterId)
      .sort((a, b) => new Date(b.readingDate) - new Date(a.readingDate))
  },
  metersByHouse(houseId) {
    return store.meters.filter((m) => m.houseId === houseId)
  },
  invoicesByHouse(houseId) {
    return store.invoices.filter((i) => i.houseId === houseId)
  },
  expensesByHouse(houseId) {
    return store.expenses.filter((e) => e.houseId === houseId)
  },
  maintenanceByHouse(houseId) {
    return store.maintenanceRequests.filter((m) => m.houseId === houseId)
  },
  commentsByRequest(requestId) {
    return store.maintenanceComments
      .filter((c) => c.requestId === requestId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  },
  costsByRequest(requestId) {
    return store.maintenanceCosts.filter((c) => c.requestId === requestId)
  },
  renewalsByContract(contractId) {
    return store.contractRenewals.filter((r) => r.contractId === contractId)
  },
  depositsByContract(contractId) {
    return store.deposits.filter((d) => d.contractId === contractId)
  },
  expensesByCategory(categoryId) {
    return store.expenses.filter((e) => e.categoryId === categoryId)
  },
  readingsForHouse(houseId) {
    const meterIds = store.meters.filter((m) => m.houseId === houseId).map((m) => m.id)
    return store.readings.filter((r) => meterIds.includes(r.meterId))
  },
  metersByRoom(roomId) {
    return store.meters.filter((m) => m.roomId === roomId)
  },
  amenitiesForRoom(roomId) {
    const room = store.rooms.find((r) => r.id === roomId)
    if (!room) return []
    return room.amenityIds.map((id) => store.amenities.find((a) => a.id === id)).filter(Boolean)
  },
  permissionsForRole(roleId) {
    return store.permissions.filter((p) => p.roleId === roleId)
  },
  usersForRole(roleId) {
    return store.users.filter((u) => u.roleId === roleId)
  },

  occupancy() {
    const rooms = store.rooms
    const total = rooms.length
    const occupied = rooms.filter((r) => r.status === 'Occupied').length
    const available = rooms.filter((r) => r.status === 'Available').length
    const maintenance = rooms.filter((r) => r.status === 'Maintenance').length
    const vacant = rooms.filter((r) => r.status === 'Vacant').length
    return { total, occupied, available, maintenance, vacant, rate: total ? Math.round((occupied / total) * 100) : 0 }
  },

  revenue() {
    const paid = store.payments
      .filter((p) => p.status === 'Paid' && !p.paymentNumber.includes('REF'))
      .reduce((sum, p) => sum + p.amount, 0)
    return paid
  },

  monthlyRent() {
    return store.contracts
      .filter((c) => c.status === 'Active')
      .reduce((sum, c) => sum + c.monthlyRent, 0)
  },

  monthlyExpenses() {
    const now = new Date()
    return store.expenses
      .filter((e) => {
        const d = new Date(e.expenseDate)
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      })
      .reduce((sum, e) => sum + e.amount, 0)
  },

  outstandingInvoices() {
    return store.invoices.filter((i) => i.status === 'Pending' || i.status === 'Overdue' || i.status === 'Partially Paid')
  },

  overdueAmount() {
    return store.invoices
      .filter((i) => i.status === 'Overdue')
      .reduce((sum, i) => sum + i.total, 0)
  },

  pendingMaintenance() {
    return store.maintenanceRequests.filter((m) => m.status !== 'Completed')
  },
}

export const searchIndex = {
  async global(query) {
    return call(() => {
      if (!query) return []
      const q = query.toLowerCase()
      const results = []
      const push = (rows, type, label, to, sub) => {
        rows.forEach((row) => {
          const haystack = Object.values(row).filter((v) => v != null).join(' ').toLowerCase()
          if (haystack.includes(q)) {
            results.push({ id: row.id, type, label, to: to(row), sub: sub ? sub(row) : '' })
          }
        })
      }
      push(store.houses, 'House', (h) => h.name, (h) => `/properties/houses/${h.id}`, (h) => h.code)
      push(store.rooms, 'Room', (r) => r.name, (r) => `/properties/rooms/${r.id}`, (r) => r.roomNumber)
      push(store.tenants, 'Tenant', (t) => `${t.firstName} ${t.lastName}`, (t) => `/tenants/${t.id}`, (t) => t.tenantCode)
      push(store.contracts, 'Contract', (c) => c.contractNumber, (c) => `/rentals/contracts/${c.id}`)
      push(store.invoices, 'Invoice', (i) => i.invoiceNumber, (i) => `/billing/invoices/${i.id}`)
      push(store.payments, 'Payment', (p) => p.paymentNumber, (p) => `/billing/payments/${p.id}`)
      push(store.expenses, 'Expense', (e) => e.expenseNumber, () => '/expenses', (e) => e.description)
      push(store.maintenanceRequests, 'Maintenance', (m) => m.requestNumber, (m) => `/maintenance/requests/${m.id}`, (m) => m.title)
      return results.slice(0, 8)
    })
  },
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  if (error.message) {
    if (error.status === 404) return 'The requested record could not be found.'
    if (error.status === 409) return error.message
    return error.message
  }
  if (typeof error === 'string') return error
  return fallback
}