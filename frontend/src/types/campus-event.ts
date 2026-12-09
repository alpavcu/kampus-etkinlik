export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
  owner: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventPayload {
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
}
