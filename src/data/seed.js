const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10)
const daysFromNow = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)
const daysAgoAt = (n, h) => {
  const d = new Date(Date.now() - n * 86400000)
  d.setHours(h || 9, Math.floor(Math.random() * 60), 0, 0)
  return d.toISOString()
}

export const organizations = [
  {
    id: 'org_1',
    name: 'Skyline Property Management',
    code: 'SKY',
    email: 'hello@skylinepm.com',
    phone: '+1 (555) 010-2233',
    address: '1250 Harbor Boulevard, Suite 300',
    city: 'San Diego',
    state: 'CA',
    country: 'USA',
    postalCode: '92101',
    website: 'https://skylinepm.example.com',
    status: 'Active',
    createdAt: daysAgo(420),
  },
]

export const brands = [
  { id: 'brand_1', organizationId: 'org_1', name: 'Skyline', code: 'SKY', status: 'Active' },
  { id: 'brand_2', organizationId: 'org_1', name: 'Oakwood', code: 'OAK', status: 'Active' },
]

export const houses = [
  {
    id: 'house_1',
    name: 'Sunrise Residence',
    code: 'H-1001',
    brandId: 'brand_1',
    address: '210 Sunrise Avenue',
    city: 'San Diego',
    state: 'CA',
    country: 'USA',
    postalCode: '92103',
    latitude: 32.7457,
    longitude: -117.1633,
    totalRooms: 6,
    availableRooms: 2,
    description: 'Family-friendly residence two blocks from the coast with shared courtyard.',
    status: 'Active',
    createdAt: daysAgo(380),
  },
  {
    id: 'house_2',
    name: 'Oakwood Apartments',
    code: 'H-1002',
    brandId: 'brand_2',
    address: '88 Oakwood Lane',
    city: 'La Jolla',
    state: 'CA',
    country: 'USA',
    postalCode: '92037',
    latitude: 32.8328,
    longitude: -117.2713,
    totalRooms: 8,
    availableRooms: 3,
    description: 'Modern apartment building near UCSD with on-site laundry and parking.',
    status: 'Active',
    createdAt: daysAgo(350),
  },
  {
    id: 'house_3',
    name: 'Maple Court',
    code: 'H-1003',
    brandId: 'brand_1',
    address: '42 Maple Court',
    city: 'San Diego',
    state: 'CA',
    country: 'USA',
    postalCode: '92108',
    latitude: 32.7732,
    longitude: -117.1466,
    totalRooms: 5,
    availableRooms: 1,
    description: 'Quiet residential court with private garden and covered parking.',
    status: 'Active',
    createdAt: daysAgo(300),
  },
  {
    id: 'house_4',
    name: 'Riverside Villas',
    code: 'H-1004',
    brandId: 'brand_2',
    address: '1 Riverside Drive',
    city: 'Chula Vista',
    state: 'CA',
    country: 'USA',
    postalCode: '91910',
    latitude: 32.6401,
    longitude: -117.0842,
    totalRooms: 7,
    availableRooms: 4,
    description: 'Gated villa complex along the river with pool and gym facilities.',
    status: 'Active',
    createdAt: daysAgo(240),
  },
  {
    id: 'house_5',
    name: 'Harbor View Suites',
    code: 'H-1005',
    brandId: 'brand_1',
    address: '77 Harbor View Rd',
    city: 'San Diego',
    state: 'CA',
    country: 'USA',
    postalCode: '92101',
    latitude: 32.7114,
    longitude: -117.1698,
    totalRooms: 4,
    availableRooms: 4,
    description: 'Short-term furnished suites with harbor views.',
    status: 'Inactive',
    createdAt: daysAgo(120),
  },
]

export const roomTypes = [
  { id: 'rt_1', name: 'Studio', code: 'STD', description: 'Single open-plan living space', status: 'Active' },
  { id: 'rt_2', name: '1 Bedroom', code: '1BR', description: 'One bedroom with private bath', status: 'Active' },
  { id: 'rt_3', name: '2 Bedroom', code: '2BR', description: 'Two bedrooms with shared living area', status: 'Active' },
  { id: 'rt_4', name: 'Shared Room', code: 'SHR', description: 'Room shared by multiple tenants', status: 'Active' },
  { id: 'rt_5', name: 'Executive Suite', code: 'EXE', description: 'Premium suite with workspace', status: 'Active' },
  { id: 'rt_6', name: 'Penthouse', code: 'PEN', description: 'Top floor unit with terrace', status: 'Active' },
]

export const amenities = [
  { id: 'am_1', name: 'Air Conditioning', code: 'AC', status: 'Active' },
  { id: 'am_2', name: 'Wi-Fi Included', code: 'WIFI', status: 'Active' },
  { id: 'am_3', name: 'Furnished', code: 'FURN', status: 'Active' },
  { id: 'am_4', name: 'Private Bathroom', code: 'PBATH', status: 'Active' },
  { id: 'am_5', name: 'Parking Space', code: 'PARK', status: 'Active' },
  { id: 'am_6', name: 'Balcony', code: 'BALC', status: 'Active' },
  { id: 'am_7', name: 'Washer / Dryer', code: 'LAUN', status: 'Active' },
  { id: 'am_8', name: 'Utilities Included', code: 'UTIL', status: 'Active' },
]

const room = (id, houseId, roomTypeId, roomNumber, name, floor, monthlyRent, securityDeposit, capacity, status, amenityIds, description) => ({
  id,
  houseId,
  roomTypeId,
  roomNumber,
  name,
  floor,
  monthlyRent,
  securityDeposit,
  capacity,
  status,
  amenityIds,
  description,
})

