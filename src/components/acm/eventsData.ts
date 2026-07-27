export interface ACMEvent {
  title: string;
  date: string;
  type: "hackathon" | "seminar" | "workshop" | "talk" | "other";
  price: string;
  desc: string;
  tags: string[];
  startDate: string;
  endDate?: string;
  year: number;
  venue?: string;
  mode: "online" | "offline";
  images?: string[];
  maxCapacity?: number | null;
  readonly status: "upcoming" | "ongoing" | "past";
}

export const getEventStatus = (event: Omit<ACMEvent, "status">): "upcoming" | "ongoing" | "past" => {
  if (!event.startDate) return "past";
  
  const now = new Date();
  
  const [startYear, startMonth, startDay] = event.startDate.split('-').map(Number);
  const startTime = new Date(startYear, startMonth - 1, startDay).getTime();
  
  let endTime = startTime;
  if (event.endDate) {
    const [endYear, endMonth, endDay] = event.endDate.split('-').map(Number);
    endTime = new Date(endYear, endMonth - 1, endDay).getTime();
  }
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  if (today < startTime) return "upcoming";
  if (today >= startTime && today <= endTime) return "ongoing";
  return "past";
};

export const getEventYear = (event: Omit<ACMEvent, "status"> | ACMEvent): number => {
  if (typeof event.year === 'number' && !isNaN(event.year) && event.year > 0) {
    return event.year;
  }
  if (event.startDate && typeof event.startDate === 'string') {
    const yearStr = event.startDate.split('-')[0];
    const parsed = parseInt(yearStr, 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 2025; // fallback
};

import eventsJson from '../../events.json';

const rawEvents: Omit<ACMEvent, "status">[] = eventsJson as Omit<ACMEvent, "status">[];

export const allEvents: ACMEvent[] = rawEvents.map(event => ({
  ...event,
  year: getEventYear(event),
  get status() { return getEventStatus(event); }
}));

export const getAvailableYears = (events: ACMEvent[]): number[] => {
  const yearsSet = new Set<number>();
  events.forEach(e => {
    const y = getEventYear(e);
    if (y) yearsSet.add(y);
  });
  return Array.from(yearsSet).sort((a, b) => b - a);
};

export interface YearGroup {
  year: number;
  events: ACMEvent[];
}

export const groupEventsByYear = (events: ACMEvent[]): YearGroup[] => {
  const map = new Map<number, ACMEvent[]>();
  
  events.forEach(event => {
    const y = getEventYear(event);
    if (!map.has(y)) {
      map.set(y, []);
    }
    map.get(y)!.push(event);
  });

  const years = Array.from(map.keys()).sort((a, b) => b - a);
  
  return years.map(year => {
    const groupEvents = map.get(year)!;
    // Sort events within year descending by start date
    groupEvents.sort((a, b) => {
      const t1 = a.startDate ? new Date(a.startDate).getTime() : 0;
      const t2 = b.startDate ? new Date(b.startDate).getTime() : 0;
      return t2 - t1;
    });
    return { year, events: groupEvents };
  });
};

