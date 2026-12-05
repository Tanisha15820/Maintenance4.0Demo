export const INVENTORY_ROLES = [
  { id: 'Admin', label: 'Admin', userName: 'Rajesh Kulkarni' },
  { id: 'Engineer', label: 'Engineer', userName: 'Suresh Nair' },
  { id: 'Technician', label: 'Technician', userName: 'Rohan Sharma' },
];

export const MAIN_CATEGORIES = ['Critical', 'Non-Critical', 'Consumable'];

export const MAIN_CATEGORY_STYLES = {
  Critical: 'bg-[#eef2ff] text-[#3730a3] border border-[#c7d2fe]',
  'Non-Critical': 'bg-[#f1f5f9] text-[#334155] border border-[#cbd5e1]',
  Consumable: 'bg-[#ecfeff] text-[#155e75] border border-[#a5f3fc]',
};

export const PART_CATEGORIES = [
  'Heating Elements',
  'Hydraulics',
  'Lubrication',
  'Sensors & Controls',
  'Seals & O-Rings',
  'Electrical',
  'Mechanical',
];

export const getDefaultMainCategory = (subCategory) => {
  switch (subCategory) {
    case 'Heating Elements':
    case 'Sensors & Controls':
    case 'Electrical':
      return 'Critical';
    case 'Lubrication':
    case 'Seals & O-Rings':
    case 'Hydraulics':
      return 'Consumable';
    default:
      return 'Non-Critical';
  }
};

export const UNIT_OPTIONS = ['pcs', 'tubes', 'kits', 'sets', 'liters', 'meters'];

export const MACHINE_OPTIONS = [
  'IMM-01 (Toshiba 180T)',
  'IMM-02 (Sumitomo 220T)',
  'IMM-03 (Fanuc Roboshot 150T)',
  'IMM-04 (Toshiba 250T)',
  'IMM-05 (Nissei 350T)',
  'IMM-06 (JSW 450T)',
  'IMM-07 (Engel 300T)',
  'IMM-08 (Sumitomo 180T)',
  'IMM-09 (Fanuc Roboshot 100T)',
  'IMM-10 (Toshiba 350T Hydraulic)',
  'General Plant / Store',
];

export const STOCK_OUT_PURPOSES = [
  'Breakdown',
  'Preventive Maintenance',
  'General Use',
];

export const STAFF_OPTIONS = [
  'Suresh Nair (Technician)',
  'Rohan Sharma (Technician)',
  'Deepak Patel (Technician)',
  'Amit Verma (Technician)',
  'Karan Mehta (Engineer)',
  'Vikram Singh (Engineer)',
];

export const STOCK_STATUS_VARIANTS = {
  'In Stock': 'green',
  'Reorder Required': 'orange',
  'Critical Stock': 'red',
  'Out of Stock': 'red',
};

export const getStockStatus = (availableStock, minStockLevel, reorderLevel) => {
  const qty = Number(availableStock);
  const min = Number(minStockLevel);
  const reorder =
    reorderLevel !== undefined && reorderLevel !== null && reorderLevel !== ''
      ? Number(reorderLevel)
      : min;
  if (qty <= 0) return 'Out of Stock';
  if (qty <= min) return 'Critical Stock';
  if (qty <= reorder) return 'Reorder Required';
  return 'In Stock';
};

export const initialSpareParts = [
  {
    partId: 'SP-101',
    partName: 'Ceramic Barrel Heater Band 240V',
    mainCategory: 'Critical',
    subCategory: 'Heating Elements',
    partCategory: 'Heating Elements',
    partNumber: 'SG-HTR-240V-01',
    availableStock: 8,
    minStockLevel: 4,
    reorderLevel: 6,
    maxStockLevel: 20,
    unit: 'pcs',
    storageLocation: 'Rack A-01',
    supplier: 'Watlow Industrial India',
    lastUpdated: '2026-11-22',
  },
  {
    partId: 'SP-102',
    partName: 'Hydraulic Return Line Filter Element 10µm',
    mainCategory: 'Consumable',
    subCategory: 'Hydraulics',
    partCategory: 'Hydraulics',
    partNumber: 'SG-HYD-FLT-10U',
    availableStock: 18,
    minStockLevel: 6,
    reorderLevel: 10,
    maxStockLevel: 30,
    unit: 'pcs',
    storageLocation: 'Rack A-03',
    supplier: 'Parker Hannifin India',
    lastUpdated: '2026-11-21',
  },
  {
    partId: 'SP-103',
    partName: 'Synthetic High-Temp Toggle Grease Cartridge',
    mainCategory: 'Consumable',
    subCategory: 'Lubrication',
    partCategory: 'Lubrication',
    partNumber: 'SG-LUB-TG400',
    availableStock: 4,
    minStockLevel: 5,
    reorderLevel: 8,
    maxStockLevel: 20,
    unit: 'tubes',
    storageLocation: 'Rack B-01',
    supplier: 'Kluber Lubrication',
    lastUpdated: '2026-11-23',
  },
  {
    partId: 'SP-104',
    partName: 'K-Type Barrel Thermocouple Sensor Probe',
    mainCategory: 'Critical',
    subCategory: 'Sensors & Controls',
    partCategory: 'Sensors & Controls',
    partNumber: 'SG-SEN-KTC08',
    availableStock: 9,
    minStockLevel: 4,
    reorderLevel: 6,
    maxStockLevel: 18,
    unit: 'pcs',
    storageLocation: 'Rack B-02',
    supplier: 'Omron Automation India',
    lastUpdated: '2026-11-20',
  },
  {
    partId: 'SP-105',
    partName: 'Viton Hydraulic Seal & O-Ring Kit',
    mainCategory: 'Consumable',
    subCategory: 'Seals & O-Rings',
    partCategory: 'Seals & O-Rings',
    partNumber: 'SG-SEL-VT450',
    availableStock: 5,
    minStockLevel: 3,
    reorderLevel: 6,
    maxStockLevel: 15,
    unit: 'kits',
    storageLocation: 'Rack C-01',
    supplier: 'SKF Sealing Solutions',
    lastUpdated: '2026-11-23',
  },
  {
    partId: 'SP-106',
    partName: 'Proportional Pressure Relief Solenoid Coil 24V',
    mainCategory: 'Critical',
    subCategory: 'Electrical',
    partCategory: 'Electrical',
    partNumber: 'SG-ELC-SOL24V',
    availableStock: 0,
    minStockLevel: 2,
    reorderLevel: 4,
    maxStockLevel: 10,
    unit: 'pcs',
    storageLocation: 'Rack C-04',
    supplier: 'Bosch Rexroth India',
    lastUpdated: '2026-11-19',
  },
  {
    partId: 'SP-107',
    partName: 'Ejector Guide Pin Bush 20mm Hardened',
    mainCategory: 'Non-Critical',
    subCategory: 'Mechanical',
    partCategory: 'Mechanical',
    partNumber: 'SG-MEC-EGP20',
    availableStock: 14,
    minStockLevel: 6,
    reorderLevel: 10,
    maxStockLevel: 25,
    unit: 'sets',
    storageLocation: 'Rack D-02',
    supplier: 'Misumi India Pvt Ltd',
    lastUpdated: '2026-11-18',
  },
];

export const initialStockTransactions = [
  {
    transactionId: 'TXN-2026-905',
    partId: 'SP-102',
    partName: 'Hydraulic Return Line Filter Element 10µm',
    transactionType: 'Stock In',
    quantity: 10,
    previousStock: 8,
    updatedStock: 18,
    machine: '—',
    party: 'Parker Hannifin India',
    purpose: 'Vendor Restock',
    transactionDate: '2026-11-21',
    updatedBy: 'Rajesh Kumar',
    remarks: 'GRN-2026-124 verified and stored in Rack A-03.',
  },
  {
    transactionId: 'TXN-2026-904',
    partId: 'SP-103',
    partName: 'Synthetic High-Temp Toggle Grease Cartridge',
    transactionType: 'Stock Out',
    quantity: 2,
    previousStock: 6,
    updatedStock: 4,
    machine: 'IMM-03 (Fanuc Roboshot 150T)',
    party: 'Suresh Nair (Technician)',
    purpose: 'Preventive Maintenance',
    transactionDate: '2026-11-23',
    updatedBy: 'Suresh Nair',
    remarks: 'Used during monthly toggle pin lubrication (PM-2026-407).',
  },
  {
    transactionId: 'TXN-2026-903',
    partId: 'SP-105',
    partName: 'Viton Hydraulic Seal & O-Ring Kit',
    transactionType: 'Stock Out',
    quantity: 1,
    previousStock: 6,
    updatedStock: 5,
    machine: 'IMM-06 (JSW 450T)',
    party: 'Karan Mehta (Engineer)',
    purpose: 'Preventive Maintenance',
    transactionDate: '2026-11-23',
    updatedBy: 'Karan Mehta',
    remarks: 'Replaced hydraulic manifold seals during scheduled PM.',
  },
  {
    transactionId: 'TXN-2026-902',
    partId: 'SP-106',
    partName: 'Proportional Pressure Relief Solenoid Coil 24V',
    transactionType: 'Stock Out',
    quantity: 2,
    previousStock: 2,
    updatedStock: 0,
    machine: 'IMM-04 (Toshiba 250T)',
    party: 'Rohan Sharma (Technician)',
    purpose: 'Breakdown',
    transactionDate: '2026-11-19',
    updatedBy: 'Karan Mehta',
    remarks: 'Emergency replacement for hydraulic pressure drop (BD-2026-041).',
  },
  {
    transactionId: 'TXN-2026-901',
    partId: 'SP-101',
    partName: 'Ceramic Barrel Heater Band 240V',
    transactionType: 'Stock Out',
    quantity: 1,
    previousStock: 9,
    updatedStock: 8,
    machine: 'IMM-01 (Toshiba 180T)',
    party: 'Suresh Nair (Technician)',
    purpose: 'Breakdown',
    transactionDate: '2026-11-18',
    updatedBy: 'Suresh Nair',
    remarks: 'Zone-3 barrel heater band replaced.',
  },
];