export const rooms = [
  room('room_1', 'house_1', 'rt_1', '101', 'Studio 101', 1, 950, 950, 1, 'Occupied', ['am_1', 'am_2', 'am_6'], 'Ground floor studio with garden access'),
  room('room_2', 'house_1', 'rt_2', '102', 'One Bedroom 102', 1, 1250, 1250, 2, 'Occupied', ['am_1', 'am_2', 'am_4', 'am_6'], 'Corner unit with east-facing windows'),
  room('room_3', 'house_1', 'rt_3', '201', 'Two Bedroom 201', 2, 1650, 1650, 3, 'Available', ['am_1', 'am_2', 'am_3', 'am_5'], 'Two bedrooms with parking'),
  room('room_4', 'house_1', 'rt_2', '202', 'One Bedroom 202', 2, 1280, 1280, 2, 'Occupied', ['am_1', 'am_2', 'am_4'], 'Recently renovated kitchen'),
  room('room_5', 'house_1', 'rt_4', '301', 'Shared Room 301', 3, 640, 640, 2, 'Available', ['am_2', 'am_6'], 'Shared room for two'),
  room('room_6', 'house_1', 'rt_5', '302', 'Executive 302', 3, 1850, 1850, 1, 'Maintenance', ['am_1', 'am_2', 'am_3', 'am_5', 'am_6'], 'Executive suite, HVAC servicing'),
  room('room_7', 'house_2', 'rt_2', 'A-101', 'Studio A-101', 1, 1100, 1100, 2, 'Occupied', ['am_1', 'am_2', 'am_3', 'am_7'], 'Furnished studio near campus'),
  room('room_8', 'house_2', 'rt_2', 'A-102', 'One Bedroom A-102', 1, 1400, 1400, 2, 'Occupied', ['am_1', 'am_2', 'am_4', 'am_7'], 'With in-unit laundry'),
  room('room_9', 'house_2', 'rt_3', 'A-201', 'Two Bedroom A-201', 2, 1850, 1850, 4, 'Available', ['am_1', 'am_2', 'am_3', 'am_5', 'am_7'], 'Largest unit in the building'),
  room('room_10', 'house_2', 'rt_1', 'A-202', 'Studio A-202', 2, 1150, 1150, 1, 'Occupied', ['am_1', 'am_2'], 'Fifth-floor studio with skyline view'),
  room('room_11', 'house_2', 'rt_5', 'A-301', 'Executive A-301', 3, 2200, 2200, 2, 'Available', ['am_1', 'am_2', 'am_3', 'am_5', 'am_6', 'am_7'], 'Corner executive with balcony'),
  room('room_12', 'house_3', 'rt_2', 'M-1', 'One Bedroom M-1', 1, 1200, 1200, 2, 'Occupied', ['am_1', 'am_2', 'am_4', 'am_6'], 'Garden-level unit'),
  room('room_13', 'house_3', 'rt_2', 'M-2', 'One Bedroom M-2', 1, 1200, 1200, 2, 'Occupied', ['am_1', 'am_2', 'am_4'], 'Matching unit to M-1'),
  room('room_14', 'house_3', 'rt_3', 'M-3', 'Two Bedroom M-3', 2, 1600, 1600, 3, 'Occupied', ['am_1', 'am_2', 'am_3', 'am_5'], 'Family unit with parking'),
  room('room_15', 'house_3', 'rt_1', 'M-4', 'Studio M-4', 2, 980, 980, 1, 'Available', ['am_1', 'am_2', 'am_6'], 'Cozy studio overlooking garden'),
  room('room_16', 'house_4', 'rt_2', 'RV-101', 'One Bedroom RV-101', 1, 1350, 1350, 2, 'Occupied', ['am_1', 'am_2', 'am_3', 'am_5', 'am_6'], 'Villa unit with pool access'),
  room('room_17', 'house_4', 'rt_3', 'RV-102', 'Two Bedroom RV-102', 1, 1700, 1700, 3, 'Available', ['am_1', 'am_2', 'am_3', 'am_5', 'am_6', 'am_7'], 'Ground floor with patio'),
  room('room_18', 'house_4', 'rt_5', 'RV-201', 'Executive RV-201', 2, 2100, 2100, 2, 'Available', ['am_1', 'am_2', 'am_3', 'am_5', 'am_6', 'am_7'], 'Executive with river view'),
  room('room_19', 'house_4', 'rt_6', 'RV-301', 'Penthouse RV-301', 3, 2600, 2600, 4, 'Available', ['am_1', 'am_2', 'am_3', 'am_5', 'am_6', 'am_7', 'am_8'], 'Penthouse with private terrace'),
  room('room_20', 'house_5', 'rt_2', 'HV-1', 'Suite HV-1', 1, 1800, 1800, 2, 'Available', ['am_1', 'am_2', 'am_3', 'am_5'], 'Harbor view suite'),
]

const tenant = (id, firstName, lastName, gender, dob, phone, email, occupationType, occupation, schoolCompany, idType, idNumber, address, status) => ({
  id,
  tenantCode: `T-${1000 + Number(id.replace('tenant_', ''))}`,
  firstName,
  lastName,
  gender,
  dateOfBirth: dob,
  phone,
  email,
  occupationType,
  occupation,
  schoolCompany,
  idType,
  idNumber,
  address,
  status,
  createdAt: daysAgo(200),
})

export const tenants = [
  tenant('tenant_1', 'Alicia', 'Torres', 'Female', '1991-04-12', '+1 555 014 2201', 'alicia.torres@example.com', 'Employed', 'Registered Nurse', 'Mercy General Hospital', 'National ID', 'NID-4401-99124', '1801 Balboa Ave, San Diego', 'Active'),
  tenant('tenant_2', 'Marcus', 'Bennett', 'Male', '1988-09-30', '+1 555 014 2202', 'marcus.bennett@example.com', 'Employed', 'Software Engineer', 'Northwind Labs', "Driver's License", 'DL-B882104', '77 Harbor View Rd, San Diego', 'Active'),
  tenant('tenant_3', 'Priya', 'Sharma', 'Female', '1995-01-25', '+1 555 014 2203', 'priya.sharma@example.com', 'Student', 'Graduate Student', 'UCSD', 'Passport', 'PP-55B44718', '8811 Villa La Jolla Dr, La Jolla', 'Active'),
  tenant('tenant_4', 'Daniel', 'Okafor', 'Male', '1984-12-02', '+1 555 014 2204', 'daniel.okafor@example.com', 'Self-Employed', 'Contractor', 'Okafor Builds LLC', 'National ID', 'NID-7730-88114', '19 Sunset Blvd, San Diego', 'Active'),
  tenant('tenant_5', 'Sofia', 'Martinez', 'Female', '1998-07-17', '+1 555 014 2205', 'sofia.martinez@example.com', 'Employed', 'Marketing Analyst', 'Brightline Media', "Driver's License", 'DL-M221009', '301 College Ave, San Diego', 'Active'),
  tenant('tenant_6', 'Ethan', 'Nguyen', 'Male', '1992-03-08', '+1 555 014 2206', 'ethan.nguyen@example.com', 'Employed', 'Data Scientist', 'Pacific Analytics', 'National ID', 'NID-2201-55430', '5015 Hockaday Dr, La Jolla', 'Active'),
  tenant('tenant_7', 'Fatima', 'Al-Sayed', 'Female', '1987-10-21', '+1 555 014 2207', 'fatima.alsayed@example.com', 'Employed', 'Pharmacist', 'CVS Pharmacy #4102', 'Passport', 'PP-88C12093', '90 Maple Court, San Diego', 'Active'),
  tenant('tenant_8', 'James', 'Carter', 'Male', '1990-06-14', '+1 555 014 2208', 'james.carter@example.com', 'Employed', 'Financial Analyst', 'Coastal Investments', "Driver's License", 'DL-C332118', '210 Sunrise Ave, San Diego', 'Active'),
  tenant('tenant_9', 'Maria', 'Gonzalez', 'Female', '1983-02-28', '+1 555 014 2209', 'maria.gonzalez@example.com', 'Employed', 'Teacher', 'San Diego Unified SD', 'National ID', 'NID-1190-22304', '42 Maple Court, San Diego', 'Active'),
  tenant('tenant_10', 'Robert', 'Kim', 'Male', '1979-11-05', '+1 555 014 2210', 'robert.kim@example.com', 'Self-Employed', 'Restaurateur', 'Kim\'s Kitchen', 'Passport', 'PP-12D90877', '1 Riverside Drive, Chula Vista', 'Active'),
  tenant('tenant_11', 'Amara', 'Diallo', 'Female', '1996-05-09', '+1 555 014 2211', 'amara.diallo@example.com', 'Student', 'Medical Student', 'SDSU', 'National ID', 'NID-6602-11873', '8811 Villa La Jolla Dr, La Jolla', 'Active'),
  tenant('tenant_12', 'Luis', 'Ramirez', 'Male', '1989-08-19', '+1 555 014 2212', 'luis.ramirez@example.com', 'Employed', 'Electrician', 'TruVolt Electric', "Driver's License", 'DL-R220831', '210 Sunrise Ave, San Diego', 'Active'),
]

