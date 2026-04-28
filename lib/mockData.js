import { format, subDays, addDays } from "date-fns";
import { uid } from "./utils";
import { MATERIAL_TYPES } from "./schemas";

const today = new Date();
const iso = (d) => format(d, "yyyy-MM-dd");

// Fixed seeded ids so cross-references stay stable across the seed.
const P1 = "prj_riverview_towers";
const P2 = "prj_skyline_offices";
const P3 = "prj_metro_bridge";

const projects = [
  {
    id: P1,
    name: "Riverview Towers",
    code: "RVT-2026",
    client: "Metro Realty Group",
    location: "Hudson Yards, NY",
    status: "Active",
    startDate: iso(subDays(today, 90)),
    endDate: iso(addDays(today, 180)),
    budget: 4_800_000,
    description: "Two 24-story residential towers with retail podium.",
    manager: "Priya Sharma",
    progress: 42,
    isActive: true,
  },
  {
    id: P2,
    name: "Skyline Office Complex",
    code: "SOC-2026",
    client: "Northstar Holdings",
    location: "Austin, TX",
    status: "Planning",
    startDate: iso(addDays(today, 14)),
    endDate: iso(addDays(today, 360)),
    budget: 6_200_000,
    description: "LEED-Gold office campus, 3 buildings + parking deck.",
    manager: "Daniel Okafor",
    progress: 8,
    isActive: false,
  },
  {
    id: P3,
    name: "Metro Bridge Retrofit",
    code: "MBR-2026",
    client: "City of Riverton",
    location: "Riverton, OR",
    status: "On Hold",
    startDate: iso(subDays(today, 200)),
    endDate: iso(addDays(today, 60)),
    budget: 2_300_000,
    description: "Seismic retrofit and deck replacement on the 4th St bridge.",
    manager: "Lina Hoffmann",
    progress: 67,
    isActive: false,
  },
];

const expenseCategories = ["Site", "Team", "Others"];
const expenseDescriptions = {
  Site: [
    "Concrete pour - level 6",
    "Scaffolding rental",
    "Site dewatering",
    "Hoarding & signage",
    "Crane mobilization",
    "Permit fees",
  ],
  Team: [
    "Foreman overtime",
    "Safety training",
    "Subcontractor labor - electrical",
    "Welding crew weekly",
    "PPE replenishment",
  ],
  Others: [
    "Office utilities",
    "Site office rental",
    "Insurance premium",
    "Legal review",
    "Travel & lodging",
  ],
};

function seedExpenses() {
  const out = [];
  projects.forEach((p, pi) => {
    const count = pi === 0 ? 22 : pi === 1 ? 8 : 14;
    for (let i = 0; i < count; i++) {
      const cat = expenseCategories[i % expenseCategories.length];
      const desc =
        expenseDescriptions[cat][i % expenseDescriptions[cat].length];
      const dayOffset = Math.floor(Math.random() * 75) + 1;
      out.push({
        id: uid("exp"),
        projectId: p.id,
        category: cat,
        description: desc,
        vendor: ["Acme Supply", "BuildCo", "Steelworks Inc.", "FuelMart", "PaySafe"][i % 5],
        amount: Math.round((300 + Math.random() * 18000) / 10) * 10,
        date: iso(subDays(today, dayOffset)),
        paymentMethod: ["Bank Transfer", "Card", "Cash", "Check"][i % 4],
        notes: i % 3 === 0 ? "Approved by PM" : "",
      });
    }
  });
  return out;
}

function seedMaterialEntries() {
  const out = [];
  projects.forEach((p, pi) => {
    MATERIAL_TYPES.forEach((m) => {
      const days = pi === 0 ? 28 : pi === 1 ? 6 : 18;
      for (let d = 0; d < days; d += 1) {
        // Skip a few days randomly
        if (Math.random() < 0.25) continue;
        const date = iso(subDays(today, d));
        const baseQty = {
          cement: 40,
          sand: 6,
          concrete: 12,
          steel: 3,
          iron_rod: 80,
          diesel: 220,
        }[m.id];
        const baseCost = {
          cement: 9,
          sand: 28,
          concrete: 145,
          steel: 920,
          iron_rod: 14,
          diesel: 1.2,
        }[m.id];
        const quantity = Math.max(
          1,
          Math.round(baseQty * (0.6 + Math.random() * 0.9))
        );
        const unitCost = +(baseCost * (0.9 + Math.random() * 0.3)).toFixed(2);
        out.push({
          id: uid("mat"),
          projectId: p.id,
          materialId: m.id,
          date,
          quantity,
          unitCost,
          supplier: ["Acme Supply", "Coreline Co.", "Pinnacle Mat.", "Vulcan Trade"][
            Math.floor(Math.random() * 4)
          ],
          vendor:
            m.id === "diesel"
              ? ["FuelMart", "PetroEdge", "GreenFuel"][Math.floor(Math.random() * 3)]
              : "",
          vehicle: m.id === "diesel" ? `Truck-${(d % 6) + 1}` : "",
          grade:
            m.id === "concrete" ? `M${[20, 25, 30, 35][d % 4]}` : m.id === "steel" ? "Fe500" : "",
          diameter: m.id === "iron_rod" ? `${[10, 12, 16, 20][d % 4]}` : "",
          site: pi === 0 ? `Tower ${(d % 2) + 1}` : "",
          notes: d % 7 === 0 ? "Quality checked" : "",
        });
      }
    });
  });
  return out;
}

