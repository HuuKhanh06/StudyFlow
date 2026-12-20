import { Project } from "./Project";
import { Files } from "lucide-react";
import { News, type NewsItem } from "./News";
import { Newspaper } from "lucide-react";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  LayoutGrid,
  SquareCheckBig,
  NotebookPen,
  Plus,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
  ArrowRight,
  X,
  Link2,
  Trash2,
  GraduationCap,
  Clock3,
  Pencil,
  PanelLeft,
  RotateCcw,
} from "lucide-react";
import {
  add,
  agenda,
  clock,
  isTask,
  kinds,
  ordered,
  sample,
  updateItem,
  week,
  type Course,
  type Data,
  type Item,
} from "./model.ts";
import { browserStore } from "./storage.ts";
import "./style.css";

const pages = [
  "Tổng quan",
  "Việc cần làm",
  "Học phần",
  "Ghi chú & tài liệu",
  "Tin DUE",
  "Hồ sơ dự án",
];
const icons = [
  LayoutGrid,
  SquareCheckBig,
  GraduationCap,
  NotebookPen,
  Newspaper,
  Files,
];
const palette = ["#436de1", "#9562ce", "#e3893d", "#12a18d", "#db6485"];
const short = (d: string) => d.slice(8, 10) + "/" + d.slice(5, 7);
const status = ["Chưa bắt đầu", "Đang làm", "Hoàn thành"];
const state = (x: Item) => (x.progress === 100 ? 2 : x.progress > 0 ? 1 : 0);
const uid = () => crypto.randomUUID();
let initial: Data,
  problem = "";
try {
  initial = browserStore.read(clock().slice(0, 10));
  browserStore.save(initial);
} catch {
  initial = sample(clock().slice(0, 10));
  problem = "Không đọc hoặc lưu được dữ liệu. Đang xem bản mẫu tạm thời.";
}

