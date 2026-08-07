export interface MockEquipment {
  id: string;
  name: string;
  model: string;
  location: string;
  status: "operational" | "attention";
  nextMaintenance: string;
  maintenanceOverdueDays?: number;
  visual: "shuttle" | "conveyor" | "lift";
}

export const mockEquipment: MockEquipment[] = [
  {
    id: "EQ-2024-0184",
    name: "Pallet Shuttle RS-4",
    model: "RS-4 / 1200",
    location: "Термінал · Бровари",
    status: "operational",
    nextMaintenance: "2026-08-18",
    visual: "shuttle",
  },
  {
    id: "EQ-2024-0129",
    name: "Conveyor Line CV-8",
    model: "CV-8 / 36M",
    location: "Склад №3 · Київ",
    status: "attention",
    nextMaintenance: "2026-08-03",
    maintenanceOverdueDays: 4,
    visual: "conveyor",
  },
  {
    id: "EQ-2023-0097",
    name: "Vertical Lift Module",
    model: "VLM 560 / 14",
    location: "Термінал · Львів",
    status: "operational",
    nextMaintenance: "2026-09-02",
    visual: "lift",
  },
];
