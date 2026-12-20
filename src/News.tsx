import { useState, useEffect } from "react";
import { RefreshCw, ArrowUpRight, Plus } from "lucide-react";
export type NewsItem = {
  title: string;
  url: string;
  source: string;
  opportunity: boolean;
};
type Feed = { items: NewsItem[]; missing: string[]; at: number };
const sources = [
  ["Trường", "https://due.udn.vn/vi-vn/"],
  ["Khoa", "https://due.udn.vn/vi-vn/khoathuongmaidientu"],
  ["Đào tạo", "https://daotao.due.udn.vn/"],
];
export function News({
  full,
  open,
  add,
  saved,
}: {
  full: boolean;
  open: () => void;
  add: (n: NewsItem) => void;
  saved: string[];
}) {
  const [feed, setFeed] = useState<Feed>(),
    [error, fail] = useState(false),
    [key, reload] = useState(0),
    [busy, loading] = useState(true);
  const [query, search] = useState(""),
    [scope, filter] = useState("");
  const [keywords, setKeywords] = useState(() => {
    try {
      return localStorage.getItem("sf-topics") || "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    const timer = setInterval(() => reload((x) => x + 1), 1800000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    loading(true);
    fetch("/api/news", { signal: controller.signal })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok || !Array.isArray(data.items) || !data.items.length)
          throw Error();
        if (!controller.signal.aborted) {
          setFeed(data);
          fail(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) loading(false);
      });
    return () => controller.abort();
  }, [key]);
  const words = keywords
    .toLowerCase()
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const match = (n: NewsItem) =>
    words.some((w) => n.title.toLowerCase().includes(w));
  const list = (feed?.items || [])
    .filter(
      (n) =>
        (!scope || n.source === scope) &&
        n.title.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => Number(match(b)) - Number(match(a)));
  return (
    <section className="bulletin">
      <div className="line">
        <h2>{full ? "Bảng tin DUE" : "Tin trường & cơ hội"}</h2>
        {full ? (
          <button disabled={busy} onClick={() => reload((x) => x + 1)}>
            <RefreshCw />
            Tải lại
          </button>
        ) : (
          <button className="link" onClick={open}>
            Xem tất cả ↗
          </button>
        )}
      </div>
      <small role="status">
        {busy
          ? "Đang đọc tin công khai…"
          : error
            ? "Chưa tải được tin mới. Hãy mở nguồn DUE bên dưới."
            : null}
        {feed &&
          " " +
            (error ? "Bản cũ" : "Đã kiểm tra") +
            " · " +
            new Date(feed.at).toLocaleString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
            })}
      </small>
      {feed && feed.missing.length > 0 && (
        <small>Chưa lấy được tin phù hợp từ {feed.missing.join(", ")}.</small>
      )}
      {full && (
        <>
          <div className="row">
            <input
              type="search"
              aria-label="Tìm tin"
              placeholder="Tìm theo tiêu đề"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Nguồn tin"
              value={scope}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">Mọi nguồn</option>
              {sources.map(([s]) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <label>
            Ưu tiên từ khóa trong tiêu đề · lưu trên trình duyệt
            <input
              placeholder="Lớp, khóa, học bổng, thực tập"
              value={keywords}
              onChange={(e) => {
                setKeywords(e.target.value);
                try {
                  localStorage.setItem("sf-topics", e.target.value);
                } catch {
                  /* session only */
                }
              }}
            />
          </label>
        </>
      )}
      {feed && (
        <div className="columns">
          {["Tin học vụ", "Cơ hội"].map((name, i) => {
            const group = list.filter((n) => Number(n.opportunity) === i);
            return (
              <div key={name}>
                <h3>{name}</h3>
                {!group.length && <small>Chưa có kết quả phù hợp.</small>}
                {group.slice(0, full ? group.length : 2).map((n) => (
                  <div className="story" key={n.url}>
                    <a href={n.url} target="_blank" rel="noreferrer">
                      {n.title}
                      <ArrowUpRight size={16} />
                    </a>
                    <div className="line">
                      <small>
                        {n.source}
                        {match(n) ? " · Khớp từ khóa" : ""}
                      </small>
                      {saved.includes(n.url) ? (
                        <small>Đã thêm việc</small>
                      ) : (
                        <button onClick={() => add(n)}>
                          <Plus />
                          Thêm việc
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
      <small>
        Tin công khai theo tiêu đề. Kiểm tra đối tượng và hạn trong bài gốc.
      </small>
      <div className="row">
        {sources.map(([s, url]) => (
          <a key={s} href={url} target="_blank" rel="noreferrer">
            {s} ↗
          </a>
        ))}
      </div>
    </section>
  );
}