export const tenantDocuments = [
  { id: 'doc_1', tenantId: 'tenant_1', documentType: 'ID Card', documentNumber: 'NID-4401-99124', fileName: 'alicia_torres_id.pdf', issuedDate: daysAgo(700), expiryDate: daysFromNow(180), status: 'Valid', size: '1.2 MB' },
  { id: 'doc_2', tenantId: 'tenant_1', documentType: 'Rental Agreement', documentNumber: 'CON-2026-0012', fileName: 'alicia_contract_signed.pdf', issuedDate: daysAgo(210), expiryDate: daysFromNow(150), status: 'Valid', size: '840 KB' },
  { id: 'doc_3', tenantId: 'tenant_2', documentType: "Driver's License", documentNumber: 'DL-B882104', fileName: 'marcus_license.png', issuedDate: daysAgo(500), expiryDate: daysFromNow(15), status: 'Expiring Soon', size: '2.1 MB' },
  { id: 'doc_4', tenantId: 'tenant_3', documentType: 'Passport', documentNumber: 'PP-55B44718', fileName: 'priya_passport.pdf', issuedDate: daysAgo(800), expiryDate: daysFromNow(400), status: 'Valid', size: '1.8 MB' },
  { id: 'doc_5', tenantId: 'tenant_4', documentType: 'Business License', documentNumber: 'BL-88-2213', fileName: 'okafor_license.pdf', issuedDate: daysAgo(300), expiryDate: daysFromNow(60), status: 'Valid', size: '610 KB' },
  { id: 'doc_6', tenantId: 'tenant_7', documentType: 'ID Card', documentNumber: 'NID-1190-22304', fileName: 'fatima_id.jpg', issuedDate: daysAgo(1200), expiryDate: daysAgo(5), status: 'Expired', size: '900 KB' },
  { id: 'doc_7', tenantId: 'tenant_10', documentType: 'Passport', documentNumber: 'PP-12D90877', fileName: 'robert_passport.pdf', issuedDate: daysAgo(900), expiryDate: daysFromNow(90), status: 'Valid', size: '1.4 MB' },
]

export const emergencyContacts = [
  { id: 'ec_1', tenantId: 'tenant_1', name: 'Rosa Torres', relationship: 'Mother', phone: '+1 555 014 3301', address: 'San Diego, CA', isPrimary: true },
  { id: 'ec_2', tenantId: 'tenant_2', name: 'Sarah Bennett', relationship: 'Spouse', phone: '+1 555 014 3302', address: 'San Diego, CA', isPrimary: true },
  { id: 'ec_3', tenantId: 'tenant_3', name: 'Vikram Sharma', relationship: 'Father', phone: '+1 555 014 3303', address: 'Sunnyvale, CA', isPrimary: true },
  { id: 'ec_4', tenantId: 'tenant_4', name: 'Chinedu Okafor', relationship: 'Brother', phone: '+1 555 014 3304', address: 'Los Angeles, CA', isPrimary: true },
  { id: 'ec_5', tenantId: 'tenant_5', name: 'Elena Martinez', relationship: 'Sister', phone: '+1 555 014 3305', address: 'Phoenix, AZ', isPrimary: true },
  { id: 'ec_6', tenantId: 'tenant_8', name: 'Linda Carter', relationship: 'Mother', phone: '+1 555 014 3306', address: 'San Diego, CA', isPrimary: true },
  { id: 'ec_7', tenantId: 'tenant_10', name: 'Grace Kim', relationship: 'Spouse', phone: '+1 555 014 3307', address: 'Chula Vista, CA', isPrimary: true },
]

const contract = (id, contractNumber, houseId, roomId, tenantIds, startDate, endDate, monthlyRent, securityDeposit, dueDay, status, notes) => ({
  id,
  contractNumber,
  houseId,
  roomId,
  tenantIds,
  primaryTenantId: tenantIds[0],
  startDate,
  endDate,
  monthlyRent,
  securityDeposit,
  dueDay,
  status,
  notes,
  createdAt: daysAgo(120),
})

export const contracts = [
  contract('con_1', 'CON-2025-0001', 'house_1', 'room_1', ['tenant_1'], daysAgo(210), daysFromNow(150), 950, 950, 1, 'Active', 'Includes shared garden access and one parking permit.'),
  contract('con_2', 'CON-2025-0002', 'house_1', 'room_2', ['tenant_2', 'tenant_12'], daysAgo(190), daysFromNow(170), 1250, 1250, 5, 'Active', 'Joint lease. Both tenants equally responsible.'),
  contract('con_3', 'CON-2025-0003', 'house_1', 'room_4', ['tenant_8'], daysAgo(160), daysFromNow(200), 1280, 1280, 10, 'Active', 'Renovated kitchen noted in inspection.'),
  contract('con_4', 'CON-2025-0004', 'house_2', 'room_7', ['tenant_3', 'tenant_11'], daysAgo(150), daysFromNow(210), 1100, 1100, 2, 'Active', 'Students — first month co-signed by guarantor.'),
  contract('con_5', 'CON-2025-0005', 'house_2', 'room_8', ['tenant_6'], daysAgo(140), daysFromNow(220), 1400, 1400, 15, 'Active', 'Includes in-unit laundry.'),
  contract('con_6', 'CON-2025-0006', 'house_2', 'room_10', ['tenant_5'], daysAgo(130), daysFromNow(230), 1150, 1150, 20, 'Active', 'Short-term clause: 60-day notice.'),
  contract('con_7', 'CON-2025-0007', 'house_3', 'room_12', ['tenant_7'], daysAgo(120), daysFromNow(240), 1200, 1200, 25, 'Active', 'Garden-level, pets allowed.'),
  contract('con_8', 'CON-2025-0008', 'house_3', 'room_13', ['tenant_9'], daysAgo(110), daysFromNow(250), 1200, 1200, 3, 'Active', 'Tenant renewing for second term.'),
  contract('con_9', 'CON-2025-0009', 'house_4', 'room_16', ['tenant_10'], daysAgo(100), daysFromNow(260), 1350, 1350, 8, 'Active', 'Villa unit, pool access included.'),
  contract('con_10', 'CON-2024-0010', 'house_3', 'room_14', ['tenant_4'], daysAgo(430), daysAgo(5), 1600, 1600, 12, 'Expired', 'Ended pending renewal discussion.'),
]

