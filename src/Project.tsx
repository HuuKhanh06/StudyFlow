import vision from "../docs/BA-01.md?raw";
import needs from "../docs/BA-02.md?raw";
import flows from "../docs/BA-03.md?raw";
import gaps from "../docs/BA-04.md?raw";
import "./project.css";

const stages = [
  ["Tầm nhìn", "Đã soạn", vision],
  ["Yêu cầu", "Đã chốt", needs],
  ["Hiện trạng", "11 quy trình", flows],
  ["Khoảng cách", "Phân tích ban đầu", gaps],
];

export function Project() {
  return <div className="roadmap">
    <article>
      <small>STUDYFLOW · PHÂN TÍCH NGHIỆP VỤ</small>
      <h2>Từ nhu cầu đến quy trình</h2>
      <p>Đã phân tích đến BA-04. Tiếp theo là BA-05, thiết kế quy trình đề xuất.</p>
    </article>
    <section>
      <h2>Hồ sơ theo giai đoạn</h2>
      <p>Các yêu cầu và tiêu chí thử dưới đây chưa phải tính năng đã triển khai.</p>
      {stages.map(([title, status, body], i) =>
        <details key={title}>
          <summary>BA-0{i+1} · {title} <span>{status}</span></summary>
          {body.split("\n").filter(line => line.startsWith("- ") || (i === 0 && line.startsWith("Mở Tổng quan"))).map(line =>
            <p key={line}>{line.replace(/^- /, "")}</p>)}
          <a href={"data:text/markdown;charset=utf-8,"+encodeURIComponent(body)} download={'BA-0'+(i+1)+'.md'}>Tải tài liệu Markdown ↓</a>
        </details>
      )}
    </section>
    <section><h2>Bài thực hành tiếp theo · 45 phút</h2>
    <p>10 phút mô tả bốn trạng thái của nguồn tin. 25 phút vẽ luồng xử lý. 10 phút kiểm tra tình huống một nguồn lỗi nhưng các nguồn khác vẫn có tin.</p></section>
  </div>
}
