/* =========================================================================
 * mqueche.js — MODULE TÍNH QUẺ CHẾ (Kế thừa toàn bộ logic nền + m01..m08 + MCL)
 * Đặt sau m08.js trong total.html.
 *
 * CHỨC NĂNG CHÍNH:
 * 1) Nhập thủ công tên Quẻ Chế có Autocomplete + Auto-correct thông minh:
 *    - Hỗ trợ gõ không dấu / sai dấu (vd: "thien thuy" -> "Thiên Thủy Tụng",
 *      "hoa thien" -> "Hỏa Thiên Đại Hữu", "thuy hoa" -> "Thủy Hỏa Ký Tế"...).
 *    - Tự động nhận diện Họ Quẻ (Cung) và Quẻ Chủ mà không cần chọn dropdown.
 * 2) Bộ quét & chấm điểm tìm Hào Động chế quẻ (mặc định quét 1 hào động chuẩn
 *    Chiến Lược, có tùy chọn quét cả 2 hào động nếu cần):
 *    - Kiểm tra Tứ Trị (Nhật, Nguyệt, Thái Tuế, Thời) & Tuần Không (m01/nền).
 *    - Kiểm tra Mộ Khố 3 tầng (m03): Mộ tại Nhật/Nguyệt, Hào Tĩnh Mộ Hào Động,
 *      Động Hóa Mộ cùng tuyến.
 *    - Kiểm tra Xung - Phá - Ám Động (m04 / m06), Lục Hại, Lục Phá, Nhị Hình,
 *      Tam Hình (Dần-Tỵ-Thân, Sửu-Tuất-Mùi) lên Thế - Ứng - Dụng Thần.
 *    - Kiểm tra tương tác Hào Động & Hào Biến lên Thế - Ứng - Dụng Thần theo
 *      chuẩn Chiến Lược (MCL_CORE) và Thế-Dụng (m08):
 *        + LOẠI NGAY (BẤT ỔN): Hào Động hoặc Hào Biến khắc/xung phá/hình/hại
 *          lên Thế, Ứng, hoặc Dụng Thần; Hào Biến hồi đầu khắc Hào Động gây
 *          lụy cho Thế/Dụng; Thế/Ứng/Dụng rơi vào Kỵ/Cừu Thần động phá hoặc
 *          Mộ/Nguyệt Phá/Nhật Phá/Chân Không.
 *        + XẾP HẠNG ƯU TIÊN:
 *          * HẠNG S (Mỹ mãn - Tròn đẹp 100%): Thế, Ứng, Dụng Thần đều Vượng/Tướng
 *            hoặc ổn định; Hào Động / Hào Biến SINH hoặc HỢP cho Thế / Dụng / Ứng;
 *            không có bất kỳ xung/hình/hại/mộ/phá nào.
 *          * HẠNG A (An toàn - Không hại): Hào Động / Hào Biến không sinh mạnh
 *            cho Thế/Ứng/Dụng (tỷ hòa hoặc sinh khác tuyến), nhưng TUYỆT ĐỐI
 *            KHÔNG gây hại lên Thế, Ứng, Dụng Thần, các hào trọng điểm an toàn.
 * ========================================================================= */
