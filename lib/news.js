import { Parser } from "htmlparser2";
export const sources = [
  ["Trường", "https://due.udn.vn/vi-vn/"],
  ["Khoa", "https://due.udn.vn/vi-vn/khoathuongmaidientu"],
  ["Đào tạo", "https://daotao.due.udn.vn/"],
];
export function parseNews(html, [source, base]) {
  const rows = new Map();
  let href = "",
    label = "";
  const parser = new Parser({
    onopentag(tag, a) {
      if (tag === "a") {
        href = a.href || "";
        label = "";
      }
    },
    ontext(t) {
      if (href) label += " " + t;
    },
    onclosetag(tag) {
      if (tag !== "a" || !href) return;
      let u;
      try {
        u = new URL(href, base);
      } catch {
        return;
      } finally {
        href = "";
      }
      if (
        u.origin !== new URL(base).origin ||
        u.username ||
        u.password ||
        !/(chitiet|detail|\/id\/\d+|[?&]id=|\/[^/]{20,}\/?$)/i.test(
          u.pathname + u.search,
        )
      )
        return;
      u.hash = "";
      let title = label
        .replace(/\s+/g, " ")
        .trim()
        .replace(/^\d{1,2}\s*TH\s*\d{1,2}\s*/i, "")
        .replace(/^Sinh viên\s+(?=[A-ZĐ])/u, "");
      if (
        title.length < 16 ||
        title.length > 600 ||
        /tuyển chọn giảng viên|tiến sĩ|cao học|luận án|thạc sĩ|thông cáo báo chí/i.test(
          title,
        )
      )
        return;
      const opportunity =
        /học bổng|thực tập|cuộc thi|tuyển dụng|workshop|hội thảo|trao đổi sinh viên|khởi nghiệp|nghiên cứu khoa học|tình nguyện|hội thao|hackathon|việc làm|data analy|business analy/i.test(
          title,
        );
      if (
        !opportunity &&
        !/học kỳ|học kì|học phí|đăng ký|lịch thi|lịch học|rèn luyện|bảo hiểm|BHYT|chuẩn đầu ra|tín chỉ|sinh viên|tốt nghiệp|đào tạo|học phần|khảo sát|dự thi|thi tập trung/i.test(
          title,
        )
      )
        return;
      if (!rows.has(u.href))
        rows.set(u.href, { source, url: u.href, title, opportunity });
    },
  });
  parser.end(html);
  return [...rows.values()].slice(0, 40);
}
export async function collect(load) {
  const missing = [],
    seen = new Set(),
    items = [];
  const results = await Promise.allSettled(
    sources.map(async (s) => parseNews(await load(s[1]), s)),
  );
  results.forEach((r, i) => {
    if (r.status === "rejected" || !r.value.length) {
      missing.push(sources[i][0]);
      return;
    }
    for (const item of r.value) {
      const key = item.title.toLowerCase();
      if (seen.has(key) || seen.has(item.url)) continue;
      seen.add(key);
      seen.add(item.url);
      items.push(item);
    }
  });
  return { items, missing, at: Date.now() };
}