const equipment = [
  {
    id: uid("eq"),
    projectId: P1,
    name: "Tower Crane TC-7032",
    type: "Crane",
    serial: "TC7032-901",
    purchaseDate: iso(subDays(today, 720)),
    status: "In Use",
    location: "Tower A roof",
    operator: "M. Diaz",
    hoursLogged: 1842,
  },
  {
    id: uid("eq"),
    projectId: P1,
    name: "Excavator CX-220",
    type: "Excavator",
    serial: "CX220-441",
    purchaseDate: iso(subDays(today, 540)),
    status: "Maintenance",
    location: "Yard",
    operator: "—",
    hoursLogged: 3110,
  },
  {
    id: uid("eq"),
    projectId: P1,
    name: "Concrete Pump P-580",
    type: "Pump",
    serial: "P580-220",
    purchaseDate: iso(subDays(today, 200)),
    status: "In Use",
    location: "Level 6",
    operator: "S. Park",
    hoursLogged: 612,
  },
  {
    id: uid("eq"),
    projectId: P3,
    name: "Bulldozer D6T",
    type: "Bulldozer",
    serial: "D6T-118",
    purchaseDate: iso(subDays(today, 1100)),
    status: "Idle",
    location: "Bridge yard",
    operator: "—",
    hoursLogged: 5240,
  },
  {
    id: uid("eq"),
    projectId: P3,
    name: "Generator 250kVA",
    type: "Generator",
    serial: "GN250-77",
    purchaseDate: iso(subDays(today, 360)),
    status: "Out of Order",
    location: "Site office",
    operator: "—",
    hoursLogged: 980,
  },
  {
    id: uid("eq"),
    projectId: P2,
    name: "Forklift FL-30",
    type: "Forklift",
    serial: "FL30-005",
    purchaseDate: iso(subDays(today, 90)),
    status: "In Use",
    location: "Warehouse",
    operator: "K. Tanaka",
    hoursLogged: 122,
  },
  {
    id: uid("eq"),
    projectId: P1,
    name: "Scissor Lift SL-26",
    type: "Lift",
    serial: "SL26-401",
    purchaseDate: iso(subDays(today, 280)),
    status: "In Use",
    location: "Tower B level 4",
    operator: "R. Khan",
    hoursLogged: 410,
  },
  {
    id: uid("eq"),
    projectId: P1,
    name: "Welding Rig WR-500",
    type: "Welder",
    serial: "WR500-313",
    purchaseDate: iso(subDays(today, 140)),
    status: "Maintenance",
    location: "Workshop",
    operator: "—",
    hoursLogged: 256,
  },
];

const maintenance = [
  {
    id: uid("mnt"),
    equipmentId: equipment[1].id,
    issueType: "Hydraulic leak",
    reportedDate: iso(subDays(today, 4)),
    daysToFix: 6,
    estimatedCost: 4200,
    status: "In Progress",
    technician: "FixIt Co.",
    notes: "Cylinder seal kit ordered, ETA 2 days.",
  },
  {
    id: uid("mnt"),
    equipmentId: equipment[4].id,
    issueType: "Alternator failure",
    reportedDate: iso(subDays(today, 9)),
    daysToFix: 12,
    estimatedCost: 1850,
    status: "Awaiting Parts",
    technician: "PowerMech",
    notes: "Replacement alternator on backorder.",
  },
  {
    id: uid("mnt"),
    equipmentId: equipment[7].id,
    issueType: "Electrode feeder jam",
    reportedDate: iso(subDays(today, 2)),
    daysToFix: 2,
    estimatedCost: 320,
    status: "Scheduled",
    technician: "In-house",
    notes: "Routine clean-out.",
  },
  {
    id: uid("mnt"),
    equipmentId: equipment[0].id,
    issueType: "Annual inspection",
    reportedDate: iso(subDays(today, 30)),
    daysToFix: 1,
    estimatedCost: 1200,
    status: "Completed",
    technician: "CraneSafe",
    notes: "Passed all checks.",
  },
];

