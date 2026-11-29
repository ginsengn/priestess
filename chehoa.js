/**
 * MODULE 5: CHẾ HÓA ĐA TẦNG (BASIC — ĐÃ HIỆU ĐÍNH THEO VÍ DỤ CHUẨN 7 DỮ KIỆN)
 * Quy tắc cốt lõi:
 * - Chủ Thể (Thể) luôn giữ nguyên làm gốc (Thượng quái). Khách Thể (Dụng) là đối tượng biến đổi (Hạ quái).
 * - Dữ kiện 1, 3, 4, 5, 6: Tính & chế hóa thuần theo NGŨ HÀNH (Khách sinh Chủ = Tướng, Đồng hành = Vượng -> Giữ nguyên; Khách khắc Chủ / Chủ sinh Khách -> Biến Khách thành hành sinh cho Chủ).
 * - Dữ kiện 2 (Sinh Cung): Tính & chế hóa theo LỮ TÀI (Biến Khách thành quẻ phối Chủ ra Cát tinh Lữ Tài, ưu tiên thêm ngũ hành sinh Chủ).
 * - Dữ kiện 7 (Cung Phi): Tính & chế hóa theo BÁT SAN (Biến Khách thành quẻ phối Chủ ra Cát tinh Bát San, ưu tiên thêm ngũ hành sinh Chủ).
 */
(function () {
  const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  const QUAI_DATA = {
    1: { so: 1, ten: "Khảm", hanh: "Thủy", kyHieu: "☵", hao: [0, 1, 0], cuc: "duong" },
    2: { so: 2, ten: "Khôn", hanh: "Thổ",  kyHieu: "☷", hao: [0, 0, 0], cuc: "am"    },
    3: { so: 3, ten: "Chấn", hanh: "Mộc",  kyHieu: "☳", hao: [1, 0, 0], cuc: "duong" },
    4: { so: 4, ten: "Tốn",  hanh: "Mộc",  kyHieu: "☴", hao: [0, 1, 1], cuc: "am"    },
    6: { so: 6, ten: "Càn",  hanh: "Kim",  kyHieu: "☰", hao: [1, 1, 1], cuc: "duong" },
    7: { so: 7, ten: "Đoài", hanh: "Kim",  kyHieu: "☱", hao: [1, 1, 0], cuc: "am"    },
    8: { so: 8, ten: "Cấn",  hanh: "Thổ",  kyHieu: "☶", hao: [0, 0, 1], cuc: "duong" },
    9: { so: 9, ten: "Ly",   hanh: "Hỏa",  kyHieu: "☲", hao: [1, 0, 1], cuc: "am"    }
  };

  const HEXAGRAM_64 = {
    "6_6": "Bát Thuần Càn",       "6_7": "Thiên Trạch Lý",     "6_9": "Thiên Hỏa Đồng Nhân", "6_3": "Thiên Lôi Vô Vọng",
    "6_4": "Thiên Phong Cấu",     "6_1": "Thiên Thủy Tụng",    "6_8": "Thiên Sơn Độn",       "6_2": "Thiên Địa Bĩ",
    "7_6": "Trạch Thiên Quải",    "7_7": "Bát Thuần Đoài",     "7_9": "Trạch Hỏa Cách",      "7_3": "Trạch Lôi Tùy",
    "7_4": "Trạch Phong Đại Quá", "7_1": "Trạch Thủy Khốn",    "7_8": "Trạch Sơn Hàm",       "7_2": "Trạch Địa Tụy",
    "9_6": "Hỏa Thiên Đại Hữu",   "9_7": "Hỏa Trạch Khuê",     "9_9": "Bát Thuần Ly",        "9_3": "Hỏa Lôi Phệ Hạp",
    "9_4": "Hỏa Phong Đỉnh",      "9_1": "Hỏa Thủy Vị Tế",     "9_8": "Hỏa Sơn Lữ",         "9_2": "Hỏa Địa Tấn",
    "3_6": "Lôi Thiên Đại Tráng", "3_7": "Lôi Trạch Quy Muội", "3_9": "Lôi Hỏa Phong",       "3_3": "Bát Thuần Chấn",
    "3_4": "Lôi Phong Hằng",      "3_1": "Lôi Thủy Giải",      "3_8": "Lôi Sơn Tiểu Quá",    "3_2": "Lôi Địa Dự",
    "4_6": "Phong Thiên Tiểu Súc","4_7": "Phong Trạch Trung Phu","4_9": "Phong Hỏa Gia Nhân", "4_3": "Phong Lôi Ích",
    "4_4": "Bát Thuần Tốn",       "4_1": "Phong Thủy Hoán",    "4_8": "Phong Sơn Tiệm",      "4_2": "Phong Địa Quan",
    "1_6": "Thủy Thiên Nhu",      "1_7": "Thủy Trạch Tiết",    "1_9": "Thủy Hỏa Ký Tế",      "1_3": "Thủy Lôi Truân",
    "1_4": "Thủy Phong Tỉnh",     "1_1": "Bát Thuần Khảm",     "1_8": "Thủy Sơn Kiển",       "1_2": "Thủy Địa Tỷ",
    "8_6": "Sơn Thiên Đại Súc",   "8_7": "Sơn Trạch Tổn",      "8_9": "Sơn Hỏa Bí",          "8_3": "Sơn Lôi Di",
    "8_4": "Sơn Phong Cổ",        "8_1": "Sơn Thủy Mông",      "8_8": "Bát Thuần Cấn",       "8_2": "Sơn Địa Bác",
    "2_6": "Địa Thiên Thái",      "2_7": "Địa Trạch Lâm",      "2_9": "Địa Hỏa Minh Di",     "2_3": "Địa Lôi Phục",
    "2_4": "Địa Phong Thăng",     "2_1": "Địa Thủy Sư",        "2_8": "Địa Sơn Khiêm",       "2_2": "Bát Thuần Khôn"
  };

  const NAP_AM_60 = [
    { ten: "Hải Trung Kim",   hanh: "Kim"  }, { ten: "Hải Trung Kim",   hanh: "Kim"  },
    { ten: "Lư Trung Hỏa",    hanh: "Hỏa"  }, { ten: "Lư Trung Hỏa",    hanh: "Hỏa"  },
    { ten: "Đại Lâm Mộc",     hanh: "Mộc"  }, { ten: "Đại Lâm Mộc",     hanh: "Mộc"  },
    { ten: "Lộ Bàng Thổ",     hanh: "Thổ"  }, { ten: "Lộ Bàng Thổ",     hanh: "Thổ"  },
    { ten: "Kiếm Phong Kim",  hanh: "Kim"  }, { ten: "Kiếm Phong Kim",  hanh: "Kim"  },
    { ten: "Sơn Đầu Hỏa",     hanh: "Hỏa"  }, { ten: "Sơn Đầu Hỏa",     hanh: "Hỏa"  },
    { ten: "Giản Hạ Thủy",    hanh: "Thủy" }, { ten: "Giản Hạ Thủy",    hanh: "Thủy" },
    { ten: "Thành Đầu Thổ",   hanh: "Thổ"  }, { ten: "Thành Đầu Thổ",   hanh: "Thổ"  },
    { ten: "Bạch Lạp Kim",    hanh: "Kim"  }, { ten: "Bạch Lạp Kim",    hanh: "Kim"  },
    { ten: "Dương Liễu Mộc",  hanh: "Mộc"  }, { ten: "Dương Liễu Mộc",  hanh: "Mộc"  },
    { ten: "Tuyền Trung Thủy",hanh: "Thủy" }, { ten: "Tuyền Trung Thủy",hanh: "Thủy" },
    { ten: "Ốc Thượng Thổ",   hanh: "Thổ"  }, { ten: "Ốc Thượng Thổ",   hanh: "Thổ"  },
    { ten: "Tích Lịch Hỏa",   hanh: "Hỏa"  }, { ten: "Tích Lịch Hỏa",   hanh: "Hỏa"  },
    { ten: "Tùng Bách Mộc",   hanh: "Mộc"  }, { ten: "Tùng Bách Mộc",   hanh: "Mộc"  },
    { ten: "Trường Lưu Thủy", hanh: "Thủy" }, { ten: "Trường Lưu Thủy", hanh: "Thủy" },
    { ten: "Sa Trung Kim",    hanh: "Kim"  }, { ten: "Sa Trung Kim",    hanh: "Kim"  },
    { ten: "Sơn Hạ Hỏa",      hanh: "Hỏa"  }, { ten: "Sơn Hạ Hỏa",      hanh: "Hỏa"  },
    { ten: "Bình Địa Mộc",    hanh: "Mộc"  }, { ten: "Bình Địa Mộc",    hanh: "Mộc"  },
    { ten: "Bích Thượng Thổ", hanh: "Thổ"  }, { ten: "Bích Thượng Thổ", hanh: "Thổ"  },
    { ten: "Kim Bạch Kim",    hanh: "Kim"  }, { ten: "Kim Bạch Kim",    hanh: "Kim"  },
    { ten: "Phúc Đăng Hỏa",   hanh: "Hỏa"  }, { ten: "Phúc Đăng Hỏa",   hanh: "Hỏa"  },
    { ten: "Thiên Hà Thủy",   hanh: "Thủy" }, { ten: "Thiên Hà Thủy",   hanh: "Thủy" },
    { ten: "Đại Trạch Thổ",   hanh: "Thổ"  }, { ten: "Đại Trạch Thổ",   hanh: "Thổ"  },
    { ten: "Thoa Xuyến Kim",  hanh: "Kim"  }, { ten: "Thoa Xuyến Kim",  hanh: "Kim"  },
    { ten: "Tang Đố Mộc",     hanh: "Mộc"  }, { ten: "Tang Đố Mộc",     hanh: "Mộc"  },
    { ten: "Đại Khê Thủy",    hanh: "Thủy" }, { ten: "Đại Khê Thủy",    hanh: "Thủy" },
    { ten: "Sa Trung Thổ",    hanh: "Thổ"  }, { ten: "Sa Trung Thổ",    hanh: "Thổ"  },
    { ten: "Thiên Thượng Hỏa",hanh: "Hỏa"  }, { ten: "Thiên Thượng Hỏa",hanh: "Hỏa"  },
    { ten: "Thạch Lựu Mộc",   hanh: "Mộc"  }, { ten: "Thạch Lựu Mộc",   hanh: "Mộc"  },
    { ten: "Đại Hải Thủy",    hanh: "Thủy" }, { ten: "Đại Hải Thủy",    hanh: "Thủy" }
  ];

  // Quẻ đơn Nền tảng Tiên Thiên ứng với Thiên Can (Khớp ví dụ sách: Giáp -> Chấn, Quý -> Khảm)
  const CAN_TIEN_THIEN_QUAI = [3, 4, 9, 9, 8, 2, 6, 7, 1, 1];

  const HANH_SINH = { "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim", "Kim": "Thủy", "Thủy": "Mộc" };
  const HANH_DUOC_SINH = { "Hỏa": "Mộc", "Thổ": "Hỏa", "Kim": "Thổ", "Thủy": "Kim", "Mộc": "Thủy" };
  const HANH_KHAC = { "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc" };

  // Quy đổi Ngũ hành -> Quẻ đơn (Theo đúng ví dụ trong sách: Hỏa->Ly, Mộc->Tốn/Chấn, Kim->Đoài để tránh Càn quá cương, Thổ->Cấn/Khôn, Thủy->Khảm)
  const HANH_TO_QUAI_BO = {
    "Kim":  7, // Đoài (Theo ví dụ Dữ kiện 3 trong sách: biến Khôn thành Đoài để sinh Khảm, kiêng Càn năng lượng quá mạnh)
    "Thủy": 1, // Khảm
    "Mộc":  4, // Tốn (hoặc 3 Chấn)
    "Hỏa":  9, // Ly
    "Thổ":  8  // Cấn (hoặc 2 Khôn)
  };

  let isExpanded = true;
  let selectedLayerIdx = 0;

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function getSexagenaryIndex(canIdx, chiIdx) {
    for (let i = 0; i < 60; i++) {
      if (i % 10 === canIdx && i % 12 === chiIdx) return i;
    }
    return 0;
  }

  function normalizeCungPhiSo(rawSo, options) {
    if (rawSo !== 5) return rawSo;
    const { isMenhChuBatTu, gender, chiIdx } = options;
    if (isMenhChuBatTu) {
      return gender === "nu" ? 8 : 2;
    } else {
      if (gender === "nam") return 2;
      if (gender === "nu") return 8;
      return (chiIdx % 2 === 0) ? 2 : 8;
    }
  }

  function formatHexagram(thuongSo, haSo) {
    const t = QUAI_DATA[thuongSo];
    const h = QUAI_DATA[haSo];
    const name64 = HEXAGRAM_64[`${thuongSo}_${haSo}`] || `${t.ten} / ${h.ten}`;
    return {
      thuong: t,
      ha: h,
      shortText: `${t.kyHieu} ${t.ten} / ${h.kyHieu} ${h.ten}`,
      name64
    };
  }

  /**
   * ĐỐI CHIẾU BÁT SAN & LỮ TÀI (Dựa theo bảng biến hào 1=Thượng, 2=Trung, 3=Sơ)
   */
  function phoiBatSanVaLuTai(q1So, q2So) {
    const h1 = QUAI_DATA[q1So].hao;
    const h2 = QUAI_DATA[q2So].hao;
    const b1 = (h1[2] !== h2[2]) ? "1" : "";
    const b2 = (h1[1] !== h2[1]) ? "2" : "";
    const b3 = (h1[0] !== h2[0]) ? "3" : "";
    const key = b1 + b2 + b3;

    const TABLE = {
      "":    { bienHao: "Ba hào không biến", batSan: "Phục Vị",    luTai: "Phục Vị" },
      "1":   { bienHao: "Biến hào 1",        batSan: "Sinh Khí",   luTai: "Sinh Khí" },
      "12":  { bienHao: "Biến hào 1. 2",     batSan: "Ngũ Quỷ",    luTai: "Thiên Y" },
      "123": { bienHao: "Biến hào 1. 2. 3",  batSan: "Phúc Đức",   luTai: "Họa Hại" },
      "13":  { bienHao: "Biến hào 1. 3",     batSan: "Lục Sát",    luTai: "Lục Sát" },
      "3":   { bienHao: "Biến hào 3",        batSan: "Họa Hại",    luTai: "Ngũ Quỷ" },
      "23":  { bienHao: "Biến hào 2. 3",     batSan: "Thiên Y",    luTai: "Phúc Đức" },
      "2":   { bienHao: "Biến hào 2",        batSan: "Tuyệt Mệnh", luTai: "Phá Quân (Tuyệt Mệnh)" }
    };
    return TABLE[key];
  }

  /**
   * LOGIC CHẾ HÓA ĐÃ HIỆU ĐÍNH THEO VÍ DỤ CHUẨN TRONG SÁCH:
   * - Chủ Thể (qChuSo) LUÔN GIỮ NGUYÊN làm Thượng Quái.
   * - Khách Thể (qKhachSo) là Hạ Quái:
   *   + Nếu đã Tốt (Cát): KHÔNG CẦN CHẾ -> Giữ nguyên cặp Chủ Thể (Thượng) / Khách Thể (Hạ).
   *   + Nếu Xấu (Bất lợi): BIẾN KHÁCH THỂ thành quẻ đơn phù trợ Chủ Thể -> Xuất cặp Chủ Thể (Thượng) / Quẻ Khách Đã Biến (Hạ).
   */
  function giaiCheHoaChuan(qChuSo, qKhachSo, heThong, isKhachNu) {
    const qChu = QUAI_DATA[qChuSo];
    const qKhach = QUAI_DATA[qKhachSo];
    const hChu = qChu.hanh;
    const hKhach = qKhach.hanh;
    const phoi = phoiBatSanVaLuTai(qChuSo, qKhachSo);

    // A. HỆ NGŨ HÀNH (Dữ kiện 1 Mạng, 3 Hóa Khí, 4 Vận Khí, 5 Họa Phúc, 6 Thiên Can)
    if (heThong === "nguhanh") {
      // 1. Khách sinh Chủ -> TƯỚNG (Tốt, không cần chế)
      if (HANH_SINH[hKhach] === hChu) {
        const hex = formatHexagram(qChuSo, qKhachSo);
        return {
          isCat: true,
          needChe: false,
          tinhTrang: `Tướng (${hKhach} sinh ${hChu})`,
          chiTietNguHanh: `Khách (${qKhach.ten} - ${hKhach}) sinh trợ cho Chủ Thể (${qChu.ten} - ${hChu}). Khí thuận, ổn thỏa, không cần chế hóa.`,
          quaiGocHex: hex,
          quaiHoaGiaiHex: hex,
          quaiKhachMoi: qKhach
        };
      }
      // 2. Đồng hành -> VƯỢNG (Tốt, không cần chế)
      if (hChu === hKhach) {
        const hex = formatHexagram(qChuSo, qKhachSo);
        return {
          isCat: true,
          needChe: false,
          tinhTrang: `Vượng (${hChu} – ${hKhach})`,
          chiTietNguHanh: `Chủ Thể (${qChu.ten}) và Khách Thể (${qKhach.ten}) đồng hành ${hChu}, tạo thế vượng khí tương trợ, không cần chế hóa.`,
          quaiGocHex: hex,
          quaiHoaGiaiHex: hex,
          quaiKhachMoi: qKhach
        };
      }

      // 3. Các trường hợp bất lợi cho Chủ Thể:
      // - Khách khắc Chủ (Khắc - Tuyệt)
      // - Chủ sinh Khách (Hao tiết)
      // - Chủ khắc Khách (Khắc xuất lao lực)
      let tinhTrangXau = "";
      if (HANH_KHAC[hKhach] === hChu) tinhTrangXau = `Khắc - Tuyệt (${hKhach} khắc ${hChu})`;
      else if (HANH_SINH[hChu] === hKhach) tinhTrangXau = `Tiết Khí (${hChu} sinh ${hKhach})`;
      else tinhTrangXau = `Khắc Xuất (${hChu} khắc ${hKhach})`;

      // Bổ cho Chủ Thể: Biến Khách Thể thành hành sinh cho Chủ Thể
      const hSinhChu = HANH_DUOC_SINH[hChu];
      let qMoiSo = HANH_TO_QUAI_BO[hSinhChu];
      // Nếu cần Thổ: ưu tiên Khôn (2) nếu Khách là Nữ, hoặc Cấn (8)
      if (hSinhChu === "Thổ") qMoiSo = isKhachNu ? 2 : 8;
      if (hSinhChu === "Mộc") qMoiSo = isKhachNu ? 4 : 3;

      const qMoi = QUAI_DATA[qMoiSo];
      const hexGoc = formatHexagram(qChuSo, qKhachSo);
      const hexChe = formatHexagram(qChuSo, qMoiSo);

      return {
        isCat: false,
        needChe: true,
        tinhTrang: tinhTrangXau,
        chiTietNguHanh: `Bất lợi cho Chủ Thể (${qChu.ten} - ${hChu}). Giữ nguyên Chủ Thể (${qChu.ten}), biến Khách Thể (${qKhach.ten} - ${hKhach}) thành ${qMoi.ten} (${qMoi.hanh}) để sinh trợ Bổ Thể cho ${qChu.ten}.`,
        quaiGocHex: hexGoc,
        quaiHoaGiaiHex: hexChe,
        quaiKhachMoi: qMoi
      };
    }

    // B. HỆ LỮ TÀI (Dữ kiện 2: Sinh Cung) & HỆ BÁT SAN (Dữ kiện 7: Cung Phi)
    const isLuTai = (heThong === "lutai");
    const stateName = isLuTai ? phoi.luTai : phoi.batSan;
    const catList = ["Sinh Khí", "Phúc Đức", "Thiên Y", "Phục Vị"];
    const isCat = catList.some(c => stateName.includes(c));

    if (isCat) {
      const hex = formatHexagram(qChuSo, qKhachSo);
      return {
        isCat: true,
        needChe: false,
        tinhTrang: `${stateName}`,
        chiTietNguHanh: `Phối theo ${isLuTai ? 'Lữ Tài' : 'Bát San'} đạt cung Cát (${stateName} · ${phoi.bienHao}), không cần chế hóa.`,
        quaiGocHex: hex,
        quaiHoaGiaiHex: hex,
        quaiKhachMoi: qKhach
      };
    }

    // Gặp Hung tinh (Ngũ Quỷ, Lục Sát, Họa Hại, Tuyệt Mệnh/Phá Quân):
    // Xác định cung chế hóa ưu tiên theo quy tắc sách:
    // - Ngũ Quỷ -> Sinh Khí chế
    // - Lục Sát -> Phúc Đức (Diên Niên) hoặc Sinh Khí chế
    // - Tuyệt Mệnh / Phá Quân -> Thiên Y chế
    // - Họa Hại -> Sinh Khí / Thiên Y / Phúc Đức chế
    let targetPriority = ["Sinh Khí", "Thiên Y", "Phúc Đức"];
    if (stateName.includes("Ngũ Quỷ")) targetPriority = ["Sinh Khí", "Thiên Y", "Phúc Đức"];
    else if (stateName.includes("Lục Sát")) targetPriority = ["Phúc Đức", "Sinh Khí", "Thiên Y"];
    else if (stateName.includes("Tuyệt Mệnh") || stateName.includes("Phá Quân")) targetPriority = ["Thiên Y", "Sinh Khí", "Phúc Đức"];

    // Tìm tất cả các quẻ đơn biến đổi Khách Thể cho ra cung Cát
    const allQuai = [1, 2, 3, 4, 6, 7, 8, 9];
    const candidates = [];
    for (const candSo of allQuai) {
      const pTest = phoiBatSanVaLuTai(qChuSo, candSo);
      const stTest = isLuTai ? pTest.luTai : pTest.batSan;
      if (["Sinh Khí", "Thiên Y", "Phúc Đức"].some(c => stTest.includes(c))) {
        const qCand = QUAI_DATA[candSo];
        const isSinhChu = (HANH_SINH[qCand.hanh] === hChu); // Điểm cộng vàng: Vừa được cung Cát vừa sinh cho Chủ Thể!
        const isDongHanh = (qCand.hanh === hChu);
        const prioIdx = targetPriority.findIndex(t => stTest.includes(t));
        // Chấm điểm ưu tiên: ưu tiên Sinh cho Chủ Thể (+100), sau đó đến đúng cung chế hóa (+30..10), tránh Càn nếu khách là nữ
        let score = (isSinhChu ? 100 : (isDongHanh ? 40 : 0)) + (prioIdx >= 0 ? (3 - prioIdx) * 15 : 5);
        if (isKhachNu && candSo === 6) score -= 20; // Kiêng dùng Càn quá cương cho nữ
        candidates.push({ candSo, qCand, stTest, isSinhChu, score });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    const hexGoc = formatHexagram(qChuSo, qKhachSo);
    const hexChe = formatHexagram(qChuSo, best.candSo);

    return {
      isCat: false,
      needChe: true,
      tinhTrang: `${stateName}`,
      chiTietNguHanh: `Gặp hung tinh ${stateName} (${phoi.bienHao}). Giữ nguyên Chủ Thể (${qChu.ten}), biến Khách Thể (${qKhach.ten}) thành ${best.qCand.ten} (${best.qCand.hanh}) để phối ra ${best.stTest}${best.isSinhChu ? ` (đồng thời ${best.qCand.hanh} sinh ${hChu} bổ thêm cho Chủ Thể)` : ''}.`,
      quaiGocHex: hexGoc,
      quaiHoaGiaiHex: hexChe,
      quaiKhachMoi: best.qCand,
      cungSauChe: best.stTest
    };
  }

  /**
   * TÍNH ĐẦY ĐỦ 7 DỮ KIỆN CỦA 1 TRỤ
   */
  function buildPillar7Layers(canIdx, chiIdx, rawPhiCungSo, options) {
    const sexIdx = getSexagenaryIndex(canIdx, chiIdx);
    const napAm = NAP_AM_60[sexIdx];

    // 1. Mạng (Nạp âm) -> Quy đổi ra quẻ đơn đại diện của ngũ hành nạp âm
    const NAP_AM_QUAI = { "Hỏa": 9, "Mộc": 4, "Thủy": 1, "Thổ": 8, "Kim": 7 };
    const menhQuaiSo = NAP_AM_QUAI[napAm.hanh];

    // 2. Sinh Cung (gọi từ cungsinh.js)
    const cs = typeof window.tinhCungSinh === "function"
      ? window.tinhCungSinh(canIdx, chiIdx)
      : { so: 1 };

    // 3. Khí / Lục Khí (gọi từ luckhi.js)
    const lk = typeof window.tinhLucKhi === "function"
      ? window.tinhLucKhi(chiIdx, canIdx)
      : { so: 1, khi: "Thủy" };

    // 4. Vận Khí (gọi từ vankhi.js)
    const vk = typeof window.tinhVanKhi === "function"
      ? window.tinhVanKhi(canIdx, chiIdx)
      : { so: 1 };

    // 5. Chi / Họa Phúc (gọi từ hoaphuc.js)
    const hp = typeof window.tinhHoaPhuc === "function"
      ? window.tinhHoaPhuc(chiIdx, canIdx)
      : { so: 1 };

    // 6. Can / Nền tảng Tiên Thiên
    const tienThienSo = CAN_TIEN_THIEN_QUAI[canIdx];

    // 7. Phi Cung - Môi trường
    const phiCungSo = normalizeCungPhiSo(rawPhiCungSo, { ...options, chiIdx });

    return {
      canChi: `${CAN_LIST[canIdx]} ${CHI_LIST[chiIdx]}`,
      napAm,
      layers: [
        { id: "menh",      ten: "1. Mạng: Mệnh, Huynh",       he: "nguhanh", quaiSo: menhQuaiSo,  ghiChu: napAm.ten },
        { id: "sinh",      ten: "2. Sinh cung: Thê, Tử, Bạn", he: "lutai",   quaiSo: cs.so,       ghiChu: `Tuần ${cs.tuanGiap || ''}` },
        { id: "hoakhi",    ten: "3. Khí: Tài, Điền",          he: "nguhanh", quaiSo: lk.so,       ghiChu: `Khí ${lk.khi}` },
        { id: "vankhi",    ten: "4. Vận: Quan, Nô",           he: "nguhanh", quaiSo: vk.so,       ghiChu: `Can ${CAN_LIST[canIdx]}` },
        { id: "hoaphuc",   ten: "5. Chi: Phúc, Họa",          he: "nguhanh", quaiSo: hp.so,       ghiChu: `Chi ${CHI_LIST[chiIdx]}` },
        { id: "tienthien", ten: "6. Can: Phụ mẫu, Di",        he: "nguhanh", quaiSo: tienThienSo, ghiChu: `Can ${CAN_LIST[canIdx]}` },
        { id: "cungphi",   ten: "7. Phi cung: Môi trường",    he: "batsan",  quaiSo: phiCungSo,   ghiChu: `Cung ${phiCungSo}` }
      ]
    };
  }

  function calcQuickPillarFromDate(dateStr, chiIdx, genderForObj) {
    const dm = (dateStr || "").trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!dm) return null;
    const dd = parseInt(dm[1], 10), mm = parseInt(dm[2], 10), yy = parseInt(dm[3], 10);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;

    const a = Math.floor((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    const jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    const dIdx = mod(jd + 49, 60);
    const dayCan = dIdx % 10;
    const dayChi = dIdx % 12;

    const tuTruYear = (mm < 2 || (mm === 2 && dd < 4)) ? yy - 1 : yy;
    const yearCan = mod(tuTruYear - 4, 10);
    const yearChi = mod(tuTruYear - 4, 12);

    const monthStarts = [5, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];
    let monthNum = mm - 1;
    if (dd >= monthStarts[mm - 1]) monthNum = mm;
    if (monthNum <= 0) monthNum += 12;
    monthNum = mod(monthNum - 2, 12) + 1;

    const monthStartCan = mod((yearCan % 5) * 2 + 2, 10);
    const monthCan = mod(monthStartCan + (monthNum - 1), 10);
    const monthChi = mod(2 + (monthNum - 1), 12);

    const hourStartCan = (dayCan % 5) * 2;
    const hourCan = mod(hourStartCan + chiIdx, 10);

    let yearPhi = mod(7 - (tuTruYear - 1984), 9) || 9;
    if (genderForObj === "nam" || genderForObj === "nu") {
      let s = mod(tuTruYear, 100);
      while (s > 9) s = String(s).split("").reduce((acc, v) => acc + parseInt(v, 10), 0);
      if (s === 0) s = 9;
      if (tuTruYear >= 2000) {
        yearPhi = genderForObj === "nam" ? (9 - s <= 0 ? 9 - s + 9 : 9 - s) : (6 + s > 9 ? 6 + s - 9 : 6 + s);
      } else {
        yearPhi = genderForObj === "nam" ? (10 - s <= 0 ? 10 - s + 9 : 10 - s) : (5 + s > 9 ? 5 + s - 9 : 5 + s);
      }
      if (yearPhi === 5) yearPhi = genderForObj === "nam" ? 2 : 8;
    }

    const grpYear = [0,6,3,9].includes(yearChi) ? 1 : ([2,8,5,11].includes(yearChi) ? 2 : 3);
    const mBase = grpYear === 1 ? 8 : (grpYear === 2 ? 5 : 2);
    const monthPhi = mod(mBase - 1 - (monthNum - 1), 9) + 1;

    const isAmDon = (mm > 6 || (mm === 6 && dd >= 21)) && (mm < 12 || (mm === 12 && dd < 22));
    let dBase = 1;
    if (!isAmDon) {
      if (mm === 12 || mm === 1 || (mm === 2 && dd < 19)) dBase = 1;
      else if ((mm === 2 && dd >= 19) || mm === 3 || (mm === 4 && dd < 20)) dBase = 7;
      else dBase = 4;
    } else {
      if ((mm === 6 && dd >= 21) || mm === 7 || (mm === 8 && dd < 23)) dBase = 9;
      else if ((mm === 8 && dd >= 23) || mm === 9 || (mm === 10 && dd < 23)) dBase = 3;
      else dBase = 6;
    }
    const dayPhi = !isAmDon ? (mod(dBase - 1 + dIdx, 9) + 1) : (mod(dBase - 1 - dIdx, 9) + 1);

    const grpDay = [0,6,3,9].includes(dayChi) ? 1 : ([2,8,5,11].includes(dayChi) ? 2 : 3);
    const hBase = !isAmDon ? (grpDay === 1 ? 1 : (grpDay === 2 ? 7 : 4)) : (grpDay === 1 ? 9 : (grpDay === 2 ? 3 : 6));
    const hourPhi = !isAmDon ? (mod(hBase - 1 + chiIdx, 9) + 1) : (mod(hBase - 1 - chiIdx, 9) + 1);

    return {
      year:  { canIdx: yearCan,  chiIdx: yearChi,  phi: yearPhi },
      month: { canIdx: monthCan, chiIdx: monthChi, phi: monthPhi },
      day:   { canIdx: dayCan,   chiIdx: dayChi,   phi: dayPhi },
      hour:  { canIdx: hourCan,  chiIdx: chiIdx,   phi: hourPhi }
    };
  }

  function ensureContainer() {
    let slot = document.getElementById("slot-chehoa") || document.getElementById("slot-mod-5");
    if (!slot) {
      const parent = document.getElementById("modulesWrapper") || document.querySelector("main") || document.body;
      slot = document.createElement("div");
      slot.id = "slot-chehoa";
      slot.className = "card";
      parent.appendChild(slot);
    }
    slot.style.borderStyle = "solid";
    slot.style.borderColor = "rgba(217, 173, 85, 0.45)";
    return slot;
  }

  function renderUI(context) {
    const slot = ensureContainer();

    const prevMode = document.getElementById("ch_target_mode")?.value || "lich";
    const prevRole = document.getElementById("ch_role_swap")?.value || "menh_la_chu";
    const prevChuTru = document.getElementById("ch_chu_tru")?.value || "day";
    const prevKhachTru = document.getElementById("ch_khach_tru")?.value || "day";
    const prevDate = document.getElementById("ch_khach_date")?.value || "29.11.2026";
    const prevChi = document.getElementById("ch_khach_chi")?.value || "3";
    const prevKhachGender = document.getElementById("ch_khach_gender")?.value || "none";

    slot.innerHTML = `
      <div class="result-head" style="align-items:center; margin-bottom:0;">
        <div>
          <h2 style="display:inline-block; margin-right:8px;">Module 5 · Chế Hóa Đa Tầng (Hiệu Đính Chuẩn)</h2>
          <span style="font-size:12px; color:#9b95a3;">Bổ Chủ Thể · 7 Dữ Kiện · Quẻ Hóa Giải 64 Quẻ</span>
        </div>
        <button type="button" id="ch_toggle_btn" style="
          background: ${isExpanded ? 'rgba(217, 173, 85, 0.16)' : '#11141c'};
          color: #d9ad55;
          border: 1px solid rgba(217, 173, 85, 0.45);
          border-radius: 3px;
          padding: 5px 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        ">${isExpanded ? 'ON · Thu gọn ▲' : 'OFF · Mở rộng ▼'}</button>
      </div>

      <div id="ch_body_wrapper" style="display: ${isExpanded ? 'block' : 'none'}; margin-top: 12px;">
        
        <div style="background:rgba(17,20,28,0.65); border:1px solid rgba(238,231,216,0.12); border-radius:4px; padding:12px; margin-bottom:14px;">
          <div class="row" style="margin-bottom:10px;">
            <div class="field" style="flex:1 1 210px;">
              <label for="ch_target_mode">Chế độ đối chiếu tương tác</label>
              <select id="ch_target_mode">
                <option value="lich">1. Mệnh Chủ ↔ Thời gian Lịch Biểu (Động thổ / Chọn ngày giờ)</option>
                <option value="nguoiB">2. Mệnh Chủ A ↔ Người B (Hòa hợp vợ chồng / Hợp tác làm ăn)</option>
                <option value="noitai">3. Nội tại Bát Tự Mệnh Chủ (So sánh giữa các trụ)</option>
              </select>
            </div>

            <div class="field" style="flex:1 1 190px;">
              <label for="ch_role_swap">Định vị Chủ Thể (Thể được Bổ)</label>
              <select id="ch_role_swap">
                <option value="menh_la_chu">Mệnh Chủ là Chủ Thể (Khách bổ trợ Chủ)</option>
                <option value="khach_la_chu">Đối tượng B là Chủ Thể (Mệnh Chủ bổ trợ B)</option>
              </select>
            </div>
          </div>

          <div class="row" style="margin-bottom:8px;">
            <div class="field" style="flex:1 1 160px;">
              <label for="ch_chu_tru">Trụ của Mệnh Chủ</label>
              <select id="ch_chu_tru">
                <option value="year">Trụ Năm (Niên)</option>
                <option value="month">Trụ Tháng (Nguyệt)</option>
                <option value="day" selected>Trụ Ngày (Nhật — Chuẩn xem Hôn nhân)</option>
                <option value="hour">Trụ Giờ (Thời)</option>
              </select>
            </div>

            <div class="field" style="flex:1 1 160px;">
              <label for="ch_khach_tru">Trụ của Lịch Biểu / Người B</label>
              <select id="ch_khach_tru">
                <option value="year">Trụ Năm</option>
                <option value="month">Trụ Tháng (Nguyệt — Chuẩn xem Vợ)</option>
                <option value="day" selected>Trụ Ngày</option>
                <option value="hour">Trụ Giờ</option>
              </select>
            </div>
          </div>

          <div id="ch_external_box" class="row" style="margin-bottom:0; margin-top:10px; padding-top:10px; border-top:1px dashed rgba(238,231,216,0.14);">
            <div class="field" style="flex:1 1 130px;">
              <label for="ch_khach_date">Ngày Dương Lịch (dd.mm.yyyy)</label>
              <input type="text" id="ch_khach_date" value="${prevDate}" placeholder="dd.mm.yyyy" maxlength="10">
            </div>
            <div class="field" style="flex:1 1 140px;">
              <label for="ch_khach_chi">Giờ Địa Chi</label>
              <select id="ch_khach_chi">
                ${CHI_LIST.map((c, idx) => `<option value="${idx}" ${String(idx) === prevChi ? 'selected' : ''}>Giờ ${c}</option>`).join("")}
              </select>
            </div>
            <div class="field" id="ch_khach_gender_wrap" style="flex:1 1 140px;">
              <label for="ch_khach_gender">Giới tính Người B</label>
              <select id="ch_khach_gender">
                <option value="none" ${prevKhachGender === 'none' ? 'selected' : ''}>Lịch Biểu (Theo Chi Âm/Dương)</option>
                <option value="nu" ${prevKhachGender === 'nu' ? 'selected' : ''}>Nữ Mệnh (Số 5 → Cấn)</option>
                <option value="nam" ${prevKhachGender === 'nam' ? 'selected' : ''}>Nam Mệnh (Số 5 → Khôn)</option>
              </select>
            </div>
          </div>
        </div>

        <!-- THANH ĐÁNH GIÁ TỶ LỆ CÁT / HUNG TOÀN CẢNH (4 TRỤ & 7 DỮ KIỆN) -->
        <div id="ch_summary_bar" style="margin-bottom:12px;"></div>

        <!-- BẢNG 7 DỮ KIỆN -->
        <div id="ch_matrix_container"></div>

        <!-- CHI TIẾT QUẺ HÓA GIẢI TẦNG ĐANG CHỌN -->
        <div id="ch_detail_container" style="margin-top:14px;"></div>

      </div>
    `;

    document.getElementById("ch_target_mode").value = prevMode;
    document.getElementById("ch_role_swap").value = prevRole;
    document.getElementById("ch_chu_tru").value = prevChuTru;
    document.getElementById("ch_khach_tru").value = prevKhachTru;

    const toggleBtn = document.getElementById("ch_toggle_btn");
    const bodyWrapper = document.getElementById("ch_body_wrapper");
    toggleBtn.addEventListener("click", function () {
      isExpanded = !isExpanded;
      bodyWrapper.style.display = isExpanded ? "block" : "none";
      toggleBtn.textContent = isExpanded ? "ON · Thu gọn ▲" : "OFF · Mở rộng ▼";
      toggleBtn.style.background = isExpanded ? "rgba(217, 173, 85, 0.16)" : "#11141c";
    });

    const kDateInput = document.getElementById("ch_khach_date");
    kDateInput.addEventListener("input", function (e) {
      let v = e.target.value.replace(/\D/g, "").slice(0, 8);
      if (v.length >= 5) v = v.slice(0, 2) + "." + v.slice(2, 4) + "." + v.slice(4);
      else if (v.length >= 3) v = v.slice(0, 2) + "." + v.slice(2);
      e.target.value = v;
      recomputeCheHoa();
    });

    function recomputeCheHoa() {
      const mode = document.getElementById("ch_target_mode").value;
      const roleSwap = document.getElementById("ch_role_swap").value;
      const chuTru = document.getElementById("ch_chu_tru").value;
      const khachTru = document.getElementById("ch_khach_tru").value;
      const extBox = document.getElementById("ch_external_box");
      const genderWrap = document.getElementById("ch_khach_gender_wrap");

      extBox.style.display = (mode === "noitai") ? "none" : "flex";
      if (mode === "lich") {
        document.getElementById("ch_khach_gender").value = "none";
        genderWrap.style.display = "none";
        document.getElementById("ch_role_swap").value = "menh_la_chu";
      } else if (mode === "nguoiB") {
        genderWrap.style.display = "flex";
        if (document.getElementById("ch_khach_gender").value === "none") {
          document.getElementById("ch_khach_gender").value = "nu";
        }
      }

      const summaryEl = document.getElementById("ch_summary_bar");
      const matrixEl = document.getElementById("ch_matrix_container");
      const detailEl = document.getElementById("ch_detail_container");

      if (!context || !context.tuTru) {
        summaryEl.innerHTML = "";
        matrixEl.innerHTML = `<div class="note-box">Vui lòng nhập thông tin <strong>Mệnh Chủ</strong> ở trên và bấm <strong>Khởi Tạo Dữ Liệu Tứ Trụ</strong> để chạy phân tích 7 dữ kiện.</div>`;
        detailEl.innerHTML = "";
        return;
      }

      const menhGender = context.input?.gender || "nam";
      const mPillarRaw = context.tuTru[chuTru];
      const mPhiRaw = chuTru === "year" ? context.cungPhi.yearActive : context.cungPhi[chuTru];
      const menhData = buildPillar7Layers(mPillarRaw.canIdx, mPillarRaw.chiIdx, mPhiRaw, {
        isMenhChuBatTu: true,
        gender: menhGender
      });

      let objData = null;
      let objGender = "none";
      if (mode === "noitai") {
        const kPillarRaw = context.tuTru[khachTru];
        const kPhiRaw = khachTru === "year" ? context.cungPhi.yearActive : context.cungPhi[khachTru];
        objData = buildPillar7Layers(kPillarRaw.canIdx, kPillarRaw.chiIdx, kPhiRaw, {
          isMenhChuBatTu: true,
          gender: menhGender
        });
        objGender = menhGender;
      } else {
        const kDateStr = document.getElementById("ch_khach_date").value;
        const kChiIdx = parseInt(document.getElementById("ch_khach_chi").value, 10);
        objGender = document.getElementById("ch_khach_gender").value;
        const quickSet = calcQuickPillarFromDate(kDateStr, kChiIdx, objGender);

        if (!quickSet) {
          summaryEl.innerHTML = "";
          matrixEl.innerHTML = `<div class="ty-warning" style="display:block;">Ngày đối chiếu chưa đúng định dạng <strong>dd.mm.yyyy</strong>.</div>`;
          detailEl.innerHTML = "";
          return;
        }
        const kp = quickSet[khachTru];
        objData = buildPillar7Layers(kp.canIdx, kp.chiIdx, kp.phi, {
          isMenhChuBatTu: (mode === "nguoiB"),
          gender: objGender
        });
      }

      // Xác định ai là Chủ Thể (Thể) và ai là Khách Thể (Dụng)
      const isMenhChu = (mode === "lich" || roleSwap === "menh_la_chu");
      const chuTheData = isMenhChu ? menhData : objData;
      const khachTheData = isMenhChu ? objData : menhData;
      const isKhachNu = isMenhChu ? (objGender === "nu") : (menhGender === "nu");

      // Tính toán từng tầng trong 7 dữ kiện
      const results7 = chuTheData.layers.map((cLayer, idx) => {
        const kLayer = khachTheData.layers[idx];
        const qChu = QUAI_DATA[cLayer.quaiSo];
        const qKhach = QUAI_DATA[kLayer.quaiSo];
        const giai = giaiCheHoaChuan(cLayer.quaiSo, kLayer.quaiSo, cLayer.he, isKhachNu);

        return {
          idx,
          ten: cLayer.ten,
          he: cLayer.he,
          qChu,
          qKhach,
          giai
        };
      });

      // Tính tỷ lệ Cát / Hung của 7 dữ kiện hiện tại & bức tranh 4 trụ nếu đang xem Lịch Biểu
      const catCount = results7.filter(r => r.giai.isCat).length;
      const catPct = Math.round((catCount / 7) * 100);
      const hungPct = 100 - catPct;

      let fourPillarsOverview = "";
      if (mode === "lich") {
        const kDateStr = document.getElementById("ch_khach_date").value;
        const kChiIdx = parseInt(document.getElementById("ch_khach_chi").value, 10);
        const qSet = calcQuickPillarFromDate(kDateStr, kChiIdx, "none");
        if (qSet) {
          const truKeys = [
            { k: "year", label: "Năm" },
            { k: "month", label: "Tháng" },
            { k: "day", label: "Ngày" },
            { k: "hour", label: "Giờ" }
          ];
          const truScores = truKeys.map(t => {
            const mP = context.tuTru[t.k];
            const mPhi = t.k === "year" ? context.cungPhi.yearActive : context.cungPhi[t.k];
            const mD = buildPillar7Layers(mP.canIdx, mP.chiIdx, mPhi, { isMenhChuBatTu: true, gender: menhGender });
            const kP = qSet[t.k];
            const kD = buildPillar7Layers(kP.canIdx, kP.chiIdx, kP.phi, { isMenhChuBatTu: false, gender: "none" });
            let cOk = 0;
            mD.layers.forEach((l, i) => {
              if (giaiCheHoaChuan(l.quaiSo, kD.layers[i].quaiSo, l.he, false).isCat) cOk++;
            });
            const pct = Math.round((cOk / 7) * 100);
            return `<span>Trụ ${t.label} (${kD.canChi}): <strong style="color:${pct >= 57 ? '#8fd19e' : '#ff8f7d'};">${cOk}/7 cát (${pct}%)</strong></span>`;
          });
          fourPillarsOverview = `
            <div style="margin-top:6px; padding-top:6px; border-top:1px dashed rgba(238,231,216,0.14); font-size:12px; display:flex; gap:12px; flex-wrap:wrap;">
              <strong style="color:#d9ad55;">Bức tranh 4 trụ đồng ứng:</strong> ${truScores.join(" · ")}
            </div>
          `;
        }
      }

      summaryEl.innerHTML = `
        <div class="note-box" style="margin-top:0; border-color:${catPct >= 57 ? 'rgba(143,209,158,0.4)' : 'rgba(224,99,80,0.4)'};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <strong>Chủ Thể (Giữ gốc):</strong> <span style="color:#d9ad55;">${chuTheData.canChi}</span>
              &nbsp;↔&nbsp;
              <strong>Khách Thể (Biến đổi nếu bất lợi):</strong> <span style="color:#eee7d8;">${khachTheData.canChi}</span>
            </div>
            <div style="font-size:13px;">
              Tương tác gốc: <strong style="color:#8fd19e;">Cát ${catCount}/7 (${catPct}%)</strong> ·
              <strong style="color:#ff8f7d;">Bất lợi ${7 - catCount}/7 (${hungPct}%)</strong>
            </div>
          </div>
          ${fourPillarsOverview}
        </div>
      `;

      window.BATTU_CONTEXT.cheHoa = { chuThe: chuTheData, khachThe: khachTheData, results7 };
      window.CHEHOA_ENGINE = window.BATTU_CONTEXT.cheHoa;

      // Render bảng 7 dữ kiện chuẩn theo cấu trúc mẫu
      matrixEl.innerHTML = `
        <table class="pillars" style="margin-top:4px; font-size:13px;">
          <thead>
            <tr>
              <th>Dữ Kiện</th>
              <th>Chủ Thể (Thể)</th>
              <th>Khách Thể (Dụng)</th>
              <th>Tình Trạng Hai Đối Tượng</th>
              <th>Quẻ Hóa Giải (Thượng / Hạ)</th>
            </tr>
          </thead>
          <tbody>
            ${results7.map(r => {
              const isSelected = (r.idx === selectedLayerIdx);
              const g = r.giai;
              return `
                <tr data-layer-idx="${r.idx}" style="cursor:pointer; background:${isSelected ? 'rgba(217,173,85,0.14)' : 'transparent'};">
                  <td><strong style="color:${isSelected ? '#d9ad55' : '#eee7d8'};">${r.ten}</strong></td>
                  <td>${r.qChu.kyHieu} <strong>${r.qChu.ten}</strong> – ${r.qChu.hanh}</td>
                  <td>${r.qKhach.kyHieu} <strong>${r.qKhach.ten}</strong> – ${r.qKhach.hanh}</td>
                  <td style="color:${g.isCat ? '#8fd19e' : '#ff8f7d'}; font-weight:600;">
                    ${g.tinhTrang}
                  </td>
                  <td>
                    <strong>${g.quaiHoaGiaiHex.shortText}</strong>
                    ${g.needChe ? '<span style="font-size:11px; color:#8fd19e;"> (Đã biến Khách)</span>' : '<span style="font-size:11px; color:#857f73;"> (Giữ nguyên)</span>'}<br>
                    <span style="font-size:11.5px; color:#d9ad55;">(${g.quaiHoaGiaiHex.name64})</span>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;

      matrixEl.querySelectorAll("tr[data-layer-idx]").forEach(tr => {
        tr.addEventListener("click", function () {
          selectedLayerIdx = parseInt(this.getAttribute("data-layer-idx"), 10);
          recomputeCheHoa();
        });
      });

      const activeR = results7[selectedLayerIdx] || results7[0];
      const ag = activeR.giai;
      detailEl.innerHTML = `
        <div class="note-box" style="border-color:rgba(217,173,85,0.4);">
          <div style="font-size:14px; color:#d9ad55; font-weight:700; margin-bottom:6px;">
            Phân Tích Chi Tiết: ${activeR.ten}
          </div>
          <div>
            <strong>• Quẻ Gốc (Chủ Thể / Khách Thể):</strong>
            ${ag.quaiGocHex.shortText} — <strong>${ag.quaiGocHex.name64}</strong>
            (${ag.tinhTrang})
          </div>
          <div style="margin-top:6px;">
            <strong>• Luận giải Chế Hóa:</strong> ${ag.chiTietNguHanh}
          </div>
          <div style="margin-top:8px; padding:8px 10px; background:${ag.isCat ? 'rgba(143,209,158,0.08)' : 'rgba(217,173,85,0.1)'}; border:1px solid ${ag.isCat ? 'rgba(143,209,158,0.3)' : 'rgba(217,173,85,0.35)'}; border-radius:3px;">
            <span style="font-size:12px; color:${ag.isCat ? '#8fd19e' : '#d9ad55'}; font-weight:700;">
              ${ag.isCat ? '✓ TRẠNG THÁI THUẬN LỢI (KHÔNG CẦN BIẾN ĐỔI)' : '★ QUẺ HÓA GIẢI CHUẨN (CHỦ THỂ THƯỢNG / KHÁCH BIẾN HẠ)'}
            </span><br>
            <span style="font-size:15px; font-weight:700; color:#eee7d8;">${ag.quaiHoaGiaiHex.shortText}</span>
            — <strong style="color:#d9ad55;">${ag.quaiHoaGiaiHex.name64}</strong>
          </div>
        </div>
      `;
    }

    document.getElementById("ch_target_mode").addEventListener("change", recomputeCheHoa);
    document.getElementById("ch_role_swap").addEventListener("change", recomputeCheHoa);
    document.getElementById("ch_chu_tru").addEventListener("change", recomputeCheHoa);
    document.getElementById("ch_khach_tru").addEventListener("change", recomputeCheHoa);
    document.getElementById("ch_khach_chi").addEventListener("change", recomputeCheHoa);
    document.getElementById("ch_khach_gender").addEventListener("change", recomputeCheHoa);

    recomputeCheHoa();
  }

  window.addEventListener("battu:updated", function (e) {
    renderUI(e.detail);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      renderUI(window.BATTU_CONTEXT || null);
    });
  } else {
    renderUI(window.BATTU_CONTEXT || null);
  }
})();