(function () {
    "use strict";

    // Bảng Ngũ hành & Quan hệ Địa Chi chuẩn hóa đồng bộ m01-m08
    const CHI_HANH = {
        "Tý": "Thủy", "Sửu": "Thổ", "Dần": "Mộc", "Mão": "Mộc",
        "Thìn": "Thổ", "Tỵ": "Hỏa", "Ngọ": "Hỏa", "Mùi": "Thổ",
        "Thân": "Kim", "Dậu": "Kim", "Tuất": "Thổ", "Hợi": "Thủy"
    };
    const SINH_MAP = { "Kim": "Thủy", "Thủy": "Mộc", "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim" };
    const KHAC_MAP = { "Kim": "Mộc", "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim" };

    const XUNG_MAP = {
        "Tý": "Ngọ", "Ngọ": "Tý", "Sửu": "Mùi", "Mùi": "Sửu",
        "Dần": "Thân", "Thân": "Dần", "Mão": "Dậu", "Dậu": "Mão",
        "Thìn": "Tuất", "Tuất": "Thìn", "Tỵ": "Hợi", "Hợi": "Tỵ"
    };
    const HOP_MAP = {
        "Tý": "Sửu", "Sửu": "Tý", "Dần": "Hợi", "Hợi": "Dần",
        "Mão": "Tuất", "Tuất": "Mão", "Thìn": "Dậu", "Dậu": "Thìn",
        "Tỵ": "Thân", "Thân": "Tỵ", "Ngọ": "Mùi", "Mùi": "Ngọ"
    };
    const HAI_MAP = {
        "Tý": "Mùi", "Mùi": "Tý", "Sửu": "Ngọ", "Ngọ": "Sửu",
        "Dần": "Tỵ", "Tỵ": "Dần", "Mão": "Thìn", "Thìn": "Mão",
        "Thân": "Hợi", "Hợi": "Thân", "Dậu": "Tuất", "Tuất": "Dậu"
    };
    const PHA_MAP = {
        "Tý": "Dậu", "Dậu": "Tý", "Sửu": "Thìn", "Thìn": "Sửu",
        "Dần": "Hợi", "Hợi": "Dần", "Mão": "Ngọ", "Ngọ": "Mão",
        "Tỵ": "Thân", "Thân": "Tỵ", "Mùi": "Tuất", "Tuất": "Mùi"
    };
    const MO_MAP = {
        "Dần": "Mùi", "Mão": "Mùi",
        "Tỵ": "Tuất", "Ngọ": "Tuất",
        "Tý": "Thìn", "Hợi": "Thìn",
        "Thân": "Sửu", "Dậu": "Sửu"
    };
    const THOAI_MAP = {
        "Tý": "Hợi", "Sửu": "Tuất", "Thìn": "Sửu", "Mùi": "Thìn",
        "Tuất": "Mùi", "Mão": "Dần", "Ngọ": "Tỵ", "Dậu": "Thân"
    };
    const HINH_CHAINS = [
        ["Tý", "Mão"], ["Mão", "Tý"],
        ["Dần", "Tỵ"], ["Tỵ", "Thân"], ["Thân", "Dần"],
        ["Sửu", "Tuất"], ["Tuất", "Mùi"], ["Mùi", "Sửu"]
    ];
    const TAM_HINH_SETS = [
        ["Dần", "Tỵ", "Thân"],
        ["Sửu", "Tuất", "Mùi"]
    ];

    const LUC_THAN_LIST = ["Phụ Mẫu", "Huynh Đệ", "Tử Tôn", "Thê Tài", "Quan Quỷ"];

    // Chuẩn hóa tiếng Việt không dấu để làm Auto-correct / Autofill
    function boDau(str) {
        return String(str || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d").replace(/Đ/g, "D")
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim();
    }

    function tachLucThan(napStr) {
        return napStr.replace(/\(Thế\)|\(Ứng\)/g, "").trim().split(/\s+/).slice(0, -2).join(" ");
    }

    // Lập danh mục 64 quẻ từ dataDich của code nền
    function layDanhMuc64Que() {
        const list = [];
        if (typeof dataDich === "undefined") return list;
        for (const cungKey in dataDich) {
            const cung = dataDich[cungKey];
            if (!cung || !cung.quẻ) continue;
            for (const qName in cung.quẻ) {
                list.push({
                    cungKey: cungKey,
                    cungName: cung.name,
                    cungHanh: cung.hanh,
                    qName: qName,
                    normName: boDau(qName),
                    data: cung.quẻ[qName]
                });
            }
        }
        return list;
    }

    // Tính bậc Vượng Suy (5: Vượng, 4: Tướng, 3: Hưu, 2: Tù, 1: Tử) từ VUONG_SUY_TABLE nền
    function getRank(chi, chiTru) {
        if (!chi || !chiTru || typeof VUONG_SUY_TABLE === "undefined") return 3;
        if (!VUONG_SUY_TABLE[chi] || !VUONG_SUY_TABLE[chi][chiTru]) return 3;
        const raw = VUONG_SUY_TABLE[chi][chiTru];
        const first = raw.split(/[,+]/)[0].trim();
        if (first.indexOf("Vượng") === 0) return 5;
        if (first.indexOf("Tướng") === 0) return 4;
        if (first.indexOf("Hưu") === 0) return 3;
        if (first.indexOf("Tù") === 0) return 2;
        if (first.indexOf("Tử") === 0) return 1;
        return 3;
    }

    function getRankLabel(r) {
        return { 5: "Vượng", 4: "Tướng", 3: "Hưu", 2: "Tù", 1: "Tử" }[r] || "Hưu";
    }

    function laSinh(chiA, chiB) { return SINH_MAP[CHI_HANH[chiA]] === CHI_HANH[chiB]; }
    function laKhac(chiA, chiB) { return KHAC_MAP[CHI_HANH[chiA]] === CHI_HANH[chiB]; }
    function laXung(chiA, chiB) { return XUNG_MAP[chiA] === chiB; }
    function laHop(chiA, chiB) { return HOP_MAP[chiA] === chiB; }
    function laHai(chiA, chiB) { return HAI_MAP[chiA] === chiB; }
    function laPha(chiA, chiB) { return PHA_MAP[chiA] === chiB; }
    function laHinh(chiA, chiB) { return HINH_CHAINS.some(p => p[0] === chiA && p[1] === chiB); }

    // Lấy Tứ Trị & Tuần Không đang hiện hành trên trang
    function layBoiCanhThoiGian() {
        const g = (id) => { const e = document.getElementById(id); return e ? e.value.trim() : ""; };
        const parseChi = (s) => { const p = s.split(/\s+/).filter(Boolean); return p.length ? p[p.length - 1] : ""; };

        const nhatFull = g("mNhat");
        const nguyetFull = g("mNguyet");
        const tueFull = g("mThaiTue");
        const thoiFull = g("mThoi");

        const nhatChi = parseChi(nhatFull);
        const nguyetChi = parseChi(nguyetFull);
        const tueChi = parseChi(tueFull);
        const thoiChi = parseChi(thoiFull);

        // Tuần Không: ưu tiên m01 -> ô Tuần Không nền -> tính từ Nhật
        let tkChi = [g("m01_tkChi1"), g("m01_tkChi2")].filter(Boolean);
        if (!tkChi.length && window.LH_BRIDGE) {
            const b = window.LH_BRIDGE.collect();
            tkChi = b.tuanKhong.chi || [];
        }

        return { nhatFull, nguyetFull, tueFull, thoiFull, nhatChi, nguyetChi, tueChi, thoiChi, tkChi };
    }

    // Dựng cấu trúc 6 hào của Quẻ Chủ & Quẻ Biến ứng với một tổ hợp hào động `dongArr`
    function dungCauTrucQue(queItem, dongArr) {
        const data = queItem.data;
        const haoList = [];
        for (let h = 1; h <= 6; h++) {
            const i = h - 1;
            const nap = data.n[i];
            const chiHanh = getChiHanh(nap);
            const chi = chiHanh.split(" ")[0];
            const hanh = getHanh(chiHanh);
            const theUng = nap.includes("(Thế)") ? "Thế" : (nap.includes("(Ứng)") ? "Ứng" : "");
            haoList.push({
                hao: h,
                nap: nap,
                lucThan: tachLucThan(nap),
                chi: chi,
                hanh: hanh,
                theUng: theUng,
                isDong: dongArr.includes(h)
            });
        }

        let bienQue = null;
        if (dongArr.length > 0 && typeof findQueByCode === "function") {
            const bits = data.c.split("");
            dongArr.forEach(h => {
                const idx = 6 - h;
                bits[idx] = bits[idx] === "1" ? "0" : "1";
            });
            const found = findQueByCode(bits.join(""));
            if (found && found.data) {
                const bienHaoList = [];
                for (let h = 1; h <= 6; h++) {
                    const i = h - 1;
                    const napB = found.data.n[i];
                    const chB = getChiHanh(napB);
                    const chiB = chB.split(" ")[0];
                    const hanhB = getHanh(chB);
                    bienHaoList.push({
                        hao: h,
                        nap: napB,
                        chi: chiB,
                        hanh: hanhB,
                        lucThan: tinhLucThan(hanhB, queItem.cungHanh)
                    });
                }
                bienQue = { name: found.name, cungName: found.cung.name, haoList: bienHaoList };
            }
        }
        return { haoList, bienQue };
    }

    /* =====================================================================
     * BỘ LỌC & CHẤM ĐIỂM TỔ HỢP HÀO ĐỘNG CHO QUẺ CHẾ (KẾT HỢP M01 - M08 & MCL)
     * ===================================================================== */
    function danhGiaToHopQueChe(queItem, dongArr, dungThanChon, ctx) {
        const { haoList, bienQue } = dungCauTrucQue(queItem, dongArr);
        const haoThe = haoList.find(h => h.theUng === "Thế");
        const haoUng = haoList.find(h => h.theUng === "Ứng");
        const dsHaoDung = haoList.filter(h => h.lucThan === dungThanChon);

        // Kiểm tra Dụng Thần có nằm ở Hào Biến không nếu Quẻ Chính khuyết
        let dungBienList = [];
        if (dsHaoDung.length === 0 && bienQue) {
            dongArr.forEach(h => {
                const hb = bienQue.haoList[h - 1];
                if (hb && hb.lucThan === dungThanChon) {
                    dungBienList.push({ ...hb, tuHaoDong: h });
                }
            });
        }

        if (!haoThe || !haoUng) {
            return { hopLe: false, lyDoLoai: ["Thiếu dữ liệu Thế hoặc Ứng trong quẻ."] };
        }
        if (dsHaoDung.length === 0 && dungBienList.length === 0) {
            return { hopLe: false, lyDoLoai: [`Dụng Thần "${dungThanChon}" không hiện diện trong Quẻ Chính lẫn Hào Biến (ẩn Phục Thần, không phù hợp lập Quẻ Chế chủ động).`] };
        }

        const batOn = [];      // Các lỗi vi phạm bắt buộc loại
        const diemCong = [];   // Các điểm tốt làm tròn đẹp quẻ
        const trungTinh = [];  // Các điểm bình hòa / chấp nhận được
        let score = 50;        // Điểm nền trung tính

        const nhat = ctx.nhatChi;
        const nguyet = ctx.nguyetChi;
        const tue = ctx.tueChi;
        const tkChi = ctx.tkChi || [];

        // Tập hợp các Chi xuất hiện để check Tam Hình (Dần-Tỵ-Thân, Sửu-Tuất-Mùi)
        const allActiveChis = [nhat, nguyet, tue, haoThe.chi, haoUng.chi, ...dsHaoDung.map(d => d.chi)];
        dongArr.forEach(h => {
            allActiveChis.push(haoList[h - 1].chi);
            if (bienQue) allActiveChis.push(bienQue.haoList[h - 1].chi);
        });

        // 1. Hàm kiểm tra nội tại của 1 hào trọng điểm (Thế / Ứng / Dụng Thần)
        function kiemTraHaoTrongDiem(hObj, vaiTro) {
            const chi = hObj.chi;
            const rankNguyet = getRank(chi, nguyet);
            const rankNhat = getRank(chi, nhat);
            const isDong = hObj.isDong;
            const hb = (isDong && bienQue) ? bienQue.haoList[hObj.hao - 1] : null;

            // a) Kiểm tra Tuần Không (m01/m02/m04)
            if (tkChi.includes(chi)) {
                if (rankNguyet <= 2 && rankNhat <= 2 && !isDong) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) rơi vào CHÂN KHÔNG (Tuần Không + Hưu/Tù/Tử).`);
                } else {
                    score -= 8;
                    trungTinh.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) lâm Tuần Không (chờ xuất Không).`);
                }
            }

            // b) Kiểm tra Nhật/Nguyệt Xung - Phá (m04/m06)
            if (nguyet && laXung(nguyet, chi)) {
                const coNeoNhat = nhat && (nhat === chi || laHop(nhat, chi));
                const coNeoBien = hb && laHop(hb.chi, chi);
                if (!coNeoNhat && !coNeoBien) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị NGUYỆT PHÁ (Nguyệt ${nguyet} xung, không có dây neo Hợp/Trực).`);
                } else {
                    score -= 5;
                    trungTinh.push(`${vaiTro} bị Nguyệt xung nhưng có dây neo giữ.`);
                }
            }
            if (nhat && laXung(nhat, chi)) {
                if (rankNguyet <= 2 && !isDong) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị NHẬT PHÁ (Nhật ${nhat} xung khi đang Tù/Tử).`);
                } else if (!isDong && rankNguyet >= 4) {
                    score += 5;
                    diemCong.push(`${vaiTro} được Nhật ${nhat} xung thành ÁM ĐỘNG có lực.`);
                }
            }

            // c) Kiểm tra Nhập Mộ 3 tầng (m03)
            const moChi = MO_MAP[chi];
            if (moChi) {
                if (nhat === moChi || nguyet === moChi) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị NHẬP MỘ tại ${nhat === moChi ? "Nhật" : "Nguyệt"} (${moChi}) → bị nhốt mất lực.`);
                }
                if (!isDong) {
                    dongArr.forEach(hd => {
                        const chiD = haoList[hd - 1].chi;
                        if (chiD === moChi && !(nhat && laKhac(nhat, chiD)) && !(nguyet && laKhac(nguyet, chiD))) {
                            batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Hào Động ${hd} (${chiD}) thu vào MỘ.`);
                        }
                    });
                }
                if (isDong && hb && hb.chi === moChi) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) ĐỘNG HÓA MỘ (${hb.chi}) → tự chui vào rọ, trói buộc.`);
                }
            }

            // d) Kiểm tra Hình / Hại / Phá từ Nhật - Nguyệt (m04/m05)
            if (nguyet) {
                if (laKhac(nguyet, chi) && (!nhat || (!laSinh(nhat, chi) && nhat !== chi))) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nguyệt Lệnh (${nguyet}) khắc thương mà không có Nhật cứu.`);
                }
                if (laHinh(nguyet, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nguyệt (${nguyet}) HÌNH.`);
                }
                if (laHai(nguyet, chi)) {
                    score -= 10;
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nguyệt (${nguyet}) LỤC HẠI.`);
                }
                if (laPha(nguyet, chi) && !laXung(nguyet, chi)) {
                    score -= 6;
                    trungTinh.push(`${vaiTro} vướng Lục Phá với Nguyệt (${nguyet}).`);
                }
            }
            if (nhat) {
                if (laHinh(nhat, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nhật (${nhat}) HÌNH.`);
                }
                if (laHai(nhat, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) bị Nhật (${nhat}) LỤC HẠI.`);
                }
            }

            // e) Nếu chính hào trọng điểm này Động -> xét Hào Biến của nó (m04/m08)
            if (isDong && hb) {
                if (laKhac(hb.chi, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa HỒI ĐẦU KHẮC (${hb.chi}) → tự chuốc họa.`);
                }
                if (laXung(hb.chi, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa PHẢN NGÂM / XUNG (${hb.chi}) → bất ổn, đảo lộn.`);
                }
                if (THOAI_MAP[chi] === hb.chi) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa THOÁI THẦN (${hb.chi}) → suy yếu, lùi bước.`);
                }
                if (laHinh(hb.chi, chi) || laHai(hb.chi, chi)) {
                    batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa Hình/Hại ngược (${hb.chi}).`);
                }
                if (laSinh(hb.chi, chi)) {
                    score += 18;
                    diemCong.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động được Hào Biến (${hb.chi}) HỒI ĐẦU SINH (đại cát).`);
                }
                if (laHop(hb.chi, chi)) {
                    score += 12;
                    diemCong.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) động hóa HỢP (${hb.chi}) → bền chặt, neo giữ tốt.`);
                }
            }

            // f) Đánh giá nền Vượng Suy
            if (rankNguyet >= 4 || rankNhat >= 4) {
                score += 10;
                diemCong.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) đắc lực (${getRankLabel(rankNguyet)} tại Nguyệt, ${getRankLabel(rankNhat)} tại Nhật).`);
            } else if (rankNguyet <= 2 && rankNhat <= 2 && !isDong) {
                batOn.push(`${vaiTro} (Hào ${hObj.hao} ${chi}) quá suy nhược (Nguyệt ${getRankLabel(rankNguyet)}, Nhật ${getRankLabel(rankNhat)}).`);
            }
        }

        // Chạy kiểm tra nội tại cho Thế, Ứng và từng Dụng Thần
        kiemTraHaoTrongDiem(haoThe, "THẾ");
        if (haoUng.hao !== haoThe.hao) kiemTraHaoTrongDiem(haoUng, "ỨNG");
        dsHaoDung.forEach(hd => {
            if (hd.hao !== haoThe.hao && hd.hao !== haoUng.hao) {
                kiemTraHaoTrongDiem(hd, `DỤNG THẦN (${dungThanChon})`);
            }
        });

        // Kiểm tra Tam Hình hội đủ 3 chi
        TAM_HINH_SETS.forEach(set => {
            if (set.every(c => allActiveChis.includes(c))) {
                batOn.push(`Hội đủ TAM HÌNH (${set.join(" - ")}) giữa Tứ Trị và các hào trọng điểm.`);
            }
        });

        // 2. Kiểm tra tương tác của HÀO ĐỘNG và HÀO BIẾN lên Thế - Ứng - Dụng Thần
        const mucTieuList = [
            { obj: haoThe, ten: "THẾ" },
            { obj: haoUng, ten: "ỨNG" },
            ...dsHaoDung.map(d => ({ obj: d, ten: `DỤNG THẦN (${dungThanChon})` }))
        ];

        dongArr.forEach(hDongNum => {
            const hDong = haoList[hDongNum - 1];
            const hBien = bienQue ? bienQue.haoList[hDongNum - 1] : null;

            // Kiểm tra Hào Biến có bị Tứ Trị khắc xung nát hoặc Hồi đầu khắc Hào Động không
            if (hBien) {
                if (laKhac(hBien.chi, hDong.chi) && hDong.hao !== haoThe.hao && !dsHaoDung.some(d => d.hao === hDong.hao)) {
                    // Nếu Hào Động này vốn đang sinh cho Thế hoặc Dụng mà bị Hồi đầu khắc -> mất lực cứu
                    if (laSinh(hDong.chi, haoThe.chi) || dsHaoDung.some(d => laSinh(hDong.chi, d.chi))) {
                        score -= 8;
                        trungTinh.push(`Hào Động ${hDongNum} (${hDong.chi}) sinh trợ nhưng bị Biến (${hBien.chi}) hồi đầu khắc nên lực giảm.`);
                    }
                }
            }

            mucTieuList.forEach(mt => {
                // Bỏ qua chính nó (đã xét ở phần nội tại trên)
                if (mt.obj.hao === hDong.hao) return;

                // Tác động từ Hào Động -> Mục tiêu (Thế / Ứng / Dụng)
                if (laKhac(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) KHẮC trực tiếp ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laXung(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) XUNG vào ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laHinh(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) HÌNH ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laHai(hDong.chi, mt.obj.chi)) {
                    batOn.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) LỤC HẠI ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }

                if (laSinh(hDong.chi, mt.obj.chi)) {
                    score += 15;
                    diemCong.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) SINH cho ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }
                if (laHop(hDong.chi, mt.obj.chi)) {
                    score += 10;
                    diemCong.push(`Hào Động ${hDongNum} (${hDong.lucThan} ${hDong.chi}) LỤC HỢP với ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                }

                // Tác động từ Hào Biến -> Mục tiêu (Thế / Ứng / Dụng)
                if (hBien) {
                    if (laKhac(hBien.chi, mt.obj.chi)) {
                        batOn.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) KHẮC ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laXung(hBien.chi, mt.obj.chi)) {
                        batOn.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) XUNG ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laHinh(hBien.chi, mt.obj.chi) || laHai(hBien.chi, mt.obj.chi)) {
                        batOn.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) HÌNH/HẠI ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laSinh(hBien.chi, mt.obj.chi)) {
                        score += 12;
                        diemCong.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) SINH cho ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                    if (laHop(hBien.chi, mt.obj.chi)) {
                        score += 8;
                        diemCong.push(`Hào Biến vị trí ${hDongNum} (${hBien.lucThan} ${hBien.chi}) LỤC HỢP với ${mt.ten} (Hào ${mt.obj.hao} ${mt.obj.chi}).`);
                    }
                }
            });
        });

        // 3. Đối chiếu chéo với MCL_CORE (Module Chiến Lược) nếu động 1 hào
        let mclVerdict = "";
        if (dongArr.length === 1 && window.MCL_CORE && typeof window.MCL_CORE.phanTich === "function") {
            try {
                const kqCL = window.MCL_CORE.phanTich({
                    que: { name: queItem.qName, cung: dataDich[queItem.cungKey], data: queItem.data },
                    hao: dongArr[0],
                    dt: dungThanChon
                });
                if (kqCL && kqCL.ok && kqCL.verdict) {
                    mclVerdict = kqCL.verdict;
                    if (/🚨|❌/.test(mclVerdict)) {
                        batOn.push(`Module Chiến Lược cảnh báo bất ổn: ${mclVerdict}`);
                    } else if (/✅|🟢/.test(mclVerdict)) {
                        score += 15;
                        diemCong.push(`Module Chiến Lược xác nhận thuận: ${mclVerdict}`);
                    }
                }
            } catch (e) { /* bỏ qua nếu MCL_CORE thiếu Tứ Trị */ }
        }

        // 4. Phân loại kết quả cuối cùng
        const khongHai = batOn.length === 0;
        let xepHang = "LOAI";
        let nhanXepHang = "❌ LOẠI (Có yếu tố gây hại / bất ổn)";

        if (khongHai) {
            if (diemCong.length >= 2 && score >= 75) {
                xepHang = "S";
                nhanXepHang = "🌟 HẠNG S — TRÒN ĐẸP MỸ MÃN (Thế - Ứng - Dụng được trợ lực & an toàn tuyệt đối)";
            } else {
                xepHang = "A";
                nhanXepHang = "✅ HẠNG A — AN TOÀN / KHÔNG HẠI (Thế - Ứng - Dụng ổn định, không bị hại)";
            }
        }

        return {
            hopLe: khongHai,
            xepHang,
            nhanXepHang,
            score,
            dongArr,
            bienQueName: bienQue ? bienQue.name : "(Quẻ Tĩnh)",
            haoThe,
            haoUng,
            dsHaoDung,
            dungBienList,
            batOn,
            diemCong,
            trungTinh,
            mclVerdict
        };
    }

    /* =====================================================================
     * GIAO DIỆN UI (GẮN QUA moduleSlot() CỦA total.html)
     * ===================================================================== */
    const lucThanOpts = LUC_THAN_LIST.map(lt => `<option value="${lt}">${lt}</option>`).join("");

    const boxHtml = `
        <div class="header" style="border-bottom: 1px solid var(--gold); padding: 5px 0 10px 0; margin-bottom: 15px; display:flex; justify-content:space-between; align-items:center;">
            <h1 style="font-size: 1.1rem; color: var(--gold); margin: 0; text-transform: uppercase;">MODULE TÍNH QUẺ CHẾ (TỔNG HỢP M01–M08)</h1>
            <button type="button" id="mqc_toggleBtn" class="btn-secondary" style="width:auto; margin:0; padding:4px 10px; font-size:0.7rem;">&#9650; Thu gọn</button>
        </div>

        <div id="mqc_body">
            <p style="font-size:0.72rem; color:#aaa; margin:0 0 12px; line-height:1.45;">
                Nhập tên Quẻ muốn chế (gõ tắt không dấu như <b>"thien thuy"</b>, <b>"hoa thien"</b> để tự điền), chọn <b>Dụng Thần</b> cần cầu. Hệ thống sẽ quét toàn bộ phương án Hào Động dựa trên Tứ Trị &amp; logic <b>m01–m08 + Chiến Lược</b> để tìm hào động giúp <b>Thế - Ứng - Dụng Thần</b> an toàn tuyệt đối (không Mộ, Xung, Phá, Hình, Hại) hoặc tròn đẹp mỹ mãn.
            </p>

            <div class="m-grid">
                <div class="input-suggest-box" style="position:relative;">
                    <label>Tên Quẻ Chế (Tự động sửa &amp; điền)</label>
                    <input type="text" id="mqc_tenQue" placeholder="Vd: thien thuy, hoa thien..." autocomplete="off">
                    <div id="mqc_sugQue" class="suggestions-list"></div>
                </div>
                <div class="input-suggest-box">
                    <label>Dụng Thần Trọng Điểm Cần Ổn</label>
                    <select id="mqc_dungThan">
                        ${lucThanOpts}
                    </select>
                </div>
            </div>

            <div class="m-grid" style="margin-top:6px;">
                <div class="input-suggest-box">
                    <label>Phạm Vi Quét Hào Động</label>
                    <select id="mqc_cheDoQuet">
                        <option value="1">1 Hào Động (Chuẩn Chiến Lược — Khuyên dùng)</option>
                        <option value="1_2">1 Hào Động + 2 Hào Động (Mở rộng)</option>
                        <option value="0_1">Bao gồm cả Quẻ Tĩnh (0 hào) &amp; 1 Hào Động</option>
                    </select>
                </div>
                <div class="input-suggest-box" style="display:flex; align-items:flex-end;">
                    <label style="font-size:0.72rem; cursor:pointer; padding-bottom:10px;">
                        <input type="checkbox" id="mqc_dongBoNen" checked> Tự đồng bộ Quẻ &amp; Hào Động tốt nhất lên Form Nền
                    </label>
                </div>
            </div>

            <div id="mqc_queMatchedInfo" style="font-size:0.75rem; color:var(--gold); margin:6px 0 10px; min-height:18px;"></div>

            <button type="button" class="m-btn-process" id="mqc_tinhBtn">⚡ TÌM HÀO ĐỘNG CHO QUẺ CHẾ</button>
            <textarea id="mqc_output" class="m-output-box" readonly></textarea>
            <button type="button" class="btn-copy" id="mqc_copyBtn" style="display:none; margin-top:10px;">📋 SAO CHÉP KẾT QUẢ QUẺ CHẾ</button>
            <div class="fallback-box" id="mqc_fallbackBox">
                <textarea id="mqc_fallbackText" readonly></textarea>
                <div class="fallback-hint">Trình duyệt chặn copy tự động — bấm vào ô trên để chọn hết rồi copy thủ công</div>
            </div>
        </div>
    `;

    const box = moduleSlot(boxHtml);
    const $ = (id) => box.querySelector("#" + id);

    let danhMuc64 = [];
    let selectedQueItem = null;

    function initDanhMuc() {
        if (danhMuc64.length === 0) danhMuc64 = layDanhMuc64Que();
    }

    // Thu gọn / Mở rộng
    $("mqc_toggleBtn").addEventListener("click", function () {
        const body = $("mqc_body");
        const hidden = body.style.display === "none";
        body.style.display = hidden ? "block" : "none";
        this.innerHTML = hidden ? "&#9650; Thu gọn" : "&#9660; Mở rộng";
    });

    $("mqc_output").addEventListener("click", function () { this.select(); });
    $("mqc_fallbackText").addEventListener("click", function () { this.select(); });

    // Tìm khớp quẻ thông minh (Autocomplete + Auto-correct)
    function timQueKhop(rawInput) {
        initDanhMuc();
        const q = boDau(rawInput);
        if (!q) return [];
        const tokens = q.split(" ").filter(Boolean);

        // Ưu tiên khớp chính xác hoàn toàn -> bắt đầu bằng cụm từ -> chứa đủ các từ khóa
        const exact = danhMuc64.filter(item => item.normName === q);
        if (exact.length) return exact;

        const starts = danhMuc64.filter(item => item.normName.startsWith(q));
        const containsAll = danhMuc64.filter(item =>
            !item.normName.startsWith(q) && tokens.every(tk => item.normName.includes(tk))
        );
        return [...starts, ...containsAll];
    }

    function chonQueItem(item, updateInputText) {
        selectedQueItem = item;
        if (updateInputText) $("mqc_tenQue").value = item.qName;
        $("mqc_sugQue").style.display = "none";
        $("mqc_queMatchedInfo").innerHTML = `✔ Đã nhận diện: <b>${item.qName}</b> — Họ <b>${item.cungName}</b> (${item.cungHanh})`;
    }

    // Sự kiện gõ tên quẻ -> gợi ý & auto-correct
    $("mqc_tenQue").addEventListener("input", function () {
        const raw = this.value;
        const sugBox = $("mqc_sugQue");
        sugBox.innerHTML = "";
        selectedQueItem = null;

        const matches = timQueKhop(raw);
        if (!raw.trim() || matches.length === 0) {
            sugBox.style.display = "none";
            $("mqc_queMatchedInfo").innerHTML = raw.trim()
                ? `<span style="color:#e07;">⚠ Không tìm thấy quẻ khớp với "${raw}"</span>`
                : "";
            return;
        }

        // Nếu chỉ có đúng 1 quẻ duy nhất khớp -> nhận diện sẵn ngay
        if (matches.length === 1) {
            selectedQueItem = matches[0];
            $("mqc_queMatchedInfo").innerHTML = `✔ Khớp duy nhất: <b>${matches[0].qName}</b> (Họ ${matches[0].cungName} - ${matches[0].cungHanh}) — nhấn Enter hoặc bấm Tính để tự điền.`;
        } else {
            $("mqc_queMatchedInfo").innerHTML = `Gợi ý ${matches.length} quẻ (chọn hoặc gõ thêm): <b>${matches[0].qName}</b>...`;
        }

        matches.slice(0, 10).forEach(item => {
            const div = document.createElement("div");
            div.className = "suggestion-item";
            div.innerText = `${item.qName} (Họ ${item.cungName})`;
            div.addEventListener("click", function () {
                chonQueItem(item, true);
            });
            sugBox.appendChild(div);
        });
        sugBox.style.display = "block";
    });

    // Khi rời ô nhập (blur) hoặc nhấn Enter -> tự động Auto-fill tên quẻ khớp nhất
    $("mqc_tenQue").addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            const matches = timQueKhop(this.value);
            if (matches.length > 0) chonQueItem(matches[0], true);
            $("mqc_tinhBtn").click();
        }
    });
    $("mqc_tenQue").addEventListener("blur", function () {
        setTimeout(() => {
            $("mqc_sugQue").style.display = "none";
            if (!selectedQueItem && this.value.trim()) {
                const matches = timQueKhop(this.value);
                if (matches.length > 0) chonQueItem(matches[0], true);
            }
        }, 180);
    });

    // Đồng bộ Quẻ Chế & Hào Động lên Form Nền total.html
    function dongBoLenFormNen(queItem, dongArr) {
        const selCung = document.getElementById("selectCung");
        const selQue = document.getElementById("selectQue");
        if (!selCung || !selQue) return;

        selCung.value = queItem.cungKey;
        selCung.dispatchEvent(new Event("change"));

        setTimeout(() => {
            selQue.value = queItem.qName;
            selQue.dispatchEvent(new Event("change"));

            // Cập nhật biến selectedDong toàn cục & giao diện hào động nếu hàm nền tồn tại
            if (typeof selectedDong !== "undefined" && Array.isArray(selectedDong)) {
                selectedDong.length = 0;
                dongArr.forEach(h => selectedDong.push(h));
                if (typeof renderQue === "function") renderQue();
            }
        }, 30);
    }

    // Xử lý chính: Quét & xuất kết quả Quẻ Chế
    $("mqc_tinhBtn").addEventListener("click", function () {
        const rawQue = $("mqc_tenQue").value.trim();
        if (!selectedQueItem && rawQue) {
            const matches = timQueKhop(rawQue);
            if (matches.length > 0) chonQueItem(matches[0], true);
        }
        if (!selectedQueItem) {
            alert("Vui lòng nhập tên Quẻ muốn chế (ví dụ: thiên thủy, hỏa thiên...).");
            return;
        }

        const ctx = layBoiCanhThoiGian();
        if (!ctx.nhatChi || !ctx.nguyetChi) {
            alert("Vui lòng nhập đầy đủ Nhật Thần và Nguyệt Lệnh ở phần Tứ Trị phía trên để hệ thống kiểm tra Mộ, Xung, Phá, Vượng Suy!");
            return;
        }

        const dungThan = $("mqc_dungThan").value;
        const cheDoQuet = $("mqc_cheDoQuet").value;

        // Tạo danh sách các tổ hợp hào động cần thử
        const toHopList = [];
        if (cheDoQuet === "0_1") toHopList.push([]);
        for (let h = 1; h <= 6; h++) toHopList.push([h]);
        if (cheDoQuet === "1_2") {
            for (let h1 = 1; h1 <= 5; h1++) {
                for (let h2 = h1 + 1; h2 <= 6; h2++) {
                    toHopList.push([h1, h2]);
                }
            }
        }

        const ketQuaTatCa = toHopList.map(dongArr =>
            danhGiaToHopQueChe(selectedQueItem, dongArr, dungThan, ctx)
        );

        const hopLeList = ketQuaTatCa
            .filter(k => k.hopLe)
            .sort((a, b) => b.score - a.score);

        const biLoaiList = ketQuaTatCa.filter(k => !k.hopLe);

        // Nếu bật tự đồng bộ -> đẩy phương án tốt nhất (hoặc quẻ chủ) lên Form Nền
        if ($("mqc_dongBoNen").checked) {
            const bestDong = hopLeList.length > 0 ? hopLeList[0].dongArr : [];
            dongBoLenFormNen(selectedQueItem, bestDong);
        }

        // Xây dựng báo cáo kết quả text thuần
        let out = `=== KẾT QUẢ TÍNH QUẺ CHẾ (TỔNG HỢP LOGIC M01–M08 & CHIẾN LƯỢC) ===\n`;
        out += `• Quẻ Chủ Chế   : ${selectedQueItem.qName} (Họ ${selectedQueItem.cungName} - ${selectedQueItem.cungHanh})\n`;
        out += `• Dụng Thần Cầu : ${dungThan}\n`;
        out += `• Tứ Trị Áp Dụng: Nhật ${ctx.nhatFull || ctx.nhatChi} | Nguyệt ${ctx.nguyetFull || ctx.nguyetChi}` +
               (ctx.tueFull ? ` | Tuế ${ctx.tueFull}` : ``) +
               (ctx.thoiFull ? ` | Thời ${ctx.thoiFull}` : ``) + `\n`;
        out += `• Tuần Không    : ${ctx.tkChi.length ? ctx.tkChi.join(", ") : "Không có"}\n\n`;

        if (hopLeList.length > 0) {
            out += `✅ TÌM THẤY ${hopLeList.length} PHƯƠNG ÁN HÀO ĐỘNG AN TOÀN / ĐẸP CHO QUẺ CHẾ:\n`;
            out += `========================================================================\n`;
            hopLeList.forEach((item, idx) => {
                const dongLabel = item.dongArr.length === 0
                    ? "QUẺ TĨNH (Không hào động)"
                    : `ĐỘNG HÀO ${item.dongArr.join(", ")} -> Biến Quẻ: ${item.bienQueName}`;
                out += `\n[#${idx + 1}] ${dongLabel}\n`;
                out += `    Xếp loại : ${item.nhanXepHang} (Điểm tổng hợp: ${item.score})\n`;
                out += `    Trục chính: Thế (Hào ${item.haoThe.hao} ${item.haoThe.lucThan} ${item.haoThe.chi}) | Ứng (Hào ${item.haoUng.hao} ${item.haoUng.lucThan} ${item.haoUng.chi}) | Dụng: ${item.dsHaoDung.map(d => `Hào ${d.hao} (${d.chi})`).join(", ")}\n`;

                if (item.diemCong.length > 0) {
                    out += `    + Điểm Cát / Trợ Lực:\n`;
                    item.diemCong.forEach(c => { out += `      • ${c}\n`; });
                } else {
                    out += `    + Điểm Cát / Trợ Lực: Không có lực sinh trợ đặc biệt (trạng thái bình hòa tự nhiên).\n`;
                }

                if (item.trungTinh.length > 0) {
                    out += `    ~ Lưu ý nhẹ (không gây hại):\n`;
                    item.trungTinh.forEach(t => { out += `      • ${t}\n`; });
                }
                out += `    ✔ Cam kết an toàn: Tuyệt đối KHÔNG xung, phá, khắc, hình, hại hay nhập Mộ lên Thế - Ứng - ${dungThan}.\n`;
            });
        } else {
            out += `⚠️ CẢNH BÁO: KHÔNG CÓ PHƯƠNG ÁN HÀO ĐỘNG NÀO TRONG QUẺ "${selectedQueItem.qName}" ĐẠT CHUẨN AN TOÀN TUYỆT ĐỐI VỚI TỨ TRỊ HIỆN TẠI!\n`;
            out += `Lý do: Tại thời điểm Nhật ${ctx.nhatChi} / Nguyệt ${ctx.nguyetChi}, bản thân trục Thế - Ứng - ${dungThan} của quẻ này đã vướng Mộ/Phá/Khắc từ Tứ Trị hoặc mọi hào động đều gây bất lợi.\n`;
            out += `=> Khuyến nghị: Đổi sang tên Quẻ Chế khác hoặc đổi sang khung giờ/ngày Tứ Trị khác.\n`;
        }

        if (biLoaiList.length > 0) {
            out += `\n--- CHI TIẾT CÁC PHƯƠNG ÁN ĐÃ BỊ LOẠI DO GÂY HẠI / BẤT ỔN (${biLoaiList.length} phương án) ---\n`;
            biLoaiList.forEach(item => {
                const dongLabel = item.dongArr.length === 0 ? "Quẻ Tĩnh" : `Động Hào ${item.dongArr.join(", ")} (Biến ${item.bienQueName})`;
                out += `• ${dongLabel}:\n`;
                item.batOn.forEach(err => { out += `   - [BẤT ỔN] ${err}\n`; });
            });
        }

        out += `\n=== HẾT KẾT QUẢ TÍNH QUẺ CHẾ ===`;

        window.M_QUECHE_DATA = {
            que: selectedQueItem,
            dungThan: dungThan,
            tuTri: ctx,
            hopLe: hopLeList,
            biLoai: biLoaiList
        };

        const outEl = $("mqc_output");
        outEl.value = out;
        outEl.style.display = "block";
        $("mqc_copyBtn").style.display = "block";
        $("mqc_fallbackBox").style.display = "none";
    });

    // Nút Copy kết quả
    $("mqc_copyBtn").addEventListener("click", function () {
        const text = $("mqc_output").value;
        if (!text) return;
        const btn = $("mqc_copyBtn");
        function showSuccess() {
            $("mqc_fallbackBox").style.display = "none";
            btn.innerText = "✅ ĐÃ SAO CHÉP KẾT QUẢ QUẺ CHẾ!";
            setTimeout(() => { btn.innerText = "📋 SAO CHÉP KẾT QUẢ QUẺ CHẾ"; }, 2000);
        }
        function showFallback() {
            const fb = $("mqc_fallbackBox");
            const ta = $("mqc_fallbackText");
            ta.value = text;
            fb.style.display = "block";
            ta.focus();
            ta.select();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(showSuccess).catch(showFallback);
        } else {
            showFallback();
        }
    });

})();
