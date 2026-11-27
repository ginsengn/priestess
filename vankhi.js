/**
 * MODULE 3: VẬN KHÍ HÓA KHÍ THEO THIÊN CAN (NĂM · THÁNG · NGÀY · GIỜ) & TRA CỨU
 * Tích hợp nút On/Off thu gọn / mở rộng để quản lý không gian trang.
 * Đặt cùng thư mục với file chính và nhúng bằng: <script src="vankhi.js"></script>
 */
(function () {
  const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  // Bảng tra Vận Khí hóa khí theo 10 Thiên Can (0: Giáp .. 9: Quý)
  const VAN_KHI_MAP = [
    { can: "Giáp", cucTinh: "Dương", so: 8, quai: "Cấn",  hanh: "Thổ",  kyHieu: "☶" }, // 0: Giáp -> Cấn
    { can: "Ất",   cucTinh: "Âm",    so: 7, quai: "Đoài", hanh: "Kim",  kyHieu: "☱" }, // 1: Ất -> Đoài
    { can: "Bính", cucTinh: "Dương", so: 1, quai: "Khảm", hanh: "Thủy", kyHieu: "☵" }, // 2: Bính -> Khảm
    { can: "Đinh", cucTinh: "Âm",    so: 4, quai: "Tốn",  hanh: "Mộc",  kyHieu: "☴" }, // 3: Đinh -> Tốn
    { can: "Mậu",  cucTinh: "Dương", so: 9, quai: "Ly",   hanh: "Hỏa",  kyHieu: "☲" }, // 4: Mậu -> Ly
    { can: "Kỷ",   cucTinh: "Âm",    so: 2, quai: "Khôn", hanh: "Thổ",  kyHieu: "☷" }, // 5: Kỷ -> Khôn
    { can: "Canh", cucTinh: "Dương", so: 6, quai: "Càn",  hanh: "Kim",  kyHieu: "☰" }, // 6: Canh -> Càn
    { can: "Tân",  cucTinh: "Âm",    so: 1, quai: "Khảm", hanh: "Thủy", kyHieu: "☵" }, // 7: Tân -> Khảm
    { can: "Nhâm", cucTinh: "Dương", so: 3, quai: "Chấn", hanh: "Mộc",  kyHieu: "☳" }, // 8: Nhâm -> Chấn
    { can: "Quý",  cucTinh: "Âm",    so: 9, quai: "Ly",   hanh: "Hỏa",  kyHieu: "☲" }  // 9: Quý -> Ly
  ];

  // Trạng thái On/Off (true = Mở rộng, false = Thu gọn)
  let isExpanded = true;

  /**
   * Tính Vận Khí hóa khí từ Thiên Can (canIdx: 0..9) và Địa Chi tùy chọn (chiIdx: 0..11)
   */
  function tinhVanKhi(canIdx, chiIdx) {
    const info = VAN_KHI_MAP[canIdx];
    const hasChi = (typeof chiIdx === "number" && chiIdx >= 0 && chiIdx <= 11);
    const canChiText = hasChi ? `${CAN_LIST[canIdx]} ${CHI_LIST[chiIdx]}` : CAN_LIST[canIdx];

    return {
      canChi: canChiText,
      can: info.can,
      cucTinh: info.cucTinh,
      so: info.so,
      quai: info.quai,
      hanh: info.hanh,
      kyHieu: info.kyHieu
    };
  }

  function ensureContainer() {
    let slot = document.getElementById("slot-vankhi") || document.getElementById("slot-mod-3");
    if (!slot) {
      const parent = document.getElementById("modulesWrapper") || document.querySelector("main") || document.body;
      slot = document.createElement("div");
      slot.id = "slot-vankhi";
      slot.className = "card";
      parent.appendChild(slot);
    }
    slot.style.borderStyle = "solid";
    slot.style.borderColor = "rgba(217, 173, 85, 0.35)";
    return slot;
  }

  function renderUI(context) {
    const slot = ensureContainer();

    // Tính Vận Khí cho cả 4 trụ Năm · Tháng · Ngày · Giờ nếu file chính đã tính xong
    let autoHtml = "";
    let summaryBadge = "10 Thiên Can Hóa Khí";

    if (context && context.tuTru) {
      const yRes = tinhVanKhi(context.tuTru.year.canIdx,  context.tuTru.year.chiIdx);
      const mRes = tinhVanKhi(context.tuTru.month.canIdx, context.tuTru.month.chiIdx);
      const dRes = tinhVanKhi(context.tuTru.day.canIdx,   context.tuTru.day.chiIdx);
      const hRes = tinhVanKhi(context.tuTru.hour.canIdx,  context.tuTru.hour.chiIdx);

      // Lưu vào BATTU_CONTEXT để các module tầng sau gọi dùng
      window.BATTU_CONTEXT.vanKhi = { year: yRes, month: mRes, day: dRes, hour: hRes };

      // Tóm tắt nhanh 4 quái trên thanh tiêu đề khi thu gọn
      summaryBadge = `${yRes.quai} · ${mRes.quai} · ${dRes.quai} · ${hRes.quai}`;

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
              <th>Thiên Can Hóa Khí</th>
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
                  Can <strong>${r.res.can}</strong> (${r.res.cucTinh}) → Hóa <strong>${r.res.quai}</strong>
                </td>
                <td class="star">${r.res.so}</td>
                <td class="star-name">${r.res.kyHieu} <strong>${r.res.quai}</strong> (${r.res.hanh})</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    } else {
      autoHtml = `
        <div style="font-size:13px; color:#9b95a3; margin:8px 0 14px;">
          Bấm nút tính Tứ Trụ ở trên để tự động lập Vận Khí Năm · Tháng · Ngày · Giờ, hoặc tra cứu nhanh bên dưới:
        </div>
      `;
    }

    slot.innerHTML = `
      <div class="result-head" style="align-items:center; margin-bottom:0;">
        <div>
          <h2 style="display:inline-block; margin-right:8px;">Module 3 · Vận Khí (Theo Thiên Can)</h2>
          <span style="font-size:12px; color:#9b95a3;">${summaryBadge}</span>
        </div>
        <button type="button" id="vk_toggle_btn" style="
          background: ${isExpanded ? 'rgba(217, 173, 85, 0.16)' : '#11141c'};
          color: #d9ad55;
          border: 1px solid rgba(217, 173, 85, 0.45);
          border-radius: 3px;
          padding: 5px 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          letter-spacing: .03em;
        ">${isExpanded ? 'ON · Thu gọn ▲' : 'OFF · Mở rộng ▼'}</button>
      </div>

      <div id="vk_body_wrapper" style="display: ${isExpanded ? 'block' : 'none'}; margin-top: 10px;">
        ${autoHtml}

        <div style="border-top:1px solid rgba(238,231,216,0.14); padding-top:14px; margin-top:6px;">
          <div style="font-size:13px; color:#d9ad55; font-weight:600; margin-bottom:10px;">
            Tra cứu nhanh Vận Khí theo Can – Chi (Tự lọc Âm / Dương)
          </div>
          <div class="row" style="margin-bottom:10px;">
            <div class="field" style="flex:1 1 150px;">
              <label for="vk_can_select">Thiên Can</label>
              <select id="vk_can_select">
                ${CAN_LIST.map((c, idx) => `
                  <option value="${idx}">${c} (${idx % 2 === 0 ? "Dương" : "Âm"})</option>
                `).join("")}
              </select>
            </div>
            <div class="field" style="flex:1 1 150px;">
              <label for="vk_chi_select">Địa Chi (Cùng cực tính)</label>
              <select id="vk_chi_select"></select>
            </div>
          </div>
          <div id="vk_manual_output" class="note-box" style="margin-top:8px;"></div>
        </div>
      </div>
    `;

    // Gắn sự kiện On/Off thu gọn / mở rộng
    const toggleBtn = document.getElementById("vk_toggle_btn");
    const bodyWrapper = document.getElementById("vk_body_wrapper");
    toggleBtn.addEventListener("click", function () {
      isExpanded = !isExpanded;
      bodyWrapper.style.display = isExpanded ? "block" : "none";
      toggleBtn.textContent = isExpanded ? "ON · Thu gọn ▲" : "OFF · Mở rộng ▼";
      toggleBtn.style.background = isExpanded ? "rgba(217, 173, 85, 0.16)" : "#11141c";
    });

    // Logic bộ tra cứu nhanh Can - Chi
    const canSelect = document.getElementById("vk_can_select");
    const chiSelect = document.getElementById("vk_chi_select");
    const manualOut = document.getElementById("vk_manual_output");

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
      const res = tinhVanKhi(canIdx, chiIdx);

      manualOut.innerHTML =
        `Trụ <strong>${res.canChi}</strong> xét theo Thiên Can <strong>${res.can}</strong> (${res.cucTinh}) ` +
        `⇒ Vận Khí: <strong style="color:#d9ad55; font-size:15px;">${res.so} ${res.kyHieu} ${res.quai} (${res.hanh})</strong>.`;
    }

    canSelect.addEventListener("change", updateChiOptionsAndCalc);
    chiSelect.addEventListener("change", updateChiOptionsAndCalc);

    // Khởi tạo mặc định (Giáp Tý -> Cấn)
    updateChiOptionsAndCalc();
  }

  // Xuất hàm toàn cục để các module tầng sau có thể gọi trực tiếp
  window.tinhVanKhi = tinhVanKhi;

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