export const contractRenewals = [
  { id: 'cr_1', contractId: 'con_8', renewalNumber: 'REN-2025-0001', startDate: daysAgo(365), endDate: daysAgo(0), monthlyRent: 1150, renewedAt: daysAgo(370), status: 'Completed', reason: 'Standard annual renewal' },
  { id: 'cr_2', contractId: 'con_8', renewalNumber: 'REN-2025-0002', startDate: daysAgo(110), endDate: daysFromNow(250), monthlyRent: 1200, renewedAt: daysAgo(105), status: 'Active', reason: 'Rent adjusted +4.3%' },
  { id: 'cr_3', contractId: 'con_10', renewalNumber: 'REN-2024-0001', startDate: daysAgo(730), endDate: daysAgo(430), monthlyRent: 1500, renewedAt: daysAgo(735), status: 'Completed', reason: 'Initial term' },
]

export const deposits = [
  { id: 'dep_1', contractId: 'con_1', amount: 950, depositType: 'Security Deposit', status: 'Paid', paidDate: daysAgo(210), refundedDate: null, notes: 'Held per lease terms' },
  { id: 'dep_2', contractId: 'con_2', amount: 1250, depositType: 'Security Deposit', status: 'Paid', paidDate: daysAgo(190), refundedDate: null, notes: 'Held per lease terms' },
  { id: 'dep_3', contractId: 'con_4', amount: 1100, depositType: 'Security Deposit', status: 'Paid', paidDate: daysAgo(150), refundedDate: null, notes: 'Co-signed by guarantor' },
  { id: 'dep_4', contractId: 'con_8', amount: 1200, depositType: 'Security Deposit', status: 'Paid', paidDate: daysAgo(110), refundedDate: null, notes: 'Renewal deposit transferred from prior term' },
  { id: 'dep_5', contractId: 'con_10', amount: 1600, depositType: 'Security Deposit', status: 'Refunded', paidDate: daysAgo(430), refundedDate: daysAgo(3), notes: 'Refunded after inspection, $150 deduction for wall repair' },
]

const invoice = (id, contractId, houseId, roomId, periodStart, periodEnd, dueDate, subtotal, discount, lateFee, status) => ({
  id,
  invoiceNumber: `INV-${2025}-${String(Number(id.split('_')[1])).padStart(4, '0')}`,
  contractId,
  houseId,
  roomId,
  billingPeriodStart: periodStart,
  billingPeriodEnd: periodEnd,
  issuedDate: daysAgo(32),
  dueDate,
  subtotal,
  discount,
  lateFee,
  total: subtotal - discount + lateFee,
  status,
})

let invoiceSeq = 1
const mkInvoice = (contractId, houseId, roomId, monthlyRent, monthsAgo, status) => {
  const start = daysAgo(monthsAgo * 30 + 0)
  const end = daysAgo(monthsAgo * 30 - 29)
  const due = daysAgo(monthsAgo * 30 - 3)
  const inv = invoice(
    `invoice_${invoiceSeq}`,
    contractId,
    houseId,
    roomId,
    start,
    end,
    due,
    monthlyRent,
    0,
    status === 'Overdue' ? 25 : 0,
    status,
  )
  invoiceSeq += 1
  return inv
}

export const invoices = [
  ...Array.from({ length: 5 }, (_, i) => mkInvoice('con_1', 'house_1', 'room_1', 950, i + 2, i === 0 ? 'Paid' : i === 1 ? 'Partially Paid' : 'Paid')),
  ...Array.from({ length: 4 }, (_, i) => mkInvoice('con_2', 'house_1', 'room_2', 1250, i + 2, 'Paid')),
  mkInvoice('con_3', 'house_1', 'room_4', 1280, 1, 'Overdue'),
  ...Array.from({ length: 3 }, (_, i) => mkInvoice('con_3', 'house_1', 'room_4', 1280, i + 2, 'Paid')),
  mkInvoice('con_4', 'house_2', 'room_7', 1100, 1, 'Overdue'),
  ...Array.from({ length: 3 }, (_, i) => mkInvoice('con_4', 'house_2', 'room_7', 1100, i + 2, 'Paid')),
  mkInvoice('con_5', 'house_2', 'room_8', 1400, 1, 'Pending'),
  ...Array.from({ length: 3 }, (_, i) => mkInvoice('con_5', 'house_2', 'room_8', 1400, i + 2, 'Paid')),
  mkInvoice('con_6', 'house_2', 'room_10', 1150, 1, 'Overdue'),
  mkInvoice('con_7', 'house_3', 'room_12', 1200, 1, 'Pending'),
  ...Array.from({ length: 3 }, (_, i) => mkInvoice('con_7', 'house_3', 'room_12', 1200, i + 2, 'Paid')),
  ...Array.from({ length: 3 }, (_, i) => mkInvoice('con_8', 'house_3', 'room_13', 1200, i + 2, 'Paid')),
  mkInvoice('con_9', 'house_4', 'room_16', 1350, 1, 'Paid'),
  ...Array.from({ length: 2 }, (_, i) => mkInvoice('con_9', 'house_4', 'room_16', 1350, i + 2, 'Paid')),
]

export const invoiceItems = invoices.map((inv) => [
  {
    id: `item_${inv.id}`,
    invoiceId: inv.id,
    description: `Monthly rent — ${inv.billingPeriodStart} to ${inv.billingPeriodEnd}`,
    quantity: 1,
    unitPrice: inv.subtotal,
    amount: inv.subtotal,
  },
])

