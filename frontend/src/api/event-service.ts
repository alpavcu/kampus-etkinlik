import apiClient from "./client";
import type { CampusEvent, EventPayload } from "../types/campus-event";

export interface EventQueryParams {
  search?: string;
  category?: string;
}

export async function getEvents(
  params?: EventQueryParams
): Promise<CampusEvent[]> {
  const query: Record<string, string> = {};
  if (params?.search && params.search.trim()) {
    query.search = params.search.trim();
  }
  if (params?.category) {
    query.category = params.category;
  }
  const res = await apiClient.get<CampusEvent[]>("/events", { params: query });
  return res.data;
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await apiClient.get<CampusEvent[]>("/events/upcoming");
  return res.data;
}

export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await apiClient.get<CampusEvent>(`/events/${id}`);
  return res.data;
}

export async function createEvent(
  payload: EventPayload
): Promise<CampusEvent> {
  const res = await apiClient.post<CampusEvent>("/events", payload);
  return res.data;
}

export async function updateEvent(
  id: string,
  payload: Partial<EventPayload>
): Promise<CampusEvent> {
  const res = await apiClient.patch<CampusEvent>(`/events/${id}`, payload);
  return res.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`);
}
