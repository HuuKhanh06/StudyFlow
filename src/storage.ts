import { sample, type Data } from "./model.ts";
export interface PlannerStore {
  read(day: string): Data;
  save(data: Data): void;
}
const key = "studyflow.demo.v1";
export const browserStore: PlannerStore = {
  read(day) {
    const raw = localStorage.getItem(key);
    if (!raw) return sample(day);
    const value = JSON.parse(raw);
    if (!Array.isArray(value.courses) || !Array.isArray(value.items))
      throw Error("Invalid planner");
    return value;
  },
  save(data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
};