const payment = (id, invoiceId, contractId, tenantId, amount, paidDate, paymentMethod, status, referenceNumber, notes) => ({
  id,
  paymentNumber: `PAY-${2025}-${String(Number(id.split('_')[1])).padStart(4, '0')}`,
  invoiceId,
  contractId,
  tenantId,
  amount,
  paidDate,
  paymentMethod,
  status,
  referenceNumber,
  notes,
})

export const payments = [
  payment('pay_1', 'invoice_1', 'con_1', 'tenant_1', 950, daysAgo(68), 'bank_transfer', 'Paid', 'TRX-882113', 'Rent for April'),
  payment('pay_2', 'invoice_2', 'con_1', 'tenant_1', 950, daysAgo(38), 'bank_transfer', 'Paid', 'TRX-883210', 'Rent for May'),
  payment('pay_3', 'invoice_3', 'con_1', 'tenant_1', 500, daysAgo(6), 'cash', 'Paid', 'CSH-0048', 'Partial payment June'),
  payment('pay_4', 'invoice_4', 'con_2', 'tenant_2', 625, daysAgo(40), 'bank_transfer', 'Paid', 'TRX-884021', 'Half share June'),
  payment('pay_5', 'invoice_4', 'con_2', 'tenant_12', 625, daysAgo(40), 'bank_transfer', 'Paid', 'TRX-884022', 'Half share June'),
  payment('pay_6', 'invoice_6', 'con_3', 'tenant_8', 1280, daysAgo(9), 'card', 'Paid', 'CRD-5011', 'Rent June'),
  payment('pay_7', 'invoice_8', 'con_4', 'tenant_3', 1100, daysAgo(10), 'mobile_money', 'Paid', 'MM-77102', 'Rent June'),
  payment('pay_8', 'invoice_12', 'con_5', 'tenant_6', 700, daysAgo(3), 'bank_transfer', 'Partial', 'TRX-885901', 'Partial payment'),
  payment('pay_9', 'invoice_15', 'con_7', 'tenant_7', 1200, daysAgo(12), 'cheque', 'Paid', 'CHQ-3309', 'Rent June'),
  payment('pay_10', 'invoice_20', 'con_9', 'tenant_10', 1350, daysAgo(8), 'bank_transfer', 'Paid', 'TRX-886204', 'Rent June'),
  payment('pay_11', 'invoice_5', 'con_1', 'tenant_1', 200, daysAgo(2), 'card', 'Refunded', 'CRD-5120', 'Overpayment corrected'),
]

export const refunds = [
  { id: 'ref_1', paymentId: 'pay_11', amount: 200, reason: 'Overpayment on June rent', status: 'Completed', refundedDate: daysAgo(1), referenceNumber: 'REF-9001' },
  { id: 'ref_2', paymentId: 'dep_5', amount: 1450, reason: 'Deposit refund after inspection, $150 deduction', status: 'Processing', refundedDate: daysAgo(2), referenceNumber: 'REF-9002' },
]

export const utilityTypes = [
  { id: 'ut_1', name: 'Electricity', code: 'ELEC', unit: 'kWh', description: 'Grid electricity consumption', status: 'Active' },
  { id: 'ut_2', name: 'Water', code: 'WATER', unit: 'm³', description: 'Municipal water supply', status: 'Active' },
  { id: 'ut_3', name: 'Gas', code: 'GAS', unit: 'm³', description: 'Natural gas supply', status: 'Active' },
  { id: 'ut_4', name: 'Trash Collection', code: 'TRASH', unit: 'L', description: 'Waste collection service', status: 'Inactive' },
]

export const meters = [
  { id: 'meter_1', houseId: 'house_1', roomId: 'room_1', utilityTypeId: 'ut_1', meterNumber: 'EL-1010-01', installedDate: daysAgo(380), status: 'Active' },
  { id: 'meter_2', houseId: 'house_1', roomId: 'room_2', utilityTypeId: 'ut_1', meterNumber: 'EL-1010-02', installedDate: daysAgo(380), status: 'Active' },
  { id: 'meter_3', houseId: 'house_1', roomId: 'room_1', utilityTypeId: 'ut_2', meterNumber: 'WT-2010-01', installedDate: daysAgo(380), status: 'Active' },
  { id: 'meter_4', houseId: 'house_2', roomId: 'room_7', utilityTypeId: 'ut_1', meterNumber: 'EL-1011-01', installedDate: daysAgo(350), status: 'Active' },
  { id: 'meter_5', houseId: 'house_2', roomId: 'room_8', utilityTypeId: 'ut_1', meterNumber: 'EL-1011-02', installedDate: daysAgo(350), status: 'Active' },
  { id: 'meter_6', houseId: 'house_2', roomId: 'room_7', utilityTypeId: 'ut_2', meterNumber: 'WT-2011-01', installedDate: daysAgo(350), status: 'Active' },
  { id: 'meter_7', houseId: 'house_3', roomId: 'room_12', utilityTypeId: 'ut_1', meterNumber: 'EL-1012-01', installedDate: daysAgo(300), status: 'Active' },
  { id: 'meter_8', houseId: 'house_3', roomId: 'room_12', utilityTypeId: 'ut_3', meterNumber: 'GS-3012-01', installedDate: daysAgo(300), status: 'Inactive' },
  { id: 'meter_9', houseId: 'house_4', roomId: 'room_16', utilityTypeId: 'ut_1', meterNumber: 'EL-1013-01', installedDate: daysAgo(240), status: 'Active' },
  { id: 'meter_10', houseId: 'house_4', roomId: 'room_16', utilityTypeId: 'ut_2', meterNumber: 'WT-2013-01', installedDate: daysAgo(240), status: 'Active' },
]

let readingSeq = 1
const mkReading = (meterId, prev, curr, monthsAgo) => ({
  id: `reading_${readingSeq}`,
  meterId,
  previousReading: prev,
  currentReading: curr,
  usage: curr - prev,
  readingDate: daysAgo(monthsAgo * 30 + 5),
  note: 'Monthly meter reading',
})
readingSeq = 1

export const readings = (() => {
  const list = []
  const series = [
    { meterId: 'meter_1', base: 5000, step: 280 },
    { meterId: 'meter_2', base: 4200, step: 210 },
    { meterId: 'meter_3', base: 900, step: 14 },
    { meterId: 'meter_4', base: 3800, step: 240 },
    { meterId: 'meter_5', base: 3300, step: 190 },
    { meterId: 'meter_6', base: 700, step: 12 },
    { meterId: 'meter_7', base: 5100, step: 260 },
    { meterId: 'meter_9', base: 2900, step: 230 },
    { meterId: 'meter_10', base: 500, step: 10 },
  ]
  for (const s of series) {
    for (let i = 5; i >= 1; i -= 1) {
      list.push(mkReading(s.meterId, s.base + s.step * (i - 1), s.base + s.step * i, i))
    }
  }
  return list
})()