const team = [
  {
    id: uid("tm"),
    projectId: P1,
    name: "Priya Sharma",
    role: "Manager",
    email: "priya@buildboard.demo",
    phone: "+1 212 555 0181",
    hourlyRate: 95,
    certifications: [
      { name: "PMP", expiresOn: iso(addDays(today, 410)) },
      { name: "OSHA 30", expiresOn: iso(addDays(today, 22)) },
    ],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Marcus Diaz",
    role: "Operator",
    email: "marcus@buildboard.demo",
    phone: "+1 212 555 0233",
    hourlyRate: 52,
    certifications: [
      { name: "Crane Operator", expiresOn: iso(addDays(today, 90)) },
    ],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Sora Park",
    role: "Engineer",
    email: "sora@buildboard.demo",
    phone: "+1 212 555 0177",
    hourlyRate: 70,
    certifications: [
      { name: "PE Civil", expiresOn: iso(addDays(today, 720)) },
    ],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Rafi Khan",
    role: "Worker",
    email: "rafi@buildboard.demo",
    phone: "+1 212 555 0144",
    hourlyRate: 38,
    certifications: [
      { name: "OSHA 10", expiresOn: iso(addDays(today, -10)) },
    ],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Elena Rossi",
    role: "Safety",
    email: "elena@buildboard.demo",
    phone: "+1 212 555 0102",
    hourlyRate: 60,
    certifications: [
      { name: "CHST", expiresOn: iso(addDays(today, 200)) },
      { name: "First Aid", expiresOn: iso(addDays(today, 35)) },
    ],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P2,
    name: "Daniel Okafor",
    role: "Manager",
    email: "daniel@buildboard.demo",
    phone: "+1 512 555 0190",
    hourlyRate: 92,
    certifications: [{ name: "PMP", expiresOn: iso(addDays(today, 540)) }],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P2,
    name: "Kenji Tanaka",
    role: "Operator",
    email: "kenji@buildboard.demo",
    phone: "+1 512 555 0119",
    hourlyRate: 48,
    certifications: [
      { name: "Forklift Cert", expiresOn: iso(addDays(today, 50)) },
    ],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P3,
    name: "Lina Hoffmann",
    role: "Manager",
    email: "lina@buildboard.demo",
    phone: "+1 503 555 0166",
    hourlyRate: 88,
    certifications: [
      { name: "PMP", expiresOn: iso(addDays(today, 300)) },
      { name: "OSHA 30", expiresOn: iso(addDays(today, 80)) },
    ],
    status: "On Leave",
  },
  {
    id: uid("tm"),
    projectId: P3,
    name: "Jonas Berg",
    role: "Engineer",
    email: "jonas@buildboard.demo",
    phone: "+1 503 555 0220",
    hourlyRate: 68,
    certifications: [{ name: "PE Civil", expiresOn: iso(addDays(today, 600)) }],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Aisha Yusuf",
    role: "Admin",
    email: "aisha@buildboard.demo",
    phone: "+1 212 555 0150",
    hourlyRate: 42,
    certifications: [],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Tom Becker",
    role: "Worker",
    email: "tom@buildboard.demo",
    phone: "+1 212 555 0188",
    hourlyRate: 36,
    certifications: [{ name: "OSHA 10", expiresOn: iso(addDays(today, 140)) }],
    status: "Active",
  },
  {
    id: uid("tm"),
    projectId: P1,
    name: "Mei Lin",
    role: "Engineer",
    email: "mei@buildboard.demo",
    phone: "+1 212 555 0161",
    hourlyRate: 66,
    certifications: [{ name: "EIT", expiresOn: iso(addDays(today, 900)) }],
    status: "Active",
  },
];

const vendors = [
  {
    id: uid("vn"),
    projectId: P1,
    name: "Acme Supply Co.",
    category: "Materials",
    contact: "Helen Brooks",
    email: "sales@acme.demo",
    phone: "+1 800 555 0100",
    rating: 4.6,
    notes: "Reliable cement & sand vendor.",
  },
  {
    id: uid("vn"),
    projectId: P1,
    name: "Steelworks Inc.",
    category: "Materials",
    contact: "Owen Patel",
    email: "owen@steelworks.demo",
    phone: "+1 800 555 0144",
    rating: 4.2,
    notes: "Steel and rebar supplier.",
  },
  {
    id: uid("vn"),
    projectId: P3,
    name: "FuelMart",
    category: "Fuel",
    contact: "Dispatch",
    email: "dispatch@fuelmart.demo",
    phone: "+1 800 555 0177",
    rating: 4.0,
    notes: "Diesel deliveries 24/7.",
  },
  {
    id: uid("vn"),
    projectId: P2,
    name: "FixIt Equipment Co.",
    category: "Maintenance",
    contact: "Theo Nakamura",
    email: "theo@fixit.demo",
    phone: "+1 800 555 0212",
    rating: 4.8,
    notes: "Heavy equipment repair specialist.",
  },
];

export function buildSeed() {
  return {
    projects,
    expenses: seedExpenses(),
    materials: seedMaterialEntries(),
    equipment,
    maintenance,
    team,
    vendors,
  };
}
