/**
 * MODULE 2: LỤC KHÍ HÓA KHÍ TỨ TRỤ (NĂM · THÁNG · NGÀY · GIỜ) & TRA CỨU CAN CHI
 * Đặt cùng thư mục với file chính và nhúng bằng: <script src="luckhi.js"></script>
 */
(function () {
  const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  // Bảng tra Lục Khí hóa khí theo từng Địa Chi (0: Tý .. 11: Hợi)
  // Tý(0) -> Tỵ(5): nửa cung Dương; Ngọ(6) -> Hợi(11): nửa cung Âm
  const LUC_KHI_MAP = [
    { chi: "Tý",   cap: "Tý – Ngọ",   khi: "Hỏa",  so: 9, quai: "Ly",   kyHieu: "☲", cucTinh: "Dương (Tý→Tỵ)" },
    { chi: "Sửu",  cap: "Sửu – Mùi",  khi: "Thổ",  so: 8, quai: "Cấn",  kyHieu: "☶", cucTinh: "Dương (Tý→Tỵ)" },
    { chi: "Dần",  cap: "Dần – Thân", khi: "Mộc",  so: 3, quai: "Chấn", kyHieu: "☳", cucTinh: "Dương (Tý→Tỵ)" },
    { chi: "Mão",  cap: "Mão – Dậu",  khi: "Kim",  so: 7, quai: "Đoài", kyHieu: "☱", cucTinh: "Dương (Tý→Tỵ)" },
    { chi: "Thìn", cap: "Thìn – Tuất",khi: "Thủy", so: 1, quai: "Khảm", kyHieu: "☵", cucTinh: "Dương (Tý→Tỵ)" },
    { chi: "Tỵ",   cap: "Tỵ – Hợi",   khi: "Mộc",  so: 4, quai: "Tốn",  kyHieu: "☴", cucTinh: "Dương (Tý→Tỵ)" },
    { chi: "Ngọ",  cap: "Tý – Ngọ",   khi: "Hỏa",  so: 9, quai: "Ly",   kyHieu: "☲", cucTinh: "Âm (Ngọ→Hợi)" },
    { chi: "Mùi",  cap: "Sửu – Mùi",  khi: "Thổ",  so: 2, quai: "Khôn", kyHieu: "☷", cucTinh: "Âm (Ngọ→Hợi)" },
    { chi: "Thân", cap: "Dần – Thân", khi: "Mộc",  so: 3, quai: "Chấn", kyHieu: "☳", cucTinh: "Âm (Ngọ→Hợi)" },
    { chi: "Dậu",  cap: "Mão – Dậu",  khi: "Kim",  so: 7, quai: "Đoài", kyHieu: "☱", cucTinh: "Âm (Ngọ→Hợi)" },
    { chi: "Tuất", cap: "Thìn – Tuất",khi: "Thủy", so: 1, quai: "Khảm", kyHieu: "☵", cucTinh: "Âm (Ngọ→Hợi)" },
    { chi: "Hợi",  cap: "Tỵ – Hợi",   khi: "Mộc",  so: 4, quai: "Tốn",  kyHieu: "☴", cucTinh: "Âm (Ngọ→Hợi)" }
  ];

  /**
   * Tính Lục Khí hóa khí từ Địa Chi (chiIdx: 0..11) và Thiên Can tùy chọn (canIdx: 0..9)
   */
  function tinhLucKhi(chiIdx, canIdx) {
    const info = LUC_KHI_MAP[chiIdx];
    const hasCan = (typeof canIdx === "number" && canIdx >= 0 && canIdx <= 9);
    const canChiText = hasCan ? `${CAN_LIST[canIdx]} ${CHI_LIST[chiIdx]}` : CHI_LIST[chiIdx];
    const isSuuMui = (chiIdx === 1 || chiIdx === 7);

    return {
      canChi: canChiText,
      chi: info.chi,
      cap: info.cap,
      khi: info.khi,
      so: info.so,
      quai: info.quai,
      kyHieu: info.kyHieu,
      cucTinh: info.cucTinh,
      isSuuMui
    };
  }

  function ensureContainer() {
    let slot = document.getElementById("slot-luckhi") || document.getElementById("slot-mod-2");
    if (!slot) {
      const parent = document.getElementById("modulesWrapper") || document.querySelector("main") || document.body;
      slot = document.createElement("div");
      slot.id = "slot-luckhi";
      slot.className = "card";
      parent.appendChild(slot);
    }
    slot.style.borderStyle = "solid";
    slot.style.borderColor = "rgba(217, 173, 85, 0.35)";
    return slot;
  }

  function renderUI(context) {
    const slot = ensureContainer();

    // Tính Lục Khí cho cả 4 trụ Năm · Tháng · Ngày · Giờ nếu file chính đã tính xong
    let autoHtml = "";
    if (context && context.tuTru) {
      const yRes = tinhLucKhi(context.tuTru.year.chiIdx,  context.tuTru.year.canIdx);
      const mRes = tinhLucKhi(context.tuTru.month.chiIdx, context.tuTru.month.canIdx);
      const dRes = tinhLucKhi(context.tuTru.day.chiIdx,   context.tuTru.day.canIdx);
      const hRes = tinhLucKhi(context.tuTru.hour.chiIdx,  context.tuTru.hour.canIdx);

      // Lưu vào BATTU_CONTEXT để các module tầng sau gọi dùng
      window.BATTU_CONTEXT.lucKhi = { year: yRes, month: mRes, day: dRes, hour: hRes };

      const rows = [
        { tru: "Năm",   res: yRes },
        { tru: "Tháng", res: mRes },
        { tru: "Ngày",  res: dRes },
        { tru: "Giờ",   res: hRes }
      ];

      autoHtml = `
        <table class="pillars" style="margin-top:10px; margin-bottom:14px;">
          <thead>
            <tr>
              <th>Trụ</th>
              <th>Can Chi</th>
              <th>Cặp Địa Chi · Hóa Khí</th>
              <th>Số</th>
              <th>Quái Tượng</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td>${r.tru}</td>
                <td class="canchi"><strong>${r.res.canChi}</strong></td>
                <td style="font-size:12.5px; color:#9b95a3;">
                  ${r.res.cap} → Hóa <strong>${r.res.khi}</strong>
                  ${r.res.isSuuMui ? `<br><span style="color:#d9ad55;">↳ Cung ${r.res.cucTinh}</span>` : ''}
                </td>
                <td class="star">${r.res.so}</td>
                <td class="star-name">${r.res.kyHieu} <strong>${r.res.quai}</strong> (${r.res.khi})</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    } else {
      autoHtml = `
        <div style="font-size:13px; color:#9b95a3; margin:8px 0 14px;">
          Bấm nút tính Tứ Trụ ở trên để tự động lập Lục Khí Năm · Tháng · Ngày · Giờ, hoặc tra cứu nhanh bên dưới:
        </div>
      `;
    }

    // Bộ công cụ tra cứu nhanh Can - Chi (tự lọc Âm/Dương giống module Cung Sinh)
    slot.innerHTML = `
      <div class="result-head">
        <h2>Tầng 3 · Lục Khí Hóa Khí (Theo Địa Chi)</h2>
        <span style="font-size:12px; color:#9b95a3;">Sửu Dương (8 Cấn) · Mùi Âm (2 Khôn)</span>
      </div>

      ${autoHtml}

      <div style="border-top:1px solid rgba(238,231,216,0.14); padding-top:14px; margin-top:6px;">
        <div style="font-size:13px; color:#d9ad55; font-weight:600; margin-bottom:10px;">
          Tra cứu nhanh Lục Khí theo Can – Chi (Tự lọc Âm / Dương)
        </div>
        <div class="row" style="margin-bottom:10px;">
          <div class="field" style="flex:1 1 150px;">
            <label for="lk_can_select">Thiên Can</label>
            <select id="lk_can_select">
              ${CAN_LIST.map((c, idx) => `
                <option value="${idx}">${c} (${idx % 2 === 0 ? "Dương" : "Âm"})</option>
              `).join("")}
            </select>
          </div>
          <div class="field" style="flex:1 1 150px;">
            <label for="lk_chi_select">Địa Chi (Cùng cực tính)</label>
            <select id="lk_chi_select"></select>
          </div>
        </div>
        <div id="lk_manual_output" class="note-box" style="margin-top:8px;"></div>
      </div>
    `;

    const canSelect = document.getElementById("lk_can_select");
    const chiSelect = document.getElementById("lk_chi_select");
    const manualOut = document.getElementById("lk_manual_output");

    function updateChiOptionsAndCalc() {
      const canIdx = parseInt(canSelect.value, 10);
      const isDuong = (canIdx % 2 === 0);

      const prevChi = parseInt(chiSelect.value, 10);
      chiSelect.innerHTML = "";

      CHI_LIST.forEach((chiName, idx) => {
        if ((idx % 2 === 0) === isDuong) {
          const opt = document.createElement("option");
          opt.value = idx;
          opt.textContent = `${chiName} (${isDuong ? "Dương" : "Âm"})`;
          chiSelect.appendChild(opt);
        }
      });

      if (!isNaN(prevChi) && (prevChi % 2 === 0) === isDuong) {
        chiSelect.value = prevChi;
      }

      const chiIdx = parseInt(chiSelect.value, 10);
      const res = tinhLucKhi(chiIdx, canIdx);

      const suuMuiNote = res.isSuuMui
        ? ` Vì <strong>${res.chi}</strong> nằm ở nửa cung <strong>${res.cucTinh}</strong> nên hóa thành <strong>${res.quai} (${res.so})</strong>.`
        : ``;

      manualOut.innerHTML =
        `Trụ <strong>${res.canChi}</strong> xét theo Địa Chi <strong>${res.chi}</strong> (cặp <strong>${res.cap}</strong>) ` +
        `có tính hóa khí <strong>${res.khi}</strong>.${suuMuiNote} ` +
        `⇒ Lục Khí: <strong style="color:#d9ad55; font-size:15px;">${res.so} ${res.kyHieu} ${res.quai} (${res.khi})</strong>.`;
    }

    canSelect.addEventListener("change", updateChiOptionsAndCalc);
    chiSelect.addEventListener("change", updateChiOptionsAndCalc);

    // Khởi tạo mặc định
    updateChiOptionsAndCalc();
  }

  // Xuất hàm toàn cục để các module tầng sau có thể gọi trực tiếp
  window.tinhLucKhi = tinhLucKhi;

  // Lắng nghe dữ liệu từ file chính mỗi khi bấm nút tính toán
  window.addEventListener("battu:updated", function (e) {
    renderUI(e.detail);
  });

  // Hiển thị sẵn khung tra cứu ngay khi tải trang
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      renderUI(window.BATTU_CONTEXT || null);
    });
  } else {
    renderUI(window.BATTU_CONTEXT || null);
  }
})();