export const utilityRates = [
  { id: 'rate_1', houseId: 'house_1', utilityTypeId: 'ut_1', rate: 0.18, effectiveFrom: daysAgo(380), effectiveTo: daysFromNow(120), status: 'Active' },
  { id: 'rate_2', houseId: 'house_1', utilityTypeId: 'ut_2', rate: 2.4, effectiveFrom: daysAgo(380), effectiveTo: daysFromNow(120), status: 'Active' },
  { id: 'rate_3', houseId: 'house_2', utilityTypeId: 'ut_1', rate: 0.21, effectiveFrom: daysAgo(350), effectiveTo: daysFromNow(150), status: 'Active' },
  { id: 'rate_4', houseId: 'house_2', utilityTypeId: 'ut_2', rate: 2.8, effectiveFrom: daysAgo(350), effectiveTo: daysFromNow(150), status: 'Active' },
  { id: 'rate_5', houseId: 'house_3', utilityTypeId: 'ut_1', rate: 0.19, effectiveFrom: daysAgo(300), effectiveTo: daysFromNow(180), status: 'Active' },
  { id: 'rate_6', houseId: 'house_3', utilityTypeId: 'ut_3', rate: 0.55, effectiveFrom: daysAgo(300), effectiveTo: daysFromNow(180), status: 'Inactive' },
  { id: 'rate_7', houseId: 'house_4', utilityTypeId: 'ut_1', rate: 0.2, effectiveFrom: daysAgo(240), effectiveTo: daysFromNow(200), status: 'Active' },
  { id: 'rate_8', houseId: 'house_4', utilityTypeId: 'ut_2', rate: 2.6, effectiveFrom: daysAgo(240), effectiveTo: daysFromNow(200), status: 'Active' },
]

export const maintenanceCategories = [
  { id: 'mc_1', name: 'Plumbing', code: 'PLUMB', description: 'Leaks, drains, water heaters', status: 'Active' },
  { id: 'mc_2', name: 'Electrical', code: 'ELEC', description: 'Outlets, wiring, lighting', status: 'Active' },
  { id: 'mc_3', name: 'HVAC', code: 'HVAC', description: 'Heating, ventilation, air conditioning', status: 'Active' },
  { id: 'mc_4', name: 'Appliance', code: 'APPL', description: 'Washers, dryers, refrigerators', status: 'Active' },
  { id: 'mc_5', name: 'Structural', code: 'STRUCT', description: 'Walls, ceilings, doors, windows', status: 'Active' },
  { id: 'mc_6', name: 'Pest Control', code: 'PEST', description: 'Infestation treatment', status: 'Active' },
]

export const maintenanceRequests = [
  { id: 'mr_1', requestNumber: 'MR-2025-0001', houseId: 'house_1', roomId: 'room_6', tenantId: null, categoryId: 'mc_3', title: 'AC unit not cooling', description: 'Executive 302 AC blows warm air even at lowest setting.', priority: 'High', status: 'Assigned', reportedDate: daysAgo(4), resolvedDate: null, assignedUserId: 'user_3', estimatedCost: 350 },
  { id: 'mr_2', requestNumber: 'MR-2025-0002', houseId: 'house_1', roomId: 'room_2', tenantId: 'tenant_2', categoryId: 'mc_1', title: 'Kitchen sink leaking', description: 'Water pooling under the sink cabinet.', priority: 'Medium', status: 'In Progress', reportedDate: daysAgo(3), resolvedDate: null, assignedUserId: 'user_4', estimatedCost: 180 },
  { id: 'mr_3', requestNumber: 'MR-2025-0003', houseId: 'house_2', roomId: 'room_9', tenantId: null, categoryId: 'mc_5', title: 'Broken window latch', description: 'Window in living room will not stay closed.', priority: 'Low', status: 'Reported', reportedDate: daysAgo(2), resolvedDate: null, assignedUserId: null, estimatedCost: 60 },
  { id: 'mr_4', requestNumber: 'MR-2025-0004', houseId: 'house_3', roomId: 'room_12', tenantId: 'tenant_7', categoryId: 'mc_1', title: 'Water heater pilot out', description: 'No hot water in the morning.', priority: 'Urgent', status: 'In Progress', reportedDate: daysAgo(1), resolvedDate: null, assignedUserId: 'user_4', estimatedCost: 420 },
  { id: 'mr_5', requestNumber: 'MR-2025-0005', houseId: 'house_4', roomId: 'room_17', tenantId: null, categoryId: 'mc_6', title: 'Ant infestation in kitchen', description: 'Ants spotted along counter and pantry.', priority: 'Medium', status: 'Reported', reportedDate: daysAgo(1), resolvedDate: null, assignedUserId: null, estimatedCost: 140 },
  { id: 'mr_6', requestNumber: 'MR-2025-0006', houseId: 'house_1', roomId: 'room_1', tenantId: 'tenant_1', categoryId: 'mc_4', title: 'Washer won\'t drain', description: 'Cycle finishes but water remains in drum.', priority: 'High', status: 'Completed', reportedDate: daysAgo(12), resolvedDate: daysAgo(9), assignedUserId: 'user_3', estimatedCost: 220 },
]

export const maintenanceComments = [
  { id: 'mcm_1', requestId: 'mr_1', author: 'Marcus Bennett', role: 'Tenant', comment: 'Issue started three days ago.', createdAt: daysAgoAt(4, 8) },
  { id: 'mcm_2', requestId: 'mr_1', author: 'Elena Rodriguez', role: 'Front Desk', comment: 'Technician scheduled for Friday.', createdAt: daysAgoAt(3, 14) },
  { id: 'mcm_3', requestId: 'mr_2', author: 'Alicia Torres', role: 'Tenant', comment: 'Please keep us posted.', createdAt: daysAgoAt(3, 9) },
  { id: 'mcm_4', requestId: 'mr_4', author: 'Fatima Al-Sayed', role: 'Tenant', comment: 'Urgent — no hot water at all.', createdAt: daysAgoAt(1, 7) },
  { id: 'mcm_5', requestId: 'mr_4', author: 'Daniel Okafor', role: 'Maintenance', comment: 'Plumber dispatched, on site.', createdAt: daysAgoAt(1, 11) },
  { id: 'mcm_6', requestId: 'mr_6', author: 'Elena Rodriguez', role: 'Front Desk', comment: 'Appliance repaired, invoice received.', createdAt: daysAgoAt(9, 16) },
]

