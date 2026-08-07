export interface MockServiceRequest {
  id: string;
  title: string;
  equipmentName: string;
  status: "inProgress" | "new";
  updatedAt: string;
  assigneeInitials: string;
}

export const mockServiceRequests: MockServiceRequest[] = [
  {
    id: "SR-0267",
    title: "Планове ТО сортувальної системи",
    equipmentName: "Sortation System SX-12",
    status: "inProgress",
    updatedAt: "2026-08-07T08:15:00+03:00",
    assigneeInitials: "ОП",
  },
  {
    id: "SR-0265",
    title: "Діагностика приводу конвеєра",
    equipmentName: "Conveyor Line CV-8",
    status: "new",
    updatedAt: "2026-08-06T16:40:00+03:00",
    assigneeInitials: "МК",
  },
];
