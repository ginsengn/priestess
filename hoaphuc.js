/**
 * MODULE 4: CHI HỌA PHÚC (NGŨ HÀNH & ÂM DƯƠNG ĐỊA CHI) & TRA CỨU
 * Xử lý nhánh Thân (Dương Kim): Gợi ý 1 Càn (6) · Gợi ý 2 Đoài (7) (kiêng dùng Càn).
 * Tích hợp nút On/Off thu gọn / mở rộng để quản lý không gian trang.
 * Đặt cùng thư mục với file chính và nhúng bằng: <script src="hoaphuc.js"></script>
 */
(function () {
  const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  // Bảng tra Chi Họa Phúc theo Ngũ hành & Âm Dương của 12 Địa Chi (0: Tý .. 11: Hợi)
  const HOA_PHUC_MAP = [
    { chi: "Tý",   cucTinh: "Dương", hanh: "Thủy", so: 1, quai: "Khảm", kyHieu: "☵", alt: null }, // 0: Dương Thủy -> Khảm
    { chi: "Sửu",  cucTinh: "Âm",    hanh: "Thổ",  so: 2, quai: "Khôn", kyHieu: "☷", alt: null }, // 1: Âm Thổ -> Khôn
    { chi: "Dần",  cucTinh: "Dương", hanh: "Mộc",  so: 3, quai: "Chấn", kyHieu: "☳", alt: null }, // 2: Dương Mộc -> Chấn
    { chi: "Mão",  cucTinh: "Âm",    hanh: "Mộc",  so: 4, quai: "Tốn",  kyHieu: "☴", alt: null }, // 3: Âm Mộc -> Tốn
    { chi: "Thìn", cucTinh: "Dương", hanh: "Thổ",  so: 8, quai: "Cấn",  kyHieu: "☶", alt: null }, // 4: Dương Thổ -> Cấn
    { chi: "Tỵ",   cucTinh: "Âm",    hanh: "Hỏa",  so: 9, quai: "Ly",   kyHieu: "☲", alt: null }, // 5: Âm Hỏa -> Ly
    { chi: "Ngọ",  cucTinh: "Dương", hanh: "Hỏa",  so: 9, quai: "Ly",   kyHieu: "☲", alt: null }, // 6: Dương Hỏa -> Ly
    { chi: "Mùi",  cucTinh: "Âm",    hanh: "Thổ",  so: 2, quai: "Khôn", kyHieu: "☷", alt: null }, // 7: Âm Thổ -> Khôn
    {
      chi: "Thân", cucTinh: "Dương", hanh: "Kim", so: 6, quai: "Càn", kyHieu: "☰",
      alt: { so: 7, quai: "Đoài", kyHieu: "☱", lyDo: "Kiêng dùng Càn (năng lượng đứng đầu 8 quẻ quá mạnh)" }
    }, // 8: Dương Kim -> Gợi ý 1: Càn (6), Gợi ý 2: Đoài (7)
    { chi: "Dậu",  cucTinh: "Âm",    hanh: "Kim",  so: 7, quai: "Đoài", kyHieu: "☱", alt: null }, // 9: Âm Kim -> Đoài
    { chi: "Tuất", cucTinh: "Dương", hanh: "Thổ",  so: 8, quai: "Cấn",  kyHieu: "☶", alt: null }, // 10: Dương Thổ -> Cấn
    { chi: "Hợi",  cucTinh: "Âm",    hanh: "Thủy", so: 1, quai: "Khảm", kyHieu: "☵", alt: null }  // 11: Âm Thủy -> Khảm
  ];

  // Trạng thái On/Off (true = Mở rộng, false = Thu gọn)
  let isExpanded = true;

  /**
   * Tính Chi Họa Phúc từ Địa Chi (chiIdx: 0..11) và Thiên Can tùy chọn (canIdx: 0..9)
   */
  function tinhHoaPhuc(chiIdx, canIdx) {
    const info = HOA_PHUC_MAP[chiIdx];
    const hasCan = (typeof canIdx === "number" && canIdx >= 0 && canIdx <= 9);
    const canChiText = hasCan ? `${CAN_LIST[canIdx]} ${CHI_LIST[chiIdx]}` : CHI_LIST[chiIdx];

    return {
      canChi: canChiText,
      chi: info.chi,
      cucTinh: info.cucTinh,
      hanh: info.hanh,
      so: info.so,
      quai: info.quai,
      kyHieu: info.kyHieu,
      alt: info.alt // Khác null khi chi là Thân (8)
    };
  }

  function ensureContainer() {
    let slot = document.getElementById("slot-hoaphuc") || document.getElementById("slot-mod-4");
    if (!slot) {
      const parent = document.getElementById("modulesWrapper") || document.querySelector("main") || document.body;
      slot = document.createElement("div");
      slot.id = "slot-hoaphuc";
      slot.className = "card";
      parent.appendChild(slot);
    }
    slot.style.borderStyle = "solid";
    slot.style.borderColor = "rgba(217, 173, 85, 0.35)";
    return slot;
  }

  function renderUI(context) {
    const slot = ensureContainer();

    let autoHtml = "";
    let summaryBadge = "Ngũ Hành Âm Dương Địa Chi";
    let hasThanWarning = false;

    if (context && context.tuTru) {
      const yRes = tinhHoaPhuc(context.tuTru.year.chiIdx,  context.tuTru.year.canIdx);
      const mRes = tinhHoaPhuc(context.tuTru.month.chiIdx, context.tuTru.month.canIdx);
      const dRes = tinhHoaPhuc(context.tuTru.day.chiIdx,   context.tuTru.day.canIdx);
      const hRes = tinhHoaPhuc(context.tuTru.hour.chiIdx,  context.tuTru.hour.canIdx);

      // Lưu vào BATTU_CONTEXT để các module tầng sau gọi dùng
      window.BATTU_CONTEXT.hoaPhuc = { year: yRes, month: mRes, day: dRes, hour: hRes };

      const fmtShort = (r) => r.alt ? `${r.quai}/${r.alt.quai}` : r.quai;
      summaryBadge = `${fmtShort(yRes)} · ${fmtShort(mRes)} · ${fmtShort(dRes)} · ${fmtShort(hRes)}`;

      const rows = [
        { tru: "Năm",   res: yRes },
        { tru: "Tháng", res: mRes },
        { tru: "Ngày",  res: dRes },
        { tru: "Giờ",   res: hRes }
      ];

      hasThanWarning = rows.some(r => r.res.alt !== null);

      autoHtml = `
        <table class="pillars" style="margin-top:10px; margin-bottom:14px;">
          <thead>
            <tr>
              <th>Trụ</th>
              <th>Can Chi</th>
              <th>Bản Khí Địa Chi</th>
              <th>Số</th>
              <th>Quái Họa Phúc</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => {
              const isThan = (r.res.alt !== null);
              return `
                <tr>
                  <td>${r.tru}</td>
                  <td class="canchi"><strong>${r.res.canChi}</strong></td>
                  <td style="font-size:12.5px; color:#9b95a3;">
                    ${r.res.chi} (${r.res.cucTinh} ${r.res.hanh})
                    ${isThan ? '<br><span style="color:#ff8f7d;">↳ Nhánh Thân kiêng Càn</span>' : ''}
                  </td>
                  <td class="star">
                    ${isThan ? `${r.res.so} <span style="font-size:14px; color:#9b95a3;">/ ${r.res.alt.so}</span>` : r.res.so}
                  </td>
                  <td class="star-name">
                    ${isThan
                      ? `Gợi ý 1: ${r.res.kyHieu} <strong>${r.res.quai}</strong><br><span style="color:#d9ad55;">Gợi ý 2: ${r.res.alt.kyHieu} <strong>${r.res.alt.quai}</strong> (Khuyên dùng)</span>`
                      : `${r.res.kyHieu} <strong>${r.res.quai}</strong> (${r.res.hanh})`
                    }
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
        ${hasThanWarning ? `
          <div class="ty-warning" style="display:block; margin-top:0; margin-bottom:14px;">
            <strong>⚠️ LƯU Ý NHÁNH ĐỊA CHI THÂN (DƯƠNG KIM):</strong><br>
            Theo nguyên tắc lập quẻ/linh phù, Càn đứng đầu bát quái mang linh lực cực lớn dễ quá tải. Vì vậy trụ có chi <strong>Thân</strong> chia 2 nhánh: <strong>Gợi ý 1 là Càn (6)</strong> theo đúng cực tính Dương Kim, và <strong>Gợi ý 2 là Đoài (7)</strong> để tiết giảm năng lượng khi dụng quái.
          </div>
        ` : ''}
      `;
    } else {
      autoHtml = `
        <div style="font-size:13px; color:#9b95a3; margin:8px 0 14px;">
          Bấm nút tính Tứ Trụ ở trên để tự động lập Chi Họa Phúc Năm · Tháng · Ngày · Giờ, hoặc tra cứu nhanh bên dưới:
        </div>
      `;
    }

    slot.innerHTML = `
      <div class="result-head" style="align-items:center; margin-bottom:0;">
        <div>
          <h2 style="display:inline-block; margin-right:8px;">Module 4 · Chi Họa Phúc (Ngũ Hành Địa Chi)</h2>
          <span style="font-size:12px; color:#9b95a3;">${summaryBadge}</span>
        </div>
        <button type="button" id="hp_toggle_btn" style="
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

      <div id="hp_body_wrapper" style="display: ${isExpanded ? 'block' : 'none'}; margin-top: 10px;">
        ${autoHtml}

        <div style="border-top:1px solid rgba(238,231,216,0.14); padding-top:14px; margin-top:6px;">
          <div style="font-size:13px; color:#d9ad55; font-weight:600; margin-bottom:10px;">
            Tra cứu nhanh Chi Họa Phúc theo Can – Chi (Tự lọc Âm / Dương)
          </div>
          <div class="row" style="margin-bottom:10px;">
            <div class="field" style="flex:1 1 150px;">
              <label for="hp_can_select">Thiên Can</label>
              <select id="hp_can_select">
                ${CAN_LIST.map((c, idx) => `
                  <option value="${idx}">${c} (${idx % 2 === 0 ? "Dương" : "Âm"})</option>
                `).join("")}
              </select>
            </div>
            <div class="field" style="flex:1 1 150px;">
              <label for="hp_chi_select">Địa Chi (Cùng cực tính)</label>
              <select id="hp_chi_select"></select>
            </div>
          </div>
          <div id="hp_manual_output" class="note-box" style="margin-top:8px;"></div>
        </div>
      </div>
    `;

    // Gắn sự kiện On/Off thu gọn / mở rộng
    const toggleBtn = document.getElementById("hp_toggle_btn");
    const bodyWrapper = document.getElementById("hp_body_wrapper");
    toggleBtn.addEventListener("click", function () {
      isExpanded = !isExpanded;
      bodyWrapper.style.display = isExpanded ? "block" : "none";
      toggleBtn.textContent = isExpanded ? "ON · Thu gọn ▲" : "OFF · Mở rộng ▼";
      toggleBtn.style.background = isExpanded ? "rgba(217, 173, 85, 0.16)" : "#11141c";
    });

    // Logic bộ tra cứu nhanh Can - Chi
    const canSelect = document.getElementById("hp_can_select");
    const chiSelect = document.getElementById("hp_chi_select");
    const manualOut = document.getElementById("hp_manual_output");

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
      const res = tinhHoaPhuc(chiIdx, canIdx);

      if (res.alt) {
        manualOut.innerHTML =
          `Trụ <strong>${res.canChi}</strong> có Địa Chi <strong>${res.chi}</strong> thuộc <strong>${res.cucTinh} ${res.hanh}</strong> ⇒ ` +
          `Gợi ý 1: <strong style="color:#d9ad55;">${res.so} ${res.kyHieu} ${res.quai}</strong> · ` +
          `Gợi ý 2: <strong style="color:#ff8f7d;">${res.alt.so} ${res.alt.kyHieu} ${res.alt.quai}</strong> ` +
          `<span style="font-size:12px; color:#9b95a3;">(${res.alt.lyDo})</span>.`;
      } else {
        manualOut.innerHTML =
          `Trụ <strong>${res.canChi}</strong> có Địa Chi <strong>${res.chi}</strong> thuộc <strong>${res.cucTinh} ${res.hanh}</strong> ` +
          `⇒ Chi Họa Phúc: <strong style="color:#d9ad55; font-size:15px;">${res.so} ${res.kyHieu} ${res.quai} (${res.hanh})</strong>.`;
      }
    }

    canSelect.addEventListener("change", updateChiOptionsAndCalc);
    chiSelect.addEventListener("change", updateChiOptionsAndCalc);

    // Khởi tạo mặc định
    updateChiOptionsAndCalc();
  }

  // Xuất hàm toàn cục để các module tầng sau gọi trực tiếp
  window.tinhHoaPhuc = tinhHoaPhuc;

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