export const maintenanceCosts = [
  { id: 'mcost_1', requestId: 'mr_1', description: 'HVAC diagnostic and coolant refill', amount: 210, incurredDate: daysAgo(2), paymentMethod: 'bank_transfer', status: 'Paid' },
  { id: 'mcost_2', requestId: 'mr_6', description: 'Drain pump replacement', amount: 220, incurredDate: daysAgo(9), paymentMethod: 'card', status: 'Paid' },
  { id: 'mcost_3', requestId: 'mr_4', description: 'Water heater igniter and thermocouple', amount: 95, incurredDate: daysAgo(0), paymentMethod: 'cash', status: 'Pending' },
]

export const expenseCategories = [
  { id: 'ecat_1', name: 'Utilities', code: 'UTIL', description: 'Electricity, water, gas', status: 'Active' },
  { id: 'ecat_2', name: 'Repairs & Maintenance', code: 'MAINT', description: 'Property repairs and upkeep', status: 'Active' },
  { id: 'ecat_3', name: 'Insurance', code: 'INS', description: 'Property insurance premiums', status: 'Active' },
  { id: 'ecat_4', name: 'Taxes & Fees', code: 'TAX', description: 'Property taxes and regulatory fees', status: 'Active' },
  { id: 'ecat_5', name: 'Marketing', code: 'MKT', description: 'Listings and advertising', status: 'Active' },
  { id: 'ecat_6', name: 'Administrative', code: 'ADMIN', description: 'Office and admin costs', status: 'Active' },
]

export const expenses = [
  { id: 'exp_1', expenseNumber: 'EXP-2025-0001', houseId: 'house_1', categoryId: 'ecat_1', description: 'Electricity bill — Sunrise Residence', amount: 640, expenseDate: daysAgo(9), paymentMethod: 'bank_transfer', status: 'Paid', createdBy: 'user_1' },
  { id: 'exp_2', expenseNumber: 'EXP-2025-0002', houseId: 'house_1', categoryId: 'ecat_2', description: 'AC repair — Executive 302', amount: 210, expenseDate: daysAgo(2), paymentMethod: 'bank_transfer', status: 'Paid', createdBy: 'user_2' },
  { id: 'exp_3', expenseNumber: 'EXP-2025-0003', houseId: 'house_2', categoryId: 'ecat_1', description: 'Water bill — Oakwood Apartments', amount: 310, expenseDate: daysAgo(7), paymentMethod: 'bank_transfer', status: 'Paid', createdBy: 'user_1' },
  { id: 'exp_4', expenseNumber: 'EXP-2025-0004', houseId: 'house_2', categoryId: 'ecat_3', description: 'Property insurance premium Q3', amount: 1150, expenseDate: daysAgo(12), paymentMethod: 'cheque', status: 'Paid', createdBy: 'user_1' },
  { id: 'exp_5', expenseNumber: 'EXP-2025-0005', houseId: 'house_3', categoryId: 'ecat_2', description: 'Plumbing — water heater', amount: 95, expenseDate: daysAgo(0), paymentMethod: 'cash', status: 'Pending', createdBy: 'user_2' },
  { id: 'exp_6', expenseNumber: 'EXP-2025-0006', houseId: 'house_4', categoryId: 'ecat_5', description: 'Villa listing on rental portals', amount: 180, expenseDate: daysAgo(5), paymentMethod: 'card', status: 'Paid', createdBy: 'user_3' },
  { id: 'exp_7', expenseNumber: 'EXP-2025-0007', houseId: 'house_1', categoryId: 'ecat_4', description: 'Annual property tax', amount: 2400, expenseDate: daysAgo(20), paymentMethod: 'bank_transfer', status: 'Paid', createdBy: 'user_1' },
]

export const roles = [
  { id: 'role_1', name: 'Super Admin', code: 'SUPER_ADMIN', description: 'Full access across the organization', isSystem: true },
  { id: 'role_2', name: 'Property Manager', code: 'PROP_MGR', description: 'Manages properties, tenants, and operations', isSystem: false },
  { id: 'role_3', name: 'Front Desk', code: 'FRONT_DESK', description: 'Handles day-to-day tenant and booking operations', isSystem: false },
  { id: 'role_4', name: 'Accountant', code: 'ACCOUNTANT', description: 'Billing, payments, and financial reporting', isSystem: false },
  { id: 'role_5', name: 'Maintenance', code: 'MAINTENANCE', description: 'Handles maintenance requests and costs', isSystem: false },
]

export const permissions = [
  { id: 'perm_1', roleId: 'role_1', module: 'Properties', view: true, create: true, edit: true, delete: true },
  { id: 'perm_2', roleId: 'role_1', module: 'Tenants', view: true, create: true, edit: true, delete: true },
  { id: 'perm_3', roleId: 'role_1', module: 'Rentals', view: true, create: true, edit: true, delete: true },
  { id: 'perm_4', roleId: 'role_1', module: 'Billing', view: true, create: true, edit: true, delete: true },
  { id: 'perm_5', roleId: 'role_1', module: 'Utilities', view: true, create: true, edit: true, delete: true },
  { id: 'perm_6', roleId: 'role_1', module: 'Maintenance', view: true, create: true, edit: true, delete: true },
  { id: 'perm_7', roleId: 'role_1', module: 'Expenses', view: true, create: true, edit: true, delete: true },
  { id: 'perm_8', roleId: 'role_1', module: 'Users & Access', view: true, create: true, edit: true, delete: true },
  { id: 'perm_9', roleId: 'role_1', module: 'Reports', view: true, create: true, edit: true, delete: true },
  { id: 'perm_10', roleId: 'role_2', module: 'Properties', view: true, create: true, edit: true, delete: false },
  { id: 'perm_11', roleId: 'role_2', module: 'Tenants', view: true, create: true, edit: true, delete: false },
  { id: 'perm_12', roleId: 'role_2', module: 'Rentals', view: true, create: true, edit: true, delete: false },
  { id: 'perm_13', roleId: 'role_2', module: 'Billing', view: true, create: true, edit: true, delete: false },
  { id: 'perm_14', roleId: 'role_2', module: 'Utilities', view: true, create: true, edit: true, delete: false },
  { id: 'perm_15', roleId: 'role_2', module: 'Maintenance', view: true, create: true, edit: true, delete: false },
  { id: 'perm_16', roleId: 'role_2', module: 'Expenses', view: true, create: true, edit: true, delete: false },
  { id: 'perm_17', roleId: 'role_3', module: 'Properties', view: true, create: false, edit: false, delete: false },
  { id: 'perm_18', roleId: 'role_3', module: 'Tenants', view: true, create: true, edit: true, delete: false },
  { id: 'perm_19', roleId: 'role_3', module: 'Rentals', view: true, create: true, edit: true, delete: false },
  { id: 'perm_20', roleId: 'role_3', module: 'Maintenance', view: true, create: true, edit: true, delete: false },
  { id: 'perm_21', roleId: 'role_4', module: 'Billing', view: true, create: true, edit: true, delete: false },
  { id: 'perm_22', roleId: 'role_4', module: 'Expenses', view: true, create: true, edit: true, delete: false },
  { id: 'perm_23', roleId: 'role_4', module: 'Reports', view: true, create: true, edit: false, delete: false },
  { id: 'perm_24', roleId: 'role_5', module: 'Maintenance', view: true, create: true, edit: true, delete: false },
  { id: 'perm_25', roleId: 'role_5', module: 'Expenses', view: true, create: false, edit: false, delete: false },
]

