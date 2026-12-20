export type Course = { id: string; name: string; code: string };
export type Item = {
  id: string;
  title: string;
  course: string;
  kind: string;
  due: string;
  progress: number;
  body: string;
  url: string;
};
export type Data = { courses: Course[]; items: Item[] };
export const kinds = [
  "Bài tập cá nhân",
  "Bài tập nhóm",
  "Đồ án",
  "Kiểm tra",
  "Nội dung tuần",
  "Tin DUE",
  "Ghi chú",
  "Tài liệu",
  "Repository",
];
export const isTask = (x: Item) => kinds.slice(0, 6).includes(x.kind);
export const offset = 7 * 3600000;
export function clock(time = Date.now()) {
  return new Date(time + offset).toISOString().slice(0, 16);
}
export function add(day: string, n: number) {
  return new Date(Date.parse(day) + 86400000 * n).toISOString().slice(0, 10);
}
export function week(day: string) {
  const start = add(day, -((new Date(day).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => add(start, i));
}
export function ordered(items: Item[]) {
  return [...items].sort(
    (a, b) =>
      Number(a.progress === 100) - Number(b.progress === 100) ||
      a.due.localeCompare(b.due),
  );
}
export function agenda(items: Item[], days: string[], now: string) {
  const today = now.slice(0, 10);
  return ordered(
    items.filter(
      (x) =>
        isTask(x) &&
        (days.includes(x.due.slice(0, 10)) ||
          (days.includes(today) && x.due < now && x.progress < 100)),
    ),
  );
}
export function updateItem(
  items: Item[],
  id: string,
  patch: Partial<Omit<Item, "id">>,
) {
  return items.map((x) => (x.id === id ? { ...x, ...patch } : x));
}
export function sample(today: string): Data {
  const courses = [
    "Lập trình web",
    "Cơ sở dữ liệu",
    "Kiểm thử phần mềm",
    "Phân tích hệ thống",
    "Ứng dụng di động",
  ].map((name, i) => ({ id: String(i), name, code: "DEMO-0" + (i + 1) }));
  const items = [
    ["Thiết kế giao diện đăng nhập", 0, 0, "16:30", 40, 2],
    ["Hoàn thiện sơ đồ ERD", 1, 0, "20:00", 0, 1],
    ["Viết ca kiểm thử đăng ký", 2, 0, "22:00", 0, 0],
    ["Phác thảo sơ đồ Use Case", 3, 0, "09:00", 100, 0],
    ["Ôn tập truy vấn SQL", 1, 1, "08:30", 20, 3],
    ["Dựng prototype màn hình chính", 4, 2, "17:00", 0, 2],
    ["Báo cáo kiểm thử nhóm", 2, 4, "20:00", 0, 1],
    ["Đọc yêu cầu nghiệp vụ", 3, -1, "11:00", 100, 4],
    ["Tách giao diện thành component", 0, -2, "15:00", 100, 4],
  ] as const;
  return {
    courses,
    items: items.map(([title, c, d, h, progress, k], i) => ({
      id: "t" + i,
      title,
      course: String(c),
      kind: kinds[k],
      progress,
      due: add(today, d) + "T" + h,
      body: "",
      url: "",
    })),
  };
}
