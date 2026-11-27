/**
 * MODULE 1: CUNG SINH TỨ TRỤ (NĂM · THÁNG · NGÀY) & TRA CỨU CAN CHI ÂM/DƯƠNG
 * Đặt cùng thư mục với file chính và nhúng bằng: <script src="cungsinh.js"></script>
 */
(function () {
  const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  // Mã số cung theo Địa Chi trên đồ hình Lạc Thư (dùng cho Tuần Giáp & ngoại lệ Trung Cung 5)
  // Tý:1, Sửu:8, Dần:8, Mão:3, Thìn:4, Tỵ:4, Ngọ:9, Mùi:2, Thân:2, Dậu:7, Tuất:6, Hợi:6
  const CHI_CUNG_SO = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6];

  const QUAI_INFO = {
    1: { ten: "Khảm", hanh: "Thủy", kyHieu: "☵", moTa: "Nhất Khảm (Thủy)" },
    2: { ten: "Khôn", hanh: "Thổ",  kyHieu: "☷", moTa: "Nhị Khôn (Thổ)" },
    3: { ten: "Chấn", hanh: "Mộc",  kyHieu: "☳", moTa: "Tam Chấn (Mộc)" },
    4: { ten: "Tốn",  hanh: "Mộc",  kyHieu: "☴", moTa: "Tứ Tốn (Mộc)" },
    6: { ten: "Càn",  hanh: "Kim",  kyHieu: "☰", moTa: "Lục Càn (Kim)" },
    7: { ten: "Đoài", hanh: "Kim",  kyHieu: "☱", moTa: "Thất Đoài (Kim)" },
    8: { ten: "Cấn",  hanh: "Thổ",  kyHieu: "☶", moTa: "Bát Cấn (Thổ)" },
    9: { ten: "Ly",   hanh: "Hỏa",  kyHieu: "☲", moTa: "Cửu Ly (Hỏa)" }
  };

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  /**
   * Thuật toán tính Cung Sinh chuẩn theo đồ hình & 3 ví dụ trong tài liệu:
   * - canIdx: 0..9 (Giáp..Quý)
   * - chiIdx: 0..11 (Tý..Hợi)
   */
  function tinhCungSinh(canIdx, chiIdx) {
    // 1. Gán Giáp vào chiIdx, đếm nghịch `canIdx` bước để tìm Địa Chi đầu Tuần Giáp
    const tuanGiapChiIdx = mod(chiIdx - canIdx, 12);
    const tuanGiapName = "Giáp " + CHI_LIST[tuanGiapChiIdx];

    // 2. Lấy mã số khởi điểm của Tuần Giáp đó trên đồ hình
    const startNum = CHI_CUNG_SO[tuanGiapChiIdx];

    // 3. Đếm thuận từ startNum qua `canIdx` bước đến đúng cung chiIdx ban đầu
    const rawNum = mod(startNum - 1 + canIdx, 9) + 1;

    // 4. Ngoại lệ Trung Cung (số 5): lấy mã số của chính cung Địa Chi đích trên đồ hình
    let finalNum = rawNum;
    let isTrungCung5 = false;
    if (rawNum === 5) {
      finalNum = CHI_CUNG_SO[chiIdx];
      isTrungCung5 = true;
    }

    return {
      canChi: `${CAN_LIST[canIdx]} ${CHI_LIST[chiIdx]}`,
      tuanGiap: tuanGiapName,
      startNum,
      rawNum,
      isTrungCung5,
      so: finalNum,
      quai: QUAI_INFO[finalNum]
    };
  }

  // Tạo giao diện HTML cho Module Cung Sinh
  function ensureContainer() {
    let slot = document.getElementById("slot-cungsinh") || document.getElementById("slot-mod-1");
    if (!slot) {
      const parent = document.getElementById("modulesWrapper") || document.querySelector("main") || document.body;
      slot = document.createElement("div");
      slot.id = "slot-cungsinh";
      slot.className = "card";
      parent.appendChild(slot);
    }
    slot.style.borderStyle = "solid";
    slot.style.borderColor = "rgba(217, 173, 85, 0.35)";
    return slot;
  }

  function renderUI(context) {
    const slot = ensureContainer();

    // Lấy dữ liệu 3 trụ Năm / Tháng / Ngày từ file chính (nếu đã bấm tính toán)
    let autoHtml = "";
    if (context && context.tuTru) {
      const yRes = tinhCungSinh(context.tuTru.year.canIdx, context.tuTru.year.chiIdx);
      const mRes = tinhCungSinh(context.tuTru.month.canIdx, context.tuTru.month.chiIdx);
      const dRes = tinhCungSinh(context.tuTru.day.canIdx, context.tuTru.day.chiIdx);

      // Lưu kết quả Cung Sinh vào BATTU_CONTEXT để các module tầng sau sử dụng
      window.BATTU_CONTEXT.cungSinh = { year: yRes, month: mRes, day: dRes };

      const rows = [
        { tru: "Năm", res: yRes },
        { tru: "Tháng", res: mRes },
        { tru: "Ngày", res: dRes }
      ];

      autoHtml = `
        <table class="pillars" style="margin-top:10px; margin-bottom:14px;">
          <thead>
            <tr>
              <th>Trụ</th>
              <th>Can Chi</th>
              <th>Tuần Giáp (Khởi)</th>
              <th>Số</th>
              <th>Cung Sinh</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td>${r.tru}</td>
                <td class="canchi"><strong>${r.res.canChi}</strong></td>
                <td style="font-size:12.5px; color:#9b95a3;">
                  ${r.res.tuanGiap} (${r.res.startNum})
                  ${r.res.isTrungCung5 ? '<br><span style="color:#d9ad55;">↳ Gặp 5 đổi về cung gốc</span>' : ''}
                </td>
                <td class="star">${r.res.so}</td>
                <td class="star-name">${r.res.quai.kyHieu} <strong>${r.res.quai.ten}</strong> (${r.res.quai.hanh})</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    } else {
      autoHtml = `
        <div style="font-size:13px; color:#9b95a3; margin:8px 0 14px;">
          Bấm nút tính Tứ Trụ ở trên để tự động lập Cung Sinh Năm · Tháng · Ngày, hoặc tra cứu nhanh bên dưới:
        </div>
      `;
    }

    // Bộ công cụ tra cứu tùy chọn Can - Chi (Dương ra Dương, Âm ra Âm)
    slot.innerHTML = `
      <div class="result-head">
        <h2>Tầng 2 · Cung Sinh (Năm · Tháng · Ngày)</h2>
        <span style="font-size:12px; color:#9b95a3;">Khởi Tuần Giáp → Đếm thuận Lạc Thư</span>
      </div>

      ${autoHtml}

      <div style="border-top:1px solid rgba(238,231,216,0.14); padding-top:14px; margin-top:6px;">
        <div style="font-size:13px; color:#d9ad55; font-weight:600; margin-bottom:10px;">
          Tra cứu nhanh Cung Sinh theo Can – Chi (Tự lọc Âm / Dương)
        </div>
        <div class="row" style="margin-bottom:10px;">
          <div class="field" style="flex:1 1 150px;">
            <label for="cs_can_select">Thiên Can</label>
            <select id="cs_can_select">
              ${CAN_LIST.map((c, idx) => `
                <option value="${idx}">${c} (${idx % 2 === 0 ? "Dương" : "Âm"})</option>
              `).join("")}
            </select>
          </div>
          <div class="field" style="flex:1 1 150px;">
            <label for="cs_chi_select">Địa Chi (Cùng cực tính)</label>
            <select id="cs_chi_select"></select>
          </div>
        </div>
        <div id="cs_manual_output" class="note-box" style="margin-top:8px;"></div>
      </div>
    `;

    const canSelect = document.getElementById("cs_can_select");
    const chiSelect = document.getElementById("cs_chi_select");
    const manualOut = document.getElementById("cs_manual_output");

    function updateChiOptionsAndCalc() {
      const canIdx = parseInt(canSelect.value, 10);
      const isDuong = (canIdx % 2 === 0); // Chẵn: Giáp, Bính, Mậu, Canh, Nhâm (Dương); Lẻ: Âm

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

      // Giữ lại chi đang chọn nếu cùng cực tính, ngược lại mặc định chọn chi đầu tiên hợp lệ
      if (!isNaN(prevChi) && (prevChi % 2 === 0) === isDuong) {
        chiSelect.value = prevChi;
      }

      const chiIdx = parseInt(chiSelect.value, 10);
      const res = tinhCungSinh(canIdx, chiIdx);

      manualOut.innerHTML =
        `Trụ <strong>${res.canChi}</strong> thuộc tuần <strong>${res.tuanGiap}</strong> (khởi số <strong>${res.startNum}</strong>) → ` +
        `đếm thuận tới <strong>${CHI_LIST[chiIdx]}</strong> được số <strong>${res.rawNum}</strong>` +
        `${res.isTrungCung5 ? ` (gặp Trung Cung 5, quy về số cung ${CHI_LIST[chiIdx]} là <strong>${res.so}</strong>)` : ``} ` +
        `⇒ Cung Sinh: <strong style="color:#d9ad55; font-size:15px;">${res.so} ${res.quai.kyHieu} ${res.quai.ten} (${res.quai.hanh})</strong>.`;
    }

    canSelect.addEventListener("change", updateChiOptionsAndCalc);
    chiSelect.addEventListener("change", updateChiOptionsAndCalc);

    // Khởi tạo mặc định (Giáp Tý)
    updateChiOptionsAndCalc();
  }

  // Xuất hàm toàn cục để file chính hoặc các module khác có thể gọi trực tiếp nếu cần
  window.tinhCungSinh = tinhCungSinh;

  // Lắng nghe dữ liệu từ file chính mỗi khi bấm nút tính toán
  window.addEventListener("battu:updated", function (e) {
    renderUI(e.detail);
  });

  // Hiển thị sẵn khung tra cứu ngay khi tải trang (kể cả khi chưa nhập ngày sinh)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      renderUI(window.BATTU_CONTEXT || null);
    });
  } else {
    renderUI(window.BATTU_CONTEXT || null);
  }
})();