function App() {
  const [data, setData] = useState(initial),
    [error, setError] = useState(problem);
  const [now, setNow] = useState(clock()),
    today = now.slice(0, 10);
  const [date, setDate] = useState(today),
    [weekly, setWeekly] = useState(false);
  const [page, setPage] = useState(window.location.hash === "#ba" ? 5 : 0),
    [filter, setFilter] = useState(""),
    [phase, setPhase] = useState("");
  const [menu, setMenu] = useState(false),
    [draft, setDraft] = useState<Item | Course | null>(null);
  useEffect(() => {
    const timer = setInterval(() => {
      const n = clock();
      setDate((d) => (d === today ? n.slice(0, 10) : d));
      setNow(n);
    }, 30000);
    return () => clearInterval(timer);
  }, [today]);
  const { items, courses } = data;
  const find = (id: string) => courses.find((c) => c.id === id);
  const color = (id: string) =>
    id === "due"
      ? "#148474"
      : palette[courses.findIndex((c) => c.id === id) % palette.length];
  const dates = week(date),
    active = find(filter);
  const tasks = items.filter(isTask);
  const filtered = items.filter((x) => !filter || x.course === filter);
  const counts = status.map(
    (_, i) => tasks.filter((t) => state(t) === i).length,
  );
  const pct = tasks.length
    ? Math.round(tasks.reduce((s, x) => s + x.progress, 0) / tasks.length)
    : 0;
  const selected = agenda(tasks, weekly ? dates : [date], now);
  const future = ordered(
    tasks.filter(
      (x) =>
        x.progress < 100 &&
        x.due.slice(0, 10) > (weekly ? dates[6] : date) &&
        x.due > now,
    ),
  ).slice(0, 3);
  function save(next: Data) {
    if (problem) {
      setError(problem);
      return;
    }
    try {
      browserStore.save(next);
      setData(next);
      setDraft(null);
      setError("");
    } catch {
      setError(
        "Không lưu được. Hãy kiểm tra dung lượng trình duyệt và thử lại.",
      );
    }
  }
  function go(p: number, id = "") {
    setMenu(false);
    setPage(p);
    if (p === 5 || window.location.hash === "#ba") window.history.replaceState(null, "", p === 5 ? "#ba" : window.location.pathname + window.location.search);
    setFilter(id);
    setPhase("");
    window.scrollTo(0, 0);
  }
  function create(note = false, news?: NewsItem) {
    if (!courses.length) {
      setDraft({ id: uid(), name: "", code: "" });
      return;
    }
    setDraft({
      id: uid(),
      course: news ? "due" : filter || courses[0].id,
      title: news?.title || "",
      kind: news ? "Tin DUE" : kinds[note ? 6 : 0],
      body: "",
      url: news?.url || "",
      progress: 0,
      due: news ? "" : (page === 0 ? date : today) + "T20:00",
    });
  }
  function list(values: Item[]) {
    if (!values.length) return <p className="empty">Chưa có mục nào.</p>;
    return values.map((x) => {
      const task = isTask(x),
        complete = x.progress === 100,
        late = x.due < now && !complete;
      return (
        <div className="entry" key={x.id}>
          {task && (
            <button
              aria-label={
                complete ? "Mở lại " + x.title : "Hoàn thành " + x.title
              }
              className={"check " + (complete ? "checked" : "")}
              onClick={() =>
                save({
                  ...data,
                  items: updateItem(items, x.id, {
                    progress: complete ? 0 : 100,
                  }),
                })
              }
            >
              {complete && <Check size={14} />}
            </button>
          )}
          <button className="detail" onClick={() => setDraft(x)}>
            <strong className={complete ? "strike" : ""}>{x.title}</strong>
            <small>
              <i style={{ background: color(x.course) }} />
              {find(x.course)?.name || "Toàn trường"} · {x.kind}{" "}
              {state(x) === 1 && "· " + x.progress + "%"}
            </small>
            {!task && x.body && <span>{x.body}</span>}
          </button>
          {task ? (
            <span
              className={"when " + (late ? "late" : complete ? "finished" : "")}
            >
              <Clock3 size={14} />
              {complete
                ? "Đã xong"
                : (late ? "Quá hạn · " : "") +
                  (x.due.startsWith(today) ? "" : short(x.due) + " · ") +
                  x.due.slice(11)}
            </span>
          ) : (
            x.url &&
            /^https?:\/\//i.test(x.url) && (
              <a href={x.url} target="_blank" rel="noreferrer">
                <Link2 size={17} /> Mở
              </a>
            )
          )}
        </div>
      );
    });
  }
  const existing =
    draft &&
    ("title" in draft
      ? items.some((x) => x.id === draft.id)
      : !!find(draft.id));
  const editor = draft && (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={() => setDraft(null)}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if ("title" in draft) {
            if (!draft.title.trim()) return;
            save({
              ...data,
              items: existing
                ? updateItem(items, draft.id, draft)
                : [draft, ...items],
            });
          } else if (draft.code.trim() && draft.name.trim())
            save({
              ...data,
              courses: existing
                ? courses.map((c) => (c.id === draft.id ? draft : c))
                : [...courses, draft],
            });
        }}
      >
        <div className="line">
          <h2>
            {existing ? "Cập nhật" : "Thêm"}{" "}
            {"title" in draft
              ? isTask(draft)
                ? "công việc"
                : "ghi chú hoặc tài liệu"
              : "học phần"}
          </h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => setDraft(null)}
          >
            <X />
          </button>
        </div>
        {"title" in draft ? (
          <>
            <label>
              Tiêu đề
              <input
                required
                pattern=".*\S.*"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              Học phần
              <select
                value={draft.course}
                onChange={(e) => setDraft({ ...draft, course: e.target.value })}
              >
                <option value="due">Toàn trường</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.code}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Phân loại
              <select
                value={draft.kind}
                onChange={(e) => setDraft({ ...draft, kind: e.target.value })}
              >
                {kinds
                  .filter((_, i) => i < 6 === isTask(draft))
                  .map((k) => (
                    <option key={k}>{k}</option>
                  ))}
              </select>
            </label>
            {isTask(draft) && (
              <>
                <label>
                  Hạn hoặc giờ kiểm tra (Việt Nam)
                  <input
                    required
                    type="datetime-local"
                    value={draft.due}
                    onChange={(e) =>
                      setDraft({ ...draft, due: e.target.value })
                    }
                  />
                </label>
                <label>
                  Tiến độ · {draft.progress}%
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={draft.progress}
                    onChange={(e) =>
                      setDraft({ ...draft, progress: Number(e.target.value) })
                    }
                  />
                </label>
              </>
            )}
            <label>
              Nội dung
              <textarea
                rows={3}
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              />
            </label>
            <label>
              Liên kết
              <input
                type="url"
                pattern="https?://.+"
                placeholder="https://"
                value={draft.url}
                onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              />
            </label>
            {/^https?:\/\//i.test(draft.url) && (
              <a target="_blank" rel="noreferrer" href={draft.url}>
                Mở liên kết ↗
              </a>
            )}
          </>
        ) : (
          <>
            <label>
              Tên học phần
              <input
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label>
              Mã lớp
              <input
                required
                value={draft.code}
                onChange={(e) => setDraft({ ...draft, code: e.target.value })}
              />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="line foot">
          {existing && "title" in draft ? (
            <button
              type="button"
              className="danger"
              onClick={() => {
                if (confirm("Xóa mục này?"))
                  save({
                    ...data,
                    items: items.filter((t) => t.id !== draft.id),
                  });
              }}
            >
              <Trash2 /> Xóa
            </button>
          ) : (
            <span />
          )}
          <button className="primary">Lưu thay đổi</button>
        </div>
      </form>
    </dialog>
  );
  const coursePicker = (
    <select
      aria-label="Lọc học phần"
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
    >
      <option value="">Mọi học phần</option>
      <option value="due">Toàn trường</option>
      {courses.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name} · {c.code}
        </option>
      ))}
    </select>
  );
  return (
    <>
      {menu && (
        <button
          className="overlay"
          aria-label="Đóng menu"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={menu ? "open" : ""}>
        <div className="brand">
          <span>
            <BookOpen size={25} />
          </span>
          StudyFlow
        </div>
        {pages.map((p, i) => {
          const Icon = icons[i];
          return (
            <button
              key={p}
              className={page === i ? "active" : ""}
              onClick={() => go(i)}
            >
              <Icon />
              {p}
            </button>
          );
        })}
        <div className="line caption">
          Học phần
          <button
            aria-label="Thêm học phần"
            onClick={() => setDraft({ name: "", id: uid(), code: "" })}
          >
            <Plus />
          </button>
        </div>
        {courses.map((c) => (
          <button
            className={"course " + (active === c ? "active" : "")}
            key={c.id}
            onClick={() => go(2, c.id)}
          >
            <i style={{ background: color(c.id) }} />
            {c.name}
          </button>
        ))}
        <footer>
          <strong>Phiên bản mẫu · 0.2.0</strong>
          <small>Lưu trên trình duyệt này</small>
          <button
            onClick={() => {
              if (
                confirm(
                  "Thay mọi chỉnh sửa trong bản mẫu bằng dữ liệu ban đầu?",
                )
              ) {
                save(sample(today));
                go(0);
                setDate(today);
              }
            }}
          >
            <RotateCcw /> Đặt lại bản mẫu
          </button>
        </footer>
      </aside>
      <main>
        <header className="line">
          <button
            className="hamburger"
            aria-label="Menu"
            onClick={() => setMenu(true)}
          >
            <PanelLeft />
          </button>
          <h1>{pages[page]}</h1>
          {page === 5 ? <button className="link" onClick={() => go(0)}>Tổng quan</button> :
          <button
            className="primary"
            onClick={() =>
              page === 2 && !active
                ? setDraft({ id: uid(), name: "", code: "" })
                : create(page === 3)
            }
          >
            <Plus />
            {page === 2 && !active
              ? "Thêm học phần"
              : page === 3
                ? "Thêm ghi chú"
                : "Thêm việc"}
          </button>
          }
        </header>
        {page === 5 && <Project />}
        {page === 4 && (
          <News
            full={page === 4}
            open={() => go(4)}
            saved={tasks.map((t) => t.url)}
            add={(n) => create(false, n)}
          />
        )}
        {error && <p role="alert">{error}</p>}
        {page === 0 && (
          <>
            <article>
              <div>
                <CalendarDays />{" "}
                {
                  [
                    "Chủ nhật",
                    "Thứ Hai",
                    "Thứ Ba",
                    "Thứ Tư",
                    "Thứ Năm",
                    "Thứ Sáu",
                    "Thứ Bảy",
                  ][new Date(today).getUTCDay()]
                }
                , {today.slice(8)} tháng {today.slice(5, 7)} năm{" "}
                {today.slice(0, 4)}
              </div>
              <h2>Hôm nay học gì?</h2>
              <span>
                Bạn còn{" "}
                <b>
                  {
                    agenda(tasks, [today], now).filter((x) => x.progress < 100)
                      .length
                  }{" "}
                  việc
                </b>{" "}
                cần hoàn thành.
              </span>
            </article>
            <News
              full={false}
              open={() => go(4)}
              saved={tasks.map((t) => t.url)}
              add={(n) => create(false, n)}
            />
            <section>
              <div className="line calendar">
                <h2>
                  Tháng {Number(date.slice(5, 7))}, {date.slice(0, 4)}
                </h2>
                <button
                  aria-label="Tuần trước"
                  onClick={() => setDate(add(date, -7))}
                >
                  <ChevronLeft />
                </button>
                <button
                  aria-label="Tuần sau"
                  onClick={() => setDate(add(date, 7))}
                >
                  <ChevronRight />
                </button>
                <button
                  className="link"
                  onClick={() => {
                    setDate(today);
                    setWeekly(false);
                  }}
                >
                  Hôm nay
                </button>
                <div className="tabs">
                  {["Ngày", "Tuần"].map((n, i) => (
                    <button
                      key={n}
                      className={weekly === !!i ? "on" : ""}
                      onClick={() => setWeekly(!!i)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="week">
                {dates.map((d, i) => (
                  <button
                    key={d}
                    className={weekly ? "active" : d === date ? "chosen" : ""}
                    onClick={() => {
                      setDate(d);
                      setWeekly(false);
                    }}
                  >
                    {i === 6 ? "CN" : "T" + (i + 2)}
                    <b>{d.slice(8)}</b>
                    <i
                      style={{
                        opacity: tasks.some(
                          (t) => t.due.startsWith(d) && t.progress < 100,
                        )
                          ? 1
                          : 0,
                      }}
                    />
                  </button>
                ))}
              </div>
            </section>
            <div className="grid">
              <div>
                <section>
                  <div className="line">
                    <h2>
                      {weekly
                        ? "Việc trong tuần"
                        : date === today
                          ? "Việc hôm nay"
                          : "Việc ngày " + short(date)}{" "}
                      <sup>{selected.length}</sup>
                    </h2>
                    <button className="link" onClick={() => go(1)}>
                      Tất cả <ArrowRight />
                    </button>
                  </div>
                  {list(selected)}
                </section>
                {!!future.length && (
                  <section>
                    <h2>Sắp đến hạn</h2>
                    {list(future)}
                  </section>
                )}
              </div>
              <div>
                <section>
                  <h2>Tiến độ học tập</h2>
                  <div
                    className="ring"
                    style={{
                      background:
                        "conic-gradient(#4166db " + pct + "%,#eef1fa 0)",
                    }}
                  >
                    <div>
                      <b>{pct}%</b>
                      <small>Trung bình</small>
                    </div>
                  </div>
                  {counts.map((n, i) => (
                    <div key={i} className="line stat">
                      <i
                        style={{
                          background: ["#bbc5de", "#eda347", "#4166db"][i],
                        }}
                      />
                      {status[i]}
                      <b>{n}</b>
                    </div>
                  ))}
                </section>
                <section>
                  <div className="line">
                    <h2>Ghi chú</h2>
                    <button
                      className="link"
                      aria-label="Thêm ghi chú"
                      onClick={() => create(true)}
                    >
                      <Plus />
                    </button>
                  </div>
                  {list(items.filter((x) => !isTask(x)).slice(0, 2))}
                </section>
              </div>
            </div>
          </>
        )}
        {(page === 1 || page === 3) && (
          <section>
            <div className="row">
              {coursePicker}
              {page === 1 && (
                <select
                  aria-label="Trạng thái"
                  value={phase}
                  onChange={(e) => setPhase(e.target.value)}
                >
                  <option value="">Mọi trạng thái</option>
                  {status.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              )}
            </div>
            {list(
              page === 1
                ? ordered(
                    filtered.filter(
                      (x) =>
                        isTask(x) && (!phase || status[state(x)] === phase),
                    ),
                  )
                : filtered.filter((x) => !isTask(x)),
            )}
          </section>
        )}
        {page === 2 &&
          (active ? (
            <>
              <section>
                <div className="line">
                  <h2>
                    {active.name} · {active.code}
                  </h2>
                  <button onClick={() => setDraft(active)}>
                    <Pencil /> Sửa
                  </button>
                </div>
                {list(ordered(filtered.filter(isTask)))}
              </section>
              <section>
                <div className="line">
                  <h2>Ghi chú & tài liệu</h2>
                  <button className="link" onClick={() => create(true)}>
                    <Plus />
                    Thêm
                  </button>
                </div>
                {list(filtered.filter((x) => !isTask(x)))}
              </section>
            </>
          ) : (
            courses.map((c) => (
              <section key={c.id}>
                <button className="line full" onClick={() => go(2, c.id)}>
                  <i style={{ background: color(c.id) }} />
                  <strong>
                    {c.name} · {c.code}
                  </strong>
                  <ArrowRight />
                </button>
              </section>
            ))
          ))}
      </main>
      {editor}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