export const users = [
  { id: 'user_1', username: 'admin', email: 'admin@skylinepm.com', firstName: 'Olivia', lastName: 'Chen', phone: '+1 555 010 1001', avatar: null, status: 'Active', roleId: 'role_1', lastLogin: daysAgoAt(0, 8) },
  { id: 'user_2', username: 'pmanager', email: 'noah.wood@skylinepm.com', firstName: 'Noah', lastName: 'Wood', phone: '+1 555 010 1002', avatar: null, status: 'Active', roleId: 'role_2', lastLogin: daysAgoAt(0, 9) },
  { id: 'user_3', username: 'frontdesk', email: 'elena.rodriguez@skylinepm.com', firstName: 'Elena', lastName: 'Rodriguez', phone: '+1 555 010 1003', avatar: null, status: 'Active', roleId: 'role_3', lastLogin: daysAgoAt(1, 13) },
  { id: 'user_4', username: 'maintenance', email: 'daniel.okafor@skylinepm.com', firstName: 'Daniel', lastName: 'Okafor', phone: '+1 555 010 1004', avatar: null, status: 'Active', roleId: 'role_5', lastLogin: daysAgoAt(2, 10) },
  { id: 'user_5', username: 'accountant', email: 'mia.patel@skylinepm.com', firstName: 'Mia', lastName: 'Patel', phone: '+1 555 010 1005', avatar: null, status: 'Active', roleId: 'role_4', lastLogin: daysAgoAt(3, 15) },
  { id: 'user_6', username: 'inactive_user', email: 'leo.brown@skylinepm.com', firstName: 'Leo', lastName: 'Brown', phone: '+1 555 010 1006', avatar: null, status: 'Inactive', roleId: 'role_2', lastLogin: daysAgoAt(60, 9) },
]

export const notifications = [
  { id: 'not_1', title: 'Invoice overdue', message: 'INV-2025-0008 for Marcus Bennett is 5 days overdue.', type: 'warning', read: false, createdAt: daysAgoAt(0, 9), link: '/billing/invoices/invoice_8' },
  { id: 'not_2', title: 'Maintenance assigned', message: 'MR-2025-0001 assigned to Daniel Okafor.', type: 'info', read: false, createdAt: daysAgoAt(0, 8), link: '/maintenance/requests/mr_1' },
  { id: 'not_3', title: 'New tenant document', message: 'Alicia Torres uploaded a renewed ID card.', type: 'success', read: false, createdAt: daysAgoAt(1, 16), link: '/tenants/tenant_1' },
  { id: 'not_4', title: 'Rent payment received', message: 'PAY-2025-0006 of $1,280.00 received from James Carter.', type: 'success', read: true, createdAt: daysAgoAt(1, 11), link: '/billing/payments/pay_6' },
  { id: 'not_5', title: 'Contract expiring soon', message: 'CON-2025-0001 expires in 150 days.', type: 'info', read: true, createdAt: daysAgoAt(2, 9), link: '/rentals/contracts/con_1' },
  { id: 'not_6', title: 'Deposit refund requested', message: 'Security deposit refund for Daniel Okafor is processing.', type: 'info', read: true, createdAt: daysAgoAt(3, 14), link: '/rentals/deposits' },
]

export const auditLogs = [
  { id: 'log_1', action: 'created', actor: 'Olivia Chen', module: 'Expenses', description: 'Created expense EXP-2025-0007', createdAt: daysAgoAt(20, 10) },
  { id: 'log_2', action: 'updated', actor: 'Noah Wood', module: 'Maintenance', description: 'Updated MR-2025-0001 status to Assigned', createdAt: daysAgoAt(4, 12) },
  { id: 'log_3', action: 'created', actor: 'Elena Rodriguez', module: 'Tenants', description: 'Added emergency contact for Fatima Al-Sayed', createdAt: daysAgoAt(5, 15) },
  { id: 'log_4', action: 'recorded', actor: 'Mia Patel', module: 'Billing', description: 'Recorded payment PAY-2025-0006', createdAt: daysAgoAt(9, 16) },
  { id: 'log_5', action: 'deleted', actor: 'Olivia Chen', module: 'Utilities', description: 'Removed inactive utility rate rate_6', createdAt: daysAgoAt(11, 11) },
  { id: 'log_6', action: 'created', actor: 'Noah Wood', module: 'Rentals', description: 'Created contract CON-2025-0009', createdAt: daysAgoAt(100, 9) },
  { id: 'log_7', action: 'login', actor: 'Olivia Chen', module: 'Auth', description: 'Signed in from 10.0.4.21', createdAt: daysAgoAt(0, 8) },
  { id: 'log_8', action: 'exported', actor: 'Mia Patel', module: 'Reports', description: 'Exported Revenue report (Jan–Jun)', createdAt: daysAgoAt(2, 14) },
]

export const activity = [
  { id: 'act_1', type: 'payment', title: 'Payment received', description: '$1,280.00 from James Carter — INV-2025-0006', actor: 'Mia Patel', createdAt: daysAgoAt(0, 11) },
  { id: 'act_2', type: 'maintenance', title: 'Maintenance request assigned', description: 'MR-2025-0001 assigned to Daniel Okafor', actor: 'Elena Rodriguez', createdAt: daysAgoAt(0, 9) },
  { id: 'act_3', type: 'contract', title: 'Contract created', description: 'CON-2025-0009 signed by Robert Kim', actor: 'Noah Wood', createdAt: daysAgoAt(1, 10) },
  { id: 'act_4', type: 'tenant', title: 'Tenant added', description: 'New tenant profile created for Luis Ramirez', actor: 'Elena Rodriguez', createdAt: daysAgoAt(2, 12) },
  { id: 'act_5', type: 'invoice', title: 'Invoice generated', description: 'INV-2025-0008 issued for Marcus Bennett', actor: 'Mia Patel', createdAt: daysAgoAt(3, 9) },
  { id: 'act_6', type: 'deposit', title: 'Deposit refunded', description: '$1,450.00 refunded to Daniel Okafor', actor: 'Mia Patel', createdAt: daysAgoAt(3, 15) },
]

export const organizationsContext = organizations[0]
export const currentUser = users[0]