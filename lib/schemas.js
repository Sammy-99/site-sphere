// Per-material import schemas. Each defines the column contract used by the
// ImportSheetModal: required column names (case-insensitive match), data types,
// and how to map them onto a daily entry record.

export const MATERIAL_TYPES = [
  {
    id: "cement",
    label: "Cement",
    unit: "bags",
    color: "#1b6cea",
  },
  {
    id: "sand",
    label: "Sand",
    unit: "tons",
    color: "#d97706",
  },
  {
    id: "concrete",
    label: "Concrete",
    unit: "m³",
    color: "#64748b",
  },
  {
    id: "steel",
    label: "Steel",
    unit: "tons",
    color: "#1856c0",
  },
  {
    id: "iron_rod",
    label: "Iron Rod",
    unit: "rods",
    color: "#0f766e",
  },
  {
    id: "diesel",
    label: "Diesel",
    unit: "liters",
    color: "#b91c1c",
  },
];

export function getMaterialType(id) {
  return MATERIAL_TYPES.find((m) => m.id === id);
}

export const MATERIAL_SCHEMAS = {
  cement: {
    columns: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "quantity", label: "Bags", type: "number", required: true },
      { key: "unitCost", label: "Cost / Bag", type: "number", required: true },
      { key: "supplier", label: "Supplier", type: "string", required: true },
      { key: "site", label: "Site", type: "string", required: false },
      { key: "notes", label: "Notes", type: "string", required: false },
    ],
  },
  sand: {
    columns: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "quantity", label: "Tons", type: "number", required: true },
      { key: "unitCost", label: "Cost / Ton", type: "number", required: true },
      { key: "supplier", label: "Supplier", type: "string", required: true },
      { key: "vehicle", label: "Vehicle", type: "string", required: false },
      { key: "notes", label: "Notes", type: "string", required: false },
    ],
  },
  concrete: {
    columns: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "quantity", label: "m³", type: "number", required: true },
      { key: "unitCost", label: "Cost / m³", type: "number", required: true },
      { key: "supplier", label: "Mix Plant", type: "string", required: true },
      { key: "grade", label: "Grade", type: "string", required: false },
      { key: "notes", label: "Notes", type: "string", required: false },
    ],
  },
  steel: {
    columns: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "quantity", label: "Tons", type: "number", required: true },
      { key: "unitCost", label: "Cost / Ton", type: "number", required: true },
      { key: "supplier", label: "Supplier", type: "string", required: true },
      { key: "grade", label: "Grade", type: "string", required: false },
      { key: "notes", label: "Notes", type: "string", required: false },
    ],
  },
  iron_rod: {
    columns: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "quantity", label: "Rods", type: "number", required: true },
      { key: "unitCost", label: "Cost / Rod", type: "number", required: true },
      { key: "supplier", label: "Supplier", type: "string", required: true },
      { key: "diameter", label: "Diameter (mm)", type: "string", required: false },
      { key: "notes", label: "Notes", type: "string", required: false },
    ],
  },
  diesel: {
    columns: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "quantity", label: "Liters", type: "number", required: true },
      { key: "unitCost", label: "Cost / Liter", type: "number", required: true },
      { key: "vendor", label: "Vendor", type: "string", required: true },
      { key: "vehicle", label: "Vehicle / Equipment", type: "string", required: false },
      { key: "notes", label: "Notes", type: "string", required: false },
    ],
  },
};

export function schemaFor(materialId) {
  return MATERIAL_SCHEMAS[materialId] || MATERIAL_SCHEMAS.cement;
}
