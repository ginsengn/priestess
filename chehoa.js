/**
 * MODULE 5: CHẾ HÓA ĐA TẦNG (BASIC) — BÁT SAN & LỮ TÀI · 7 DỮ KIỆN · 64 QUẺ KÉP
 * Tích hợp nút On/Off thu gọn / mở rộng và cổng dữ liệu window.CHEHOA_ENGINE cho bản Plus (Lục Hào / Ma Phương).
 * Đặt cùng thư mục với file chính và nhúng bằng: <script src="chehoa.js"></script>
 */
(function () {
  const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  // Thông tin 8 quẻ đơn (kèm 3 hào từ Sơ [0] -> Trung [1] -> Thượng [2], 1 = Dương, 0 = Âm)
  const QUAI_DATA = {
    1: { so: 1, ten: "Khảm", hanh: "Thủy", kyHieu: "☵", hao: [0, 1, 0] },
    2: { so: 2, ten: "Khôn", hanh: "Thổ",  kyHieu: "☷", hao: [0, 0, 0] },
    3: { so: 3, ten: "Chấn", hanh: "Mộc",  kyHieu: "☳", hao: [1, 0, 0] },
    4: { so: 4, ten: "Tốn",  hanh: "Mộc",  kyHieu: "☴", hao: [0, 1, 1] },
    6: { so: 6, ten: "Càn",  hanh: "Kim",  kyHieu: "☰", hao: [1, 1, 1] },
    7: { so: 7, ten: "Đoài", hanh: "Kim",  kyHieu: "☱", hao: [1, 1, 0] },
    8: { so: 8, ten: "Cấn",  hanh: "Thổ",  kyHieu: "☶", hao: [0, 0, 1] },
    9: { so: 9, ten: "Ly",   hanh: "Hỏa",  kyHieu: "☲", hao: [1, 0, 1] }
  };

  // Bảng 64 Quẻ Kép: Key = `${thuongSo}_${haSo}` -> Tên đầy đủ & Hán Việt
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

  // Bảng Nạp Âm 60 Hoa Giáp (theo chỉ số 0..59: Giáp Tý = 0 .. Quý Hợi = 59)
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
    { ten: "Thiên Hà Thủy",   hanh: "Thủy" }, { ten: "Thiên Hà Thủy",   hanh: "Thủy"  },
    { ten: "Đại Trạch Thổ",   hanh: "Thổ"  }, { ten: "Đại Trạch Thổ",   hanh: "Thổ"  },
    { ten: "Thoa Xuyến Kim",  hanh: "Kim"  }, { ten: "Thoa Xuyến Kim",  hanh: "Kim"  },
    { ten: "Tang Đố Mộc",     hanh: "Mộc"  }, { ten: "Tang Đố Mộc",     hanh: "Mộc"  },
    { ten: "Đại Khê Thủy",    hanh: "Thủy" }, { ten: "Đại Khê Thủy",    hanh: "Thủy" },
    { ten: "Sa Trung Thổ",    hanh: "Thổ"  }, { ten: "Sa Trung Thổ",    hanh: "Thổ"  },
    { ten: "Thiên Thượng Hỏa",hanh: "Hỏa"  }, { ten: "Thiên Thượng Hỏa",hanh: "Hỏa"  },
    { ten: "Thạch Lựu Mộc",   hanh: "Mộc"  }, { ten: "Thạch Lựu Mộc",   hanh: "Mộc"  },
    { ten: "Đại Hải Thủy",    hanh: "Thủy" }, { ten: "Đại Hải Thủy",    hanh: "Thủy" }
  ];

  // Bảng dữ kiện 6: Nền tảng Tiên Thiên (Quẻ đơn ứng với Ngũ hành & Âm Dương Thiên Can)
  const CAN_TIEN_THIEN_QUAI = [
    3, // 0: Giáp (Dương Mộc -> Chấn)
    4, // 1: Ất (Âm Mộc -> Tốn)
    9, // 2: Bính (Dương Hỏa -> Ly)
    9, // 3: Đinh (Âm Hỏa -> Ly)
    8, // 4: Mậu (Dương Thổ -> Cấn)
    2, // 5: Kỷ (Âm Thổ -> Khôn)
    6, // 6: Canh (Dương Kim -> Càn)
    7, // 7: Tân (Âm Kim -> Đoài)
    1, // 8: Nhâm (Dương Thủy -> Khảm)
    1  // 9: Quý (Âm Thủy -> Khảm)
  ];

  // Chu trình tương sinh ngũ hành: Mộc -> Hỏa -> Thổ -> Kim -> Thủy -> Mộc
  const HANH_SINH = { "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim", "Kim": "Thủy", "Thủy": "Mộc" };
  const HANH_DUOC_SINH = { "Hỏa": "Mộc", "Thổ": "Hỏa", "Kim": "Thổ", "Thủy": "Kim", "Mộc": "Thủy" };
  const HANH_KHAC = { "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc" };

  // Quy đổi Hành -> Quẻ đại diện khi sinh quẻ mới (ưu tiên quẻ tránh Càn thuần nếu cần, hoặc quẻ Dương chuẩn)
  const HANH_TO_QUAI_SO = {
    "Thủy": 1, // Khảm
    "Thổ":  2, // Khôn (hoặc 8 Cấn)
    "Mộc":  3, // Chấn (hoặc 4 Tốn)
    "Kim":  7, // Đoài (hoặc 6 Càn)
    "Hỏa":  9  // Ly
  };

  let isExpanded = true;
  let selectedLayerIdx = 6; // Mặc định chọn tầng 7 (Cung Phi - Môi trường) để phân tích chi tiết

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function getSexagenaryIndex(canIdx, chiIdx) {
    for (let i = 0; i < 60; i++) {
      if (i % 10 === canIdx && i % 12 === chiIdx) return i;
    }
    return 0;
  }

  /**
   * QUY TẮC XỬ LÝ SỐ 5 ĐẶC THÙ CỦA MODULE 5:
   * - Trong Bát tự Mệnh Chủ (Tháng / Ngày): Nam -> Khôn (2), Nữ -> Cấn (8).
   * - Truy vấn Lịch Biểu / Đối tượng ngoài Bát tự: Địa chi Dương hoặc Nam -> Khôn (2); Địa chi Âm hoặc Nữ -> Cấn (8).
   */
  function normalizeCungPhiSo(rawSo, options) {
    if (rawSo !== 5) return rawSo;
    const { isMenhChuBatTu, gender, chiIdx } = options;
    if (isMenhChuBatTu) {
      return gender === "nu" ? 8 : 2;
    } else {
      if (gender === "nam") return 2;
      if (gender === "nu") return 8;
      // Nếu xét thuần thời gian theo Địa Chi tháng/ngày: Dương (chẵn) -> Khôn (2), Âm (lẻ) -> Cấn (8)
      return (chiIdx % 2 === 0) ? 2 : 8;
    }
  }

  /**
   * ĐỐI CHIẾU BÁT SAN & LỮ TÀI GIỮA 2 QUẺ ĐƠN (Dựa trên biến hào 1=Thượng, 2=Trung, 3=Sơ)
   */
  function phoiBatSanVaLuTai(q1So, q2So) {
    const h1 = QUAI_DATA[q1So].hao; // [Sơ, Trung, Thượng]
    const h2 = QUAI_DATA[q2So].hao;

    // Tài liệu quy ước: Hào 1 = Hào Thượng (index 2), Hào 2 = Hào Trung (index 1), Hào 3 = Hào Sơ (index 0)
    const b1 = (h1[2] !== h2[2]) ? "1" : "";
    const b2 = (h1[1] !== h2[1]) ? "2" : "";
    const b3 = (h1[0] !== h2[0]) ? "3" : "";
    const key = b1 + b2 + b3;

    const TABLE = {
      "":    { bienHao: "Ba hào không biến", batSan: "Phục Vị",  luTai: "Phục Vị",   loai: "trung" },
      "1":   { bienHao: "Biến hào 1",        batSan: "Sinh Khí", luTai: "Sinh Khí",  loai: "cat"   },
      "12":  { bienHao: "Biến hào 1. 2",     batSan: "Ngũ Quỷ",  luTai: "Thiên Y",   loai: "mixed_12" },
      "123": { bienHao: "Biến hào 1. 2. 3",  batSan: "Phúc Đức", luTai: "Họa Hại",   loai: "mixed_123" },
      "13":  { bienHao: "Biến hào 1. 3",     batSan: "Lục Sát",  luTai: "Lục Sát",   loai: "hung"  },
      "3":   { bienHao: "Biến hào 3",        batSan: "Họa Hại",  luTai: "Ngũ Quỷ",   loai: "hung"  },
      "23":  { bienHao: "Biến hào 2. 3",     batSan: "Thiên Y",  luTai: "Phúc Đức",  loai: "cat"   },
      "2":   { bienHao: "Biến hào 2",        batSan: "Tuyệt Mệnh",luTai: "Phá Quân (Tuyệt Mệnh)", loai: "hung" }
    };

    return TABLE[key];
  }

  /**
   * TÌM QUẺ KHÁCH THỂ BIẾN ĐỔI ĐỂ ĐẠT TRẠNG THÁI MONG MUỐN (Bát San hoặc Lữ Tài)
   * Ví dụ trong sách: Chủ Thể = Đoài (7), Khách Thể = Ly (9) -> Ngũ Quỷ -> Biến Ly thành Càn (6) để phối Đoài thành Sinh Khí.
   */
  function timQuaiKhachBienDoi(chuTheSo, targetState, systemType) {
    const allQuai = [1, 2, 3, 4, 6, 7, 8, 9];
    for (const qSo of allQuai) {
      const res = phoiBatSanVaLuTai(chuTheSo, qSo);
      const stateName = systemType === "lutai" ? res.luTai : res.batSan;
      if (stateName.includes(targetState)) {
        return QUAI_DATA[qSo];
      }
    }
    return null;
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
   * PHÂN TÍCH NGŨ HÀNH THỂ - DỤNG, HƯ / THỰC CHỨNG & QUẺ CHẾ TỐT / CHẾ XẤU
   * Thể = Chủ Thể (qTheSo), Dụng = Khách Thể (qDungSo)
   */
  function phanTichCheHoaNguHanh(qTheSo, qDungSo, isTheThuong = true) {
    const qThe = QUAI_DATA[qTheSo];
    const qDung = QUAI_DATA[qDungSo];
    const hThe = qThe.hanh;
    const hDung = qDung.hanh;

    let quanHe = "";
    let chungTrang = "";
    let nguyenTacGiai = "";
    let cheTotHex = null;
    let cheXauHex = null;
    let phaPhucViHex = null;

    // 1. Đồng hành (Tỷ hòa / Phục vị)
    if (hThe === hDung) {
      quanHe = `Đồng hành (${hThe} – ${hDung})`;
      chungTrang = "Tỷ hòa · Phục vị (Bổ quẻ có hào Thế, Tả quẻ có hào Ứng)";
      nguyenTacGiai = "Đồng hành dễ rơi vào Phục ngâm. Chế tốt: Thể sinh ra 2 quẻ mới liên tiếp. Chế xấu: Dụng sinh ra 2 quẻ mới.";

      const hSinh1 = HANH_SINH[hThe];
      const hSinh2 = HANH_SINH[hSinh1];
      const qS1 = HANH_TO_QUAI_SO[hSinh1];
      const qS2 = HANH_TO_QUAI_SO[hSinh2];

      cheTotHex = isTheThuong ? formatHexagram(qS1, qS2) : formatHexagram(qS2, qS1);

      const hDungS1 = HANH_SINH[hDung];
      const hDungS2 = HANH_SINH[hDungS1];
      const qDS1 = HANH_TO_QUAI_SO[hDungS1];
      const qDS2 = HANH_TO_QUAI_SO[hDungS2];
      cheXauHex = isTheThuong ? formatHexagram(qDS1, qDS2) : formatHexagram(qDS2, qDS1);

      // Phá thế Phục vị: Quẻ sinh ra quẻ Thượng chồng lên quẻ được quẻ Hạ sinh
      const thuongGoc = isTheThuong ? qThe : qDung;
      const haGoc = isTheThuong ? qDung : qThe;
      const qSinhThuong = HANH_TO_QUAI_SO[HANH_DUOC_SINH[thuongGoc.hanh]];
      const qHaSinh = HANH_TO_QUAI_SO[HANH_SINH[haGoc.hanh]];
      phaPhucViHex = formatHexagram(qSinhThuong, qHaSinh);
    }
    // 2. Thể sinh Dụng -> HƯ CHỨNG (Bổ Thể)
    else if (HANH_SINH[hThe] === hDung) {
      quanHe = `Thể sinh Dụng (${hThe} sinh ${hDung})`;
      chungTrang = "HƯ CHỨNG (Chủ thể bị tiết khí → Cần Bổ Thể)";
      const hBoThe = HANH_DUOC_SINH[hThe]; // Hành sinh cho Thể
      const qBoThe = HANH_TO_QUAI_SO[hBoThe];
      nguyenTacGiai = `Chủ thể (${hThe}) sinh xuất cho Khách (${hDung}) nên bị hư hao. Dùng ${hBoThe} sinh cho ${hThe} (Bổ Thể).`;

      // Chế tốt: Quẻ được sinh chồng lên quẻ Thể -> Thượng = qBoThe, Hạ = qTheSo
      cheTotHex = formatHexagram(qBoThe, qTheSo);

      // Chế xấu: Bổ cho cả Dụng lẫn Thể tạo mất cân đối -> hBoThe / HANH_SINH[hDung]
      const qDungSinh = HANH_TO_QUAI_SO[HANH_SINH[hDung]];
      cheXauHex = formatHexagram(qBoThe, qDungSinh);
    }
    // 3. Dụng sinh Thể -> THỰC CHỨNG (Tả Thể)
    else if (HANH_SINH[hDung] === hThe) {
      quanHe = `Dụng sinh Thể (${hDung} sinh ${hThe})`;
      chungTrang = "THỰC CHỨNG (Chủ thể được sinh vượng → Cần Tả Thể điều hòa)";
      const hTaThe = HANH_SINH[hThe]; // Hành được Thể sinh ra để tiết bớt lực dư
      const qTaThe = HANH_TO_QUAI_SO[hTaThe];
      nguyenTacGiai = `Khách (${hDung}) sinh trợ làm Chủ thể (${hThe}) vượng thực. Dùng ${hTaThe} để tiết tú điều hòa (Tả Thể).`;

      // Chế tốt: Thể sinh ra quẻ mới (Thể Thượng / Quẻ tả Hạ)
      cheTotHex = formatHexagram(qTheSo, qTaThe);

      // Chế xấu: Làm mất cân bằng thêm
      const qBoDung = HANH_TO_QUAI_SO[HANH_DUOC_SINH[hDung]];
      cheXauHex = formatHexagram(qBoDung, qTaThe);
    }
    // 4. Dụng khắc Thể -> HƯ CHỨNG (Thông quan & Bổ Thể)
    else if (HANH_KHAC[hDung] === hThe) {
      quanHe = `Dụng khắc Thể (${hDung} khắc ${hThe})`;
      chungTrang = "HƯ CHỨNG (Chủ thể bị khắc chế → Cần Thông Quan & Sinh Thể)";
      const hThongQuan = HANH_SINH[hDung]; // Chính là hành sinh cho hThe!
      const qThongQuan = HANH_TO_QUAI_SO[hThongQuan];
      nguyenTacGiai = `Khách (${hDung}) khắc Chủ thể (${hThe}). Lấy ${hThongQuan} làm cầu nối thông quan (${hDung} → ${hThongQuan} → ${hThe}).`;

      // Nguyên tắc tương khắc: Quẻ được sinh chồng lên quẻ Dụng (hoặc Thông quan / Thể)
      cheTotHex = formatHexagram(qThongQuan, qDungSo);

      // Chế xấu: Sinh cho Dụng khắc mạnh thêm và làm hao Thể
      const qBoDung = HANH_TO_QUAI_SO[HANH_DUOC_SINH[hDung]];
      const qTaThe = HANH_TO_QUAI_SO[HANH_SINH[hThe]];
      cheXauHex = formatHexagram(qBoDung, qTaThe);
    }
    // 5. Thể khắc Dụng -> THỰC CHỨNG (Thông quan)
    else if (HANH_KHAC[hThe] === hDung) {
      quanHe = `Thể khắc Dụng (${hThe} khắc ${hDung})`;
      chungTrang = "THỰC CHỨNG (Chủ thể khắc xuất → Cần Thông Quan hóa giải)";
      const hThongQuan = HANH_SINH[hThe]; // Hành được Thể sinh và sinh cho Dụng
      const qThongQuan = HANH_TO_QUAI_SO[hThongQuan];
      nguyenTacGiai = `Chủ thể (${hThe}) khắc Khách (${hDung}). Lấy ${hThongQuan} thông quan (${hThe} → ${hThongQuan} → ${hDung}).`;

      // Chế tốt: Quẻ thông quan chồng lên quẻ Dụng
      cheTotHex = formatHexagram(qThongQuan, qDungSo);

      // Chế xấu: Khắc thêm hoặc làm mất cân đối
      const qBoThe = HANH_TO_QUAI_SO[HANH_DUOC_SINH[hThe]];
      const qTaDung = HANH_TO_QUAI_SO[HANH_SINH[hDung]];
      cheXauHex = formatHexagram(qBoThe, qTaDung);
    }

    return {
      qThe,
      qDung,
      quaiGocHex: isTheThuong ? formatHexagram(qTheSo, qDungSo) : formatHexagram(qDungSo, qTheSo),
      quanHe,
      chungTrang,
      nguyenTacGiai,
      cheTotHex,
      cheXauHex,
      phaPhucViHex
    };
  }

  /**
   * TÍNH ĐẦY ĐỦ 7 DỮ KIỆN CỦA 1 TRỤ (Can + Chi + Phi Cung)
   */
  function buildPillar7Layers(canIdx, chiIdx, rawPhiCungSo, options) {
    const sexIdx = getSexagenaryIndex(canIdx, chiIdx);
    const napAm = NAP_AM_60[sexIdx];

    // 1. Mệnh (Nạp âm)
    const menhQuaiSo = HANH_TO_QUAI_SO[napAm.hanh];

    // 2. Sinh Cung (gọi từ cungsinh.js)
    const cs = typeof window.tinhCungSinh === "function"
      ? window.tinhCungSinh(canIdx, chiIdx)
      : { so: 1, quai: { ten: "Khảm", hanh: "Thủy", kyHieu: "☵" } };

    // 3. Hóa Khí / Lục Khí (gọi từ luckhi.js)
    const lk = typeof window.tinhLucKhi === "function"
      ? window.tinhLucKhi(chiIdx, canIdx)
      : { so: 1, quai: "Khảm", khi: "Thủy", kyHieu: "☵" };

    // 4. Vận Khí (gọi từ vankhi.js)
    const vk = typeof window.tinhVanKhi === "function"
      ? window.tinhVanKhi(canIdx, chiIdx)
      : { so: 1, quai: "Khảm", hanh: "Thủy", kyHieu: "☵" };

    // 5. Họa Phúc (gọi từ hoaphuc.js)
    const hp = typeof window.tinhHoaPhuc === "function"
      ? window.tinhHoaPhuc(chiIdx, canIdx)
      : { so: 1, quai: "Khảm", hanh: "Thủy", kyHieu: "☵", alt: null };

    // 6. Nền tảng Tiên Thiên (Bát quái Thiên Can)
    const tienThienSo = CAN_TIEN_THIEN_QUAI[canIdx];

    // 7. Cung Phi - Môi trường (Áp dụng quy tắc số 5 đặc thù của Module 5)
    const phiCungSo = normalizeCungPhiSo(rawPhiCungSo, { ...options, chiIdx });

    return {
      canChi: `${CAN_LIST[canIdx]} ${CHI_LIST[chiIdx]}`,
      napAm,
      layers: [
        { id: "menh",      ten: "1. Mệnh (Nạp Âm)",        tuVi: "Mệnh · Huynh Đệ",     he: "nguhanh", quaiSo: menhQuaiSo,  ghiChu: napAm.ten },
        { id: "sinh",      ten: "2. Sinh Cung (Lữ Tài)",   tuVi: "Phu Thê · Tử Tôn",    he: "lutai",   quaiSo: cs.so,       ghiChu: `Tuần ${cs.tuanGiap || ''}` },
        { id: "hoakhi",    ten: "3. Hóa Khí (Lục Khí)",    tuVi: "Tài Bạch · Điền Trạch",he: "nguhanh", quaiSo: lk.so,       ghiChu: `Khí ${lk.khi}` },
        { id: "vankhi",    ten: "4. Vận Khí (Thiên Can)",  tuVi: "Quan Lộc · Nô Bộc",   he: "nguhanh", quaiSo: vk.so,       ghiChu: `Can ${CAN_LIST[canIdx]}` },
        { id: "hoaphuc",   ten: "5. Họa Phúc (Địa Chi)",   tuVi: "Phúc Đức · Tật Ách",  he: "nguhanh", quaiSo: hp.so,       ghiChu: hp.alt ? `Thân: Càn(6)/Đoài(7)` : `Chi ${CHI_LIST[chiIdx]}` },
        { id: "tienthien", ten: "6. Nền Tảng Tiên Thiên",  tuVi: "Phụ Mẫu · Thiên Di",  he: "nguhanh", quaiSo: tienThienSo, ghiChu: `Quái Can ${CAN_LIST[canIdx]}` },
        { id: "cungphi",   ten: "7. Cung Phi (Môi Trường)",tuVi: "Thời Thế · Ngoại Cảnh",he: "batsan", quaiSo: phiCungSo,   ghiChu: rawPhiCungSo === 5 ? `Số 5 → ${QUAI_DATA[phiCungSo].ten}` : `Cung ${phiCungSo}` }
      ]
    };
  }

  // Tính nhanh Can Chi & Cung Phi cho mục Lịch Biểu / Đối tượng B khi nhập ngày
  function calcQuickPillarFromDate(dateStr, chiIdx, genderForObj) {
    const dm = (dateStr || "").trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!dm) return null;
    const dd = parseInt(dm[1], 10), mm = parseInt(dm[2], 10), yy = parseInt(dm[3], 10);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;

    // Tính Julian Day & Can Chi Ngày chuẩn
    const a = Math.floor((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    const jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    const dIdx = mod(jd + 49, 60);
    const dayCan = dIdx % 10;
    const dayChi = dIdx % 12;

    // Can Chi Năm & Tháng ước tính theo tiết khí (lấy ngày 4 hàng tháng làm mốc giao tiết cơ bản nếu gọi độc lập)
    const tuTruYear = (mm < 2 || (mm === 2 && dd < 4)) ? yy - 1 : yy;
    const yearCan = mod(tuTruYear - 4, 10);
    const yearChi = mod(tuTruYear - 4, 12);

    const monthStarts = [5, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];
    let monthNum = mm - 1;
    if (dd >= monthStarts[mm - 1]) monthNum = mm;
    if (monthNum <= 0) monthNum += 12;
    monthNum = mod(monthNum - 2, 12) + 1; // Tháng 1 = Dần

    const monthStartCan = mod((yearCan % 5) * 2 + 2, 10);
    const monthCan = mod(monthStartCan + (monthNum - 1), 10);
    const monthChi = mod(2 + (monthNum - 1), 12);

    const hourStartCan = (dayCan % 5) * 2;
    const hourCan = mod(hourStartCan + chiIdx, 10);

    // Cung Phi Năm (nếu có giới tính thì tính Mệnh Quái, không thì Phi Tinh Thuần Năm)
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

    // Cung Phi Tháng
    const grpYear = [0,6,3,9].includes(yearChi) ? 1 : ([2,8,5,11].includes(yearChi) ? 2 : 3);
    const mBase = grpYear === 1 ? 8 : (grpYear === 2 ? 5 : 2);
    const monthPhi = mod(mBase - 1 - (monthNum - 1), 9) + 1;

    // Cung Phi Ngày & Giờ (tính chặng dương/âm độn theo tiết Hạ Chí ~ 21/6 và Đông Chí ~ 22/12)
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

    // Lưu trạng thái lựa chọn hiện tại của người dùng nếu re-render
    const prevMode = document.getElementById("ch_target_mode")?.value || "lich";
    const prevChuTru = document.getElementById("ch_chu_tru")?.value || "day";
    const prevKhachTru = document.getElementById("ch_khach_tru")?.value || "day";
    const prevDate = document.getElementById("ch_khach_date")?.value || "29.11.2026";
    const prevChi = document.getElementById("ch_khach_chi")?.value || "3";
    const prevKhachGender = document.getElementById("ch_khach_gender")?.value || "none";

    slot.innerHTML = `
      <div class="result-head" style="align-items:center; margin-bottom:0;">
        <div>
          <h2 style="display:inline-block; margin-right:8px;">Module 5 · Chế Hóa Đa Tầng (Basic)</h2>
          <span style="font-size:12px; color:#9b95a3;">Bát San · Lữ Tài · 7 Dữ Kiện · 64 Quẻ Kép</span>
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
          letter-spacing: .03em;
        ">${isExpanded ? 'ON · Thu gọn ▲' : 'OFF · Mở rộng ▼'}</button>
      </div>

      <div id="ch_body_wrapper" style="display: ${isExpanded ? 'block' : 'none'}; margin-top: 12px;">
        
        <!-- BỘ CHỌN CHỦ THỂ & KHÁCH THỂ -->
        <div style="background:rgba(17,20,28,0.65); border:1px solid rgba(238,231,216,0.12); border-radius:4px; padding:12px; margin-bottom:14px;">
          <div class="row" style="margin-bottom:10px;">
            <div class="field" style="flex:1 1 200px;">
              <label for="ch_target_mode">Đối tượng Khách Thể cần phối &amp; chế hóa</label>
              <select id="ch_target_mode">
                <option value="lich">1. Thời gian trên Lịch Biểu (Năm / Tháng / Ngày / Giờ bất kỳ)</option>
                <option value="noitai">2. Nội tại Bát Tự Mệnh Chủ (So sánh giữa các trụ)</option>
                <option value="nguoiB">3. Bát Tự Người B (So sánh hai người với nhau)</option>
              </select>
            </div>
          </div>

          <div class="row" style="margin-bottom:8px;">
            <div class="field" style="flex:1 1 160px;">
              <label for="ch_chu_tru">Trụ Chủ Thể (Mệnh Chủ)</label>
              <select id="ch_chu_tru">
                <option value="year">Trụ Năm (Mệnh Quái / Niên)</option>
                <option value="month">Trụ Tháng (Nguyệt Lệnh)</option>
                <option value="day" selected>Trụ Ngày (Nhật Chủ)</option>
                <option value="hour">Trụ Giờ (Thời Trụ)</option>
              </select>
            </div>

            <div class="field" style="flex:1 1 160px;">
              <label for="ch_khach_tru">Trụ Khách Thể</label>
              <select id="ch_khach_tru">
                <option value="year">Trụ Năm</option>
                <option value="month">Trụ Tháng</option>
                <option value="day" selected>Trụ Ngày</option>
                <option value="hour">Trụ Giờ</option>
              </select>
            </div>
          </div>

          <!-- Ô nhập Lịch Biểu / Người B (Ẩn khi chọn Nội tại Bát Tự) -->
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
            <div class="field" id="ch_khach_gender_wrap" style="flex:1 1 130px;">
              <label for="ch_khach_gender">Cực tính / Giới tính</label>
              <select id="ch_khach_gender">
                <option value="none" ${prevKhachGender === 'none' ? 'selected' : ''}>Lịch Biểu (Theo Chi Âm/Dương)</option>
                <option value="nam" ${prevKhachGender === 'nam' ? 'selected' : ''}>Nam Mệnh (Số 5 → Khôn)</option>
                <option value="nu" ${prevKhachGender === 'nu' ? 'selected' : ''}>Nữ Mệnh (Số 5 → Cấn)</option>
              </select>
            </div>
          </div>
        </div>

        <!-- BẢNG 7 DỮ KIỆN INFO -->
        <div id="ch_matrix_container"></div>

        <!-- KHUNG PHÂN TÍCH CHẾ HÓA CHI TIẾT & QUẺ KÉP 64 QUẺ -->
        <div id="ch_detail_container" style="margin-top:14px;"></div>

      </div>
    `;

    // Khôi phục giá trị select
    document.getElementById("ch_target_mode").value = prevMode;
    document.getElementById("ch_chu_tru").value = prevChuTru;
    document.getElementById("ch_khach_tru").value = prevKhachTru;

    // Nút On/Off
    const toggleBtn = document.getElementById("ch_toggle_btn");
    const bodyWrapper = document.getElementById("ch_body_wrapper");
    toggleBtn.addEventListener("click", function () {
      isExpanded = !isExpanded;
      bodyWrapper.style.display = isExpanded ? "block" : "none";
      toggleBtn.textContent = isExpanded ? "ON · Thu gọn ▲" : "OFF · Mở rộng ▼";
      toggleBtn.style.background = isExpanded ? "rgba(217, 173, 85, 0.16)" : "#11141c";
    });

    // Format dấu chấm tự động cho ô ngày Khách Thể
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
      const chuTru = document.getElementById("ch_chu_tru").value;
      const khachTru = document.getElementById("ch_khach_tru").value;
      const extBox = document.getElementById("ch_external_box");
      const genderWrap = document.getElementById("ch_khach_gender_wrap");

      extBox.style.display = (mode === "noitai") ? "none" : "flex";
      if (mode === "lich") {
        document.getElementById("ch_khach_gender").value = "none";
        genderWrap.style.display = "none";
      } else if (mode === "nguoiB") {
        genderWrap.style.display = "flex";
        if (document.getElementById("ch_khach_gender").value === "none") {
          document.getElementById("ch_khach_gender").value = "nam";
        }
      }

      const matrixEl = document.getElementById("ch_matrix_container");
      const detailEl = document.getElementById("ch_detail_container");

      if (!context || !context.tuTru) {
        matrixEl.innerHTML = `
          <div class="note-box">
            Vui lòng nhập ngày giờ sinh của <strong>Mệnh Chủ</strong> ở phần trên cùng và bấm <strong>Khởi Tạo Dữ Liệu Tứ Trụ</strong> để chạy ma trận chế hóa 7 tầng.
          </div>
        `;
        detailEl.innerHTML = "";
        return;
      }

      // 1. Lấy dữ liệu Chủ Thể từ BATTU_CONTEXT
      const menhGender = context.input?.gender || "nam";
      const chuPillarRaw = context.tuTru[chuTru];
      const chuPhiRaw = chuTru === "year" ? context.cungPhi.yearActive : context.cungPhi[chuTru];
      const chuData = buildPillar7Layers(chuPillarRaw.canIdx, chuPillarRaw.chiIdx, chuPhiRaw, {
        isMenhChuBatTu: true,
        gender: menhGender
      });

      // 2. Lấy dữ liệu Khách Thể theo chế độ đã chọn
      let khachData = null;
      if (mode === "noitai") {
        const kPillarRaw = context.tuTru[khachTru];
        const kPhiRaw = khachTru === "year" ? context.cungPhi.yearActive : context.cungPhi[khachTru];
        khachData = buildPillar7Layers(kPillarRaw.canIdx, kPillarRaw.chiIdx, kPhiRaw, {
          isMenhChuBatTu: true,
          gender: menhGender
        });
      } else {
        const kDateStr = document.getElementById("ch_khach_date").value;
        const kChiIdx = parseInt(document.getElementById("ch_khach_chi").value, 10);
        const kGender = document.getElementById("ch_khach_gender").value;
        const quickSet = calcQuickPillarFromDate(kDateStr, kChiIdx, kGender);

        if (!quickSet) {
          matrixEl.innerHTML = `<div class="ty-warning" style="display:block;">Ngày Khách Thể chưa đúng định dạng <strong>dd.mm.yyyy</strong>.</div>`;
          detailEl.innerHTML = "";
          return;
        }
        const kp = quickSet[khachTru];
        khachData = buildPillar7Layers(kp.canIdx, kp.chiIdx, kp.phi, {
          isMenhChuBatTu: (mode === "nguoiB"),
          gender: kGender
        });
      }

      // 3. Tính toán đối chiếu cả 7 Dữ Kiện
      const results7 = chuData.layers.map((cLayer, idx) => {
        const kLayer = khachData.layers[idx];
        const qChu = QUAI_DATA[cLayer.quaiSo];
        const qKhach = QUAI_DATA[kLayer.quaiSo];

        // Phối Bát San & Lữ Tài
        const phoi = phoiBatSanVaLuTai(cLayer.quaiSo, kLayer.quaiSo);
        let trangThaiChinh = "";
        let isCat = false;

        if (cLayer.he === "batsan") {
          trangThaiChinh = `Bát San: ${phoi.batSan}`;
          isCat = ["Phục Vị", "Sinh Khí", "Phúc Đức", "Thiên Y"].includes(phoi.batSan);
        } else if (cLayer.he === "lutai") {
          trangThaiChinh = `Lữ Tài: ${phoi.luTai}`;
          isCat = ["Phục Vị", "Sinh Khí", "Phúc Đức", "Thiên Y"].includes(phoi.luTai);
        } else {
          const nh = phanTichCheHoaNguHanh(cLayer.quaiSo, kLayer.quaiSo, true);
          trangThaiChinh = nh.quanHe;
          isCat = nh.quanHe.includes("Dụng sinh Thể") || nh.quanHe.includes("Đồng hành");
        }

        // Phân tích chế hóa ngũ hành & trùng quái
        const cheAnalysis = phanTichCheHoaNguHanh(cLayer.quaiSo, kLayer.quaiSo, true);

        // Nếu Bát San / Lữ Tài gặp hung tinh (Ngũ Quỷ -> Sinh Khí, Lục Sát -> Phúc Đức, Tuyệt Mệnh -> Thiên Y)
        let bienKhachGoiY = null;
        if (cLayer.he === "batsan" || cLayer.he === "lutai") {
          const st = cLayer.he === "batsan" ? phoi.batSan : phoi.luTai;
          if (st.includes("Ngũ Quỷ")) bienKhachGoiY = { hung: "Ngũ Quỷ", cheBang: "Sinh Khí", quaiMoi: timQuaiKhachBienDoi(cLayer.quaiSo, "Sinh Khí", cLayer.he) };
          else if (st.includes("Lục Sát")) bienKhachGoiY = { hung: "Lục Sát", cheBang: "Phúc Đức", quaiMoi: timQuaiKhachBienDoi(cLayer.quaiSo, "Phúc Đức", cLayer.he) };
          else if (st.includes("Tuyệt Mệnh") || st.includes("Phá Quân")) bienKhachGoiY = { hung: st, cheBang: "Thiên Y", quaiMoi: timQuaiKhachBienDoi(cLayer.quaiSo, "Thiên Y", cLayer.he) };
        }

        return {
          idx,
          ten: cLayer.ten,
          tuVi: cLayer.tuVi,
          he: cLayer.he,
          qChu,
          qKhach,
          ghiChuChu: cLayer.ghiChu,
          ghiChuKhach: kLayer.ghiChu,
          phoi,
          trangThaiChinh,
          isCat,
          cheAnalysis,
          bienKhachGoiY
        };
      });

      // Lưu vào BATTU_CONTEXT & window.CHEHOA_ENGINE cho bản Plus (Lục Hào / Ma Phương)
      window.BATTU_CONTEXT.cheHoa = {
        chuThe: chuData,
        khachThe: khachData,
        results7
      };
      window.CHEHOA_ENGINE = window.BATTU_CONTEXT.cheHoa;

      // Render bảng 7 dữ kiện (cho phép bấm vào từng dòng để xem chi tiết quẻ kép 64 quẻ)
      matrixEl.innerHTML = `
        <div style="font-size:12.5px; color:#cbc4b3; margin-bottom:8px;">
          Chủ Thể (<strong>${chuData.canChi}</strong>) ↔ Khách Thể (<strong>${khachData.canChi}</strong>)
          <span style="color:#9b95a3;">· Bấm vào từng tầng để xem Quẻ Kép Chế Hóa:</span>
        </div>
        <table class="pillars" style="margin-top:4px; font-size:13px;">
          <thead>
            <tr>
              <th>7 Dữ Kiện (Phạm Trù Tử Vi)</th>
              <th>Chủ Thể</th>
              <th>Khách Thể</th>
              <th>Tương Tác</th>
              <th>Quẻ Chế Tốt (Thượng / Hạ)</th>
            </tr>
          </thead>
          <tbody>
            ${results7.map(r => {
              const isSelected = (r.idx === selectedLayerIdx);
              return `
                <tr data-layer-idx="${r.idx}" style="cursor:pointer; background:${isSelected ? 'rgba(217,173,85,0.14)' : 'transparent'};">
                  <td>
                    <strong style="color:${isSelected ? '#d9ad55' : '#eee7d8'};">${r.ten}</strong><br>
                    <span style="font-size:11px; color:#857f73;">${r.tuVi}</span>
                  </td>
                  <td>${r.qChu.kyHieu} <strong>${r.qChu.ten}</strong> (${r.qChu.hanh})</td>
                  <td>${r.qKhach.kyHieu} <strong>${r.qKhach.ten}</strong> (${r.qKhach.hanh})</td>
                  <td style="color:${r.isCat ? '#8fd19e' : '#ff8f7d'}; font-weight:600;">
                    ${r.trangThaiChinh}
                  </td>
                  <td>
                    <strong>${r.cheAnalysis.cheTotHex.shortText}</strong><br>
                    <span style="font-size:11.5px; color:#d9ad55;">(${r.cheAnalysis.cheTotHex.name64})</span>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;

      // Gắn sự kiện click chọn dòng
      matrixEl.querySelectorAll("tr[data-layer-idx]").forEach(tr => {
        tr.addEventListener("click", function () {
          selectedLayerIdx = parseInt(this.getAttribute("data-layer-idx"), 10);
          recomputeCheHoa();
        });
      });

      // Render chi tiết tầng đang chọn
      const activeR = results7[selectedLayerIdx] || results7[6];
      const ca = activeR.cheAnalysis;

      let bienKhachHtml = "";
      if (activeR.bienKhachGoiY && activeR.bienKhachGoiY.quaiMoi) {
        const bk = activeR.bienKhachGoiY;
        const hexBien = formatHexagram(bk.quaiMoi.so, activeR.qChu.so);
        bienKhachHtml = `
          <div style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(238,231,216,0.16);">
            <strong>• Chế hóa biến quẻ Khách (${activeR.he === 'lutai' ? 'Hệ Lữ Tài' : 'Hệ Bát San'}):</strong>
            Gặp <strong>${bk.hung}</strong> → Dùng <strong>${bk.cheBang}</strong> để chế:
            Biến Khách Thể từ <strong>${activeR.qKhach.ten}</strong> thành <strong style="color:#8fd19e;">${bk.quaiMoi.kyHieu} ${bk.quaiMoi.ten} (${bk.quaiMoi.hanh})</strong>
            để phối với Chủ Thể <strong>${activeR.qChu.ten}</strong> sinh <strong>${bk.cheBang}</strong>.<br>
            <span style="font-size:12px; color:#d9ad55;">↳ Quẻ kép sau biến đổi: ${hexBien.shortText} — <strong>${hexBien.name64}</strong></span>
          </div>
        `;
      }

      let phaPhucViHtml = "";
      if (ca.phaPhucViHex) {
        phaPhucViHtml = `
          <div style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(238,231,216,0.16);">
            <strong>• Phá thế Phục Vị (Khi cần động / kinh doanh):</strong>
            Quẻ sinh Thượng chồng lên quẻ được Hạ sinh ⇒
            <strong style="color:#d9ad55;">${ca.phaPhucViHex.shortText}</strong>
            <span style="color:#cbc4b3;">(${ca.phaPhucViHex.name64})</span>.
            <span style="font-size:12px; color:#9b95a3;">(Nếu đã giàu giữ của hoặc gặp Trùng tang – Thiên di thì giữ nguyên Phục Vị).</span>
          </div>
        `;
      }

      detailEl.innerHTML = `
        <div class="note-box" style="border-color:rgba(217,173,85,0.4);">
          <div style="font-size:14px; color:#d9ad55; font-weight:700; margin-bottom:6px;">
            Chi Tiết Chế Hóa: ${activeR.ten} (${activeR.tuVi})
          </div>
          <div>
            <strong>• Quẻ Gốc (Chủ Thể / Khách Thể):</strong>
            ${ca.quaiGocHex.shortText} — <strong style="color:#eee7d8;">${ca.quaiGocHex.name64}</strong>
            <span style="font-size:12px; color:#9b95a3;">(${activeR.phoi.bienHao} · Bát San: ${activeR.phoi.batSan} · Lữ Tài: ${activeR.phoi.luTai})</span>
          </div>
          <div style="margin-top:4px;">
            <strong>• Định Chứng Thể – Dụng:</strong> ${ca.quanHe} ⇒ <strong style="color:#d9ad55;">${ca.chungTrang}</strong>
          </div>
          <div style="margin-top:4px; font-size:12.5px; color:#cbc4b3;">
            ${ca.nguyenTacGiai}
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;">
            <div style="flex:1 1 240px; background:rgba(143,209,158,0.08); border:1px solid rgba(143,209,158,0.3); border-radius:3px; padding:8px 10px;">
              <div style="font-size:12px; color:#8fd19e; font-weight:600;">✓ QUẺ CHẾ TỐT (Thượng / Hạ)</div>
              <div style="font-size:15px; font-weight:700; color:#eee7d8; margin-top:2px;">${ca.cheTotHex.shortText}</div>
              <div style="font-size:12.5px; color:#d9ad55;">Quẻ kép: <strong>${ca.cheTotHex.name64}</strong></div>
            </div>

            <div style="flex:1 1 240px; background:rgba(163,64,47,0.12); border:1px solid rgba(224,99,80,0.35); border-radius:3px; padding:8px 10px;">
              <div style="font-size:12px; color:#ff8f7d; font-weight:600;">✕ QUẺ CHẾ XẤU (Cần tránh)</div>
              <div style="font-size:15px; font-weight:700; color:#eee7d8; margin-top:2px;">${ca.cheXauHex.shortText}</div>
              <div style="font-size:12.5px; color:#f2c6be;">Quẻ kép: <strong>${ca.cheXauHex.name64}</strong></div>
            </div>
          </div>

          ${bienKhachHtml}
          ${phaPhucViHtml}
        </div>
      `;
    }

    document.getElementById("ch_target_mode").addEventListener("change", recomputeCheHoa);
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
