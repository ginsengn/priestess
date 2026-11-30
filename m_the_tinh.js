/* =========================================================================
 * m_the_tinh.js — MODULE THỂ TÍNH HỢP NHẤT (mchienluoc + tracuu)
 * -------------------------------------------------------------------------
 * Vai trò: Xây dựng nền tảng Thể tính chung (hình thái tương tác năng lượng):
 *   Thế - Ứng - Động (0..4 hào) - Biến - Dụng Thần (kể cả Dụng=Thế & Phục Thần)
 *   + Định danh hình thái: Nguyên / Kỵ / Cừu / Tiết / Tiến Thần / Thoái Thần.
 *
 * Kiến trúc mở cho các module Dụng tính nạp sau (Tứ Trị, Trường Sinh, Xung,
 * Phá, Ám động, Mộ, Tuyệt, Hình, Hại...):
 *   - Xuất chuẩn object tại: window.LH_THE_TINH.lastResult
 *   - Phát sự kiện DOM: window.dispatchEvent(new CustomEvent("lh:thetinh:updated", { detail }))
 *   - Giữ tương thích ngược: window.MCL_CORE & window.TRACUU_CORE
 *
 * Load SAU total.html core (dataDich, moduleSlot, VUONG_SUY_TABLE...) & calendar-core.
 * ========================================================================= */
(function () {
    "use strict";

    if (typeof dataDich === "undefined" || typeof moduleSlot !== "function") {
        console.error("m_the_tinh.js: thiếu dataDich / moduleSlot của file gốc — module không chạy.");
        return;
    }

    /* ===================== 1. HẰNG SỐ NGŨ HÀNH & ĐỊA CHI ===================== */
    const CHI_HANH = {
        "Tý": "Thủy", "Hợi": "Thủy", "Dần": "Mộc", "Mão": "Mộc",
        "Tỵ": "Hỏa", "Ngọ": "Hỏa", "Thân": "Kim", "Dậu": "Kim",
        "Sửu": "Thổ", "Thìn": "Thổ", "Mùi": "Thổ", "Tuất": "Thổ"
    };
    const CHI_LIST = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
    const CAN_LIST = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
    const SINH = { "Kim": "Thủy", "Thủy": "Mộc", "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim" };
    const KHAC = { "Kim": "Mộc", "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim" };

    // Cặp Tiến Thần / Thoái Thần chuẩn Lục Hào (cùng ngũ hành, tiến/lùi 1 vị trí chính)
    const TIEN_THAN_PAIRS = {
        "Hợi": "Tý", "Dần": "Mão", "Tỵ": "Ngọ", "Thân": "Dậu",
        "Sửu": "Thìn", "Thìn": "Mùi", "Mùi": "Tuất"
    };
    const THOAI_THAN_PAIRS = {
        "Tý": "Hợi", "Mão": "Dần", "Ngọ": "Tỵ", "Dậu": "Thân",
        "Thìn": "Sửu", "Mùi": "Thìn", "Tuất": "Mùi"
    };

    const DUNG_THAN_BASE = ["Phụ Mẫu", "Huynh Đệ", "Tử Tôn", "Thê Tài", "Quan Quỷ"];
    const DUNG_THAN_SOI = ["Phụ Mẫu", "Huynh Đệ", "Tử Tôn", "Thê Tài", "Quan Quỷ", "Thế"];
    const ROLE_NAME = { T: "Thế", U: "Ứng", D: "Hào Động", B: "Hào Biến", Y: "Dụng Thần" };
    const CYCLE_LUC_THAN = ["Thanh Long", "Chu Tước", "Câu Trần", "Đằng Xà", "Bạch Hổ", "Huyền Vũ"];
    const SCORE_PASS = 70;

    /* ===================== 2. TIỆN ÍCH CHUẨN HÓA ===================== */
    function fold(s) {
        return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
    }

    const ALL_QUE = [];
    Object.keys(dataDich).forEach(cungKey => {
        Object.keys(dataDich[cungKey].quẻ).forEach(qName => {
            ALL_QUE.push({
                name: qName,
                fold: fold(qName),
                cungKey: cungKey,
                cung: dataDich[cungKey],
                data: dataDich[cungKey].quẻ[qName]
            });
        });
    });

    function parseCanChi(str) {
        const t = String(str || "").normalize("NFC").trim().split(/\s+/).filter(Boolean);
        if (t.length >= 2) {
            let chi = t[1]; if (chi === "Tị") chi = "Tỵ";
            return { can: t[0], chi: CHI_LIST.indexOf(chi) >= 0 ? chi : "" };
        }
        if (t.length === 1) {
            let tok = t[0]; if (tok === "Tị") tok = "Tỵ";
            if (CHI_LIST.indexOf(tok) >= 0) return { can: "", chi: tok };
            if (CAN_LIST.indexOf(tok) >= 0) return { can: tok, chi: "" };
        }
        return { can: "", chi: "" };
    }

    function parseDMY(str) {
        const m = String(str || "").trim().match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
        if (!m) return null;
        const d = +m[1], mo = +m[2], y = +m[3];
        if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
        return { day: d, month: mo, year: y };
    }

    function startDeityIndex(canStr) {
        const i = CAN_LIST.indexOf(canStr);
        if (i === 0 || i === 1) return 0;
        if (i === 2 || i === 3) return 1;
        if (i === 4) return 2;
        if (i === 5) return 3;
        if (i === 6 || i === 7) return 4;
        if (i === 8 || i === 9) return 5;
        return 0;
    }

    function anLucThanThu(nhatCan) {
        const start = startDeityIndex(nhatCan);
        const map = {};
        for (let h = 1; h <= 6; h++) map[h] = CYCLE_LUC_THAN[(start + h - 1) % 6];
        return map;
    }

    function parseLine(n, pos) {
        const clean = n.replace(/\(Thế\)|\(Ứng\)/g, "").trim();
        const w = clean.split(/\s+/);
        const chi = w[w.length - 2];
        const hanh = (typeof getHanh === "function" ? getHanh(w[w.length - 1]) : null) || CHI_HANH[chi] || "";
        return {
            pos: pos,
            lt: w.slice(0, -2).join(" "),
            chi: chi,
            hanh: hanh,
            the: /\(Thế\)/.test(n),
            ung: /\(Ứng\)/.test(n),
            isBien: false,
            isPhuc: false
        };
    }

    function buildBienMulti(chu, cung, haos) {
        if (!haos || !haos.length || typeof findQueByCode !== "function") return null;
        const arr = chu.c.split("");
        haos.forEach(h => {
            const bit = 6 - h;
            arr[bit] = arr[bit] === "1" ? "0" : "1";
        });
        const qb = findQueByCode(arr.join(""));
        if (!qb || !qb.data) return null;
        const bienLines = {};
        haos.forEach(h => {
            const i = h - 1;
            const nb = qb.data.n[i].replace(/\(Thế\)|\(Ứng\)/g, "").trim().split(/\s+/);
            const chiB = nb[nb.length - 2];
            const hanhB = (typeof getHanh === "function" ? getHanh(nb[nb.length - 1]) : null) || CHI_HANH[chiB] || "";
            const ltB = (typeof tinhLucThan === "function") ? tinhLucThan(hanhB, cung.hanh) : nb.slice(0, -2).join(" ");
            bienLines[h] = { pos: h, chi: chiB, hanh: hanhB, lt: ltB, isBien: true, isPhuc: false, the: false, ung: false };
        });
        return { name: qb.name, data: qb.data, lines: bienLines };
    }

    /* ===================== 3. ĐỘNG HỌC NGŨ HÀNH & THẦN SÁT HÌNH THÁI ===================== */
    function relDir(a, b) {
        if (!a || !b || !a.hanh || !b.hanh) return { type: "none" };
        if (a.hanh === b.hanh) return { type: "hoa" };
        if (SINH[a.hanh] === b.hanh) return { from: "a", type: "sinh" };
        if (KHAC[a.hanh] === b.hanh) return { from: "a", type: "khac" };
        if (SINH[b.hanh] === a.hanh) return { from: "b", type: "sinh" };
        if (KHAC[b.hanh] === a.hanh) return { from: "b", type: "khac" };
        return { type: "none" };
    }

    // Định danh Nguyên Thần / Kỵ Thần / Cừu Thần / Tiết Thần theo hành Dụng Thần
    function xacDinhVaiTroThan(lineHanh, dungHanh) {
        if (!lineHanh || !dungHanh) return [];
        const tags = [];
        if (lineHanh === dungHanh) tags.push("Tỷ Hòa Dụng");
        if (SINH[lineHanh] === dungHanh) tags.push("Nguyên Thần"); // Sinh Dụng
        if (KHAC[lineHanh] === dungHanh) tags.push("Kỵ Thần");     // Khắc Dụng
        if (SINH[dungHanh] === lineHanh) tags.push("Tiết Thần");   // Dụng sinh ra -> hao khí Dụng
        // Cừu Thần: Khắc Nguyên Thần (tức cũng là hành sinh Kỵ Thần)
        const nguyenHanh = Object.keys(SINH).find(h => SINH[h] === dungHanh);
        if (nguyenHanh && KHAC[lineHanh] === nguyenHanh) tags.push("Cừu Thần");
        return tags;
    }

    // Kiểm tra Tiến Thần / Thoái Thần giữa hào Động D và hào Biến B
    function kiemTraTienThoai(D, B) {
        if (!D || !B || !D.chi || !B.chi) return null;
        if (TIEN_THAN_PAIRS[D.chi] === B.chi) return "Tiến Thần (" + D.chi + "→" + B.chi + ")";
        if (THOAI_THAN_PAIRS[D.chi] === B.chi) return "Thoái Thần (" + D.chi + "→" + B.chi + ")";
        return null;
    }

    function allowed(actor, target, type) {
        if (actor === "B") return ["T", "U", "D", "Y"].indexOf(target) !== -1 ? "ok" : "skip";
        if (actor === "D") {
            if (["T", "U", "Y"].indexOf(target) !== -1) return "ok";
            if (target === "B") return type === "sinh" ? "ok" : "noeffect";
            return "skip";
        }
        if (actor === "T") return ["U", "D", "Y"].indexOf(target) !== -1 ? "ok" : "skip";
        if (actor === "U") return ["T", "D", "Y"].indexOf(target) !== -1 ? "ok" : "skip";
        if (actor === "Y") return ["T", "U", "D", "B"].indexOf(target) !== -1 ? "ok" : "skip";
        return "skip";
    }

    const HOA_TEXT = "tỷ hòa (cùng ngũ hành): tiệm tiến, không bay như diều nhưng cũng không như thuyền gặp sóng";
    function meaning(a, t, type, ctx) {
        const cap = a === "B" ? "cấp 2" : "cấp 1";
        if (type === "hoa") return HOA_TEXT + ".";
        const key = a + ">" + t;
        switch (key) {
            case "T>U": return type === "sinh" ? "hao tổn, thất thoát, lòn cúi, quỵ lụy." : "có chút thuận lợi ban đầu.";
            case "U>T": return type === "khac" ? "không lợi từ khởi đầu đến kết thúc." : "có điểm thuận lợi, được giúp sức, được hỗ trợ.";
            case "D>T": case "B>T":
                return type === "khac" ? "biến động gây nguy hại (" + cap + (a === "B" ? ", lớn hơn cấp 1" : "") + ")."
                    : "biến động " + cap + " thuận lợi, nâng đỡ Chủ Thể.";
            case "D>U": case "B>U": {
                let s = type === "khac"
                    ? "biến động " + cap + " gây hại cho đối tượng/môi trường xung quanh Thế."
                    : "biến động " + cap + " sinh trợ cho đối tượng/điều kiện bên ngoài Thế.";
                if (ctx && ctx.UT === "Usinh") {
                    s += type === "khac" ? " Vì Ứng sinh Thế nên nguy hại này ảnh hưởng XẤU cho Thế."
                        : " Vì Ứng sinh Thế nên đồng minh được tiếp sức, có lợi cho Thế.";
                } else if (ctx && ctx.UT === "Ukhac") {
                    s += type === "khac" ? " Vì Ứng khắc Thế nay bị kìm bớt → chút TÍCH CỰC cho Thế."
                        : " Vì Ứng khắc Thế nên cản trở được tiếp lực, bất lợi cho Thế.";
                }
                return s;
            }
            case "T>D": return type === "sinh" ? "Thế phải sinh cho biến động cấp 1 = bỏ công mà lợi chẳng bao nhiêu." : "Thế chế ngự được biến động cấp 1.";
            case "U>D": return type === "sinh" ? "bên ngoài (Ứng) tiếp sức cho biến động cấp 1." : "bên ngoài (Ứng) kìm chế biến động cấp 1.";
            case "B>D": return type === "sinh" ? "biến động cấp 2 tiếp sức cho biến động cấp 1." : "biến động cấp 2 kìm chế/phá biến động cấp 1.";
            case "D>B": return type === "sinh" ? "biến động cấp 1 sinh sang biến động cấp 2." : "KHÔNG có hiệu lực: hào Động không thể khắc hào Biến.";
            case "D>Y": case "B>Y":
                return type === "sinh" ? "thuận lợi " + cap + " về đối tượng đang xét (Dụng Thần)." : "bất lợi " + cap + " về đối tượng đang xét (Dụng Thần).";
            case "Y>D": case "Y>B": {
                const c2 = t === "B" ? "cấp 2" : "cấp 1";
                return type === "sinh" ? "đối tượng cần xét sinh cho biến động " + c2 + "." : "đối tượng cần xét khắc/kìm chế biến động " + c2 + ".";
            }
            case "Y>T": return type === "sinh" ? "đối tượng cần xét sinh cho Chủ Thể = có lợi." : "đối tượng cần xét khắc Chủ Thể = bất lợi.";
            case "Y>U": return type === "sinh" ? "đối tượng cần xét sinh cho bên ngoài Chủ Thể." : "đối tượng cần xét khắc bên ngoài Chủ Thể.";
            case "T>Y": return type === "sinh" ? "Thế phải sinh cho đối tượng = bỏ công mà lợi chẳng bao nhiêu." : "Thế khắc đối tượng: chế ngự được, có chút thuận lợi.";
            case "U>Y": return type === "sinh" ? "điều kiện bên ngoài sinh trợ đối tượng đang xét." : "điều kiện bên ngoài khắc/cản trở đối tượng đang xét.";
            default: return "";
        }
    }

    /* ===================== 4. VƯỢNG SUY NỀN & BOX CÂN NHẮC ===================== */
    function layCapVuongSuy(chi, chiTru, tenTru) {
        if (!chi || !chiTru) return { chuoi: null, cap: null, diem: 50 };
        if (typeof VUONG_SUY_TABLE === "undefined" || !VUONG_SUY_TABLE[chi] || !VUONG_SUY_TABLE[chi][chiTru]) {
            return { chuoi: null, cap: null, diem: 50 };
        }
        const raw = VUONG_SUY_TABLE[chi][chiTru];
        const chuoi = (typeof resolveVuongSuy === "function") ? resolveVuongSuy(raw, tenTru) : String(raw);
        let cap = "Huu", diem = 55;
        if (chuoi.indexOf("Vượng") >= 0) { cap = "Vuong"; diem = 90; }
        else if (chuoi.indexOf("Tướng") >= 0) { cap = "Tuong"; diem = 78; }
        else if (chuoi.indexOf("Hưu") >= 0) { cap = "Huu"; diem = 55; }
        else if (chuoi.indexOf("Tù") >= 0) { cap = "Tu"; diem = 35; }
        else if (chuoi.indexOf("Tử") >= 0) { cap = "Tu_status"; diem = 20; }
        return { chuoi: chuoi, cap: cap, diem: diem };
    }

    function mediumLabel(diem) {
        if (diem >= 70) return "Medium+";
        if (diem >= 55) return "Cận Medium";
        return "Dưới Medium";
    }

    function buildBoxCanNhac(lines) {
        const box = [];
        let tk = [];
        if (window.LH_BRIDGE && typeof window.LH_BRIDGE.collect === "function") {
            try {
                const B = window.LH_BRIDGE.collect();
                if (B.tuanKhong && B.tuanKhong.chi) tk = B.tuanKhong.chi.slice();
            } catch (e) { /* ignore */ }
        }
        if (!tk.length && window.M02_DATA && window.M02_DATA.tuanKhongChi) {
            tk = window.M02_DATA.tuanKhongChi.slice();
        }
        if (!tk.length) {
            const el1 = document.getElementById("m01_tkChi1");
            const el2 = document.getElementById("m01_tkChi2");
            tk = [el1 && el1.value, el2 && el2.value].filter(Boolean);
        }
        if (tk.length) {
            lines.forEach(p => {
                if (tk.indexOf(p.chi) >= 0) {
                    box.push({ loai: "TuanKhong", hao: p.pos, tomTat: "H" + p.pos + " " + p.lt + " " + p.chi + " lâm Tuần Không [" + tk.join(",") + "]", nguon: "m01/bridge/m02" });
                }
            });
        } else {
            box.push({ loai: "TuanKhong", hao: null, tomTat: "Chưa nạp module Tuần Không — chờ module Dụng tính đối chiếu.", nguon: "—" });
        }

        if (window.M03_DATA && Array.isArray(window.M03_DATA.danhSachHaoMo) && window.M03_DATA.danhSachHaoMo.length) {
            window.M03_DATA.danhSachHaoMo.forEach(item => {
                box.push({ loai: "Mo", hao: item.hao, tomTat: "H" + item.hao + " kẹt Mộ " + (item.moTarget || ""), nguon: "m03" });
            });
        } else {
            box.push({ loai: "Mo", hao: null, tomTat: "Chưa nạp module Mộ — chờ module Dụng tính đối chiếu.", nguon: "—" });
        }

        if (window.LucHaoModules && window.LucHaoModules.m06 && window.LucHaoModules.m06.results) {
            const res = window.LucHaoModules.m06.results;
            [1, 2, 3, 4, 5, 6].forEach(h => {
                const r = res[h];
                if (r && r.ketLuan && /Phá|Ám Động|XUNG/i.test(r.ketLuan)) {
                    box.push({ loai: "Pha", hao: h, tomTat: "H" + h + ": " + r.ketLuan, nguon: "m06" });
                }
            });
        } else {
            box.push({ loai: "Pha", hao: null, tomTat: "Chưa nạp module Xung/Phá/Ám động — chờ module Dụng tính đối chiếu.", nguon: "—" });
        }
        return box;
    }

    /* ===================== 5. ENGINE ĐÁNH GIÁ THỂ TÍNH CHUNG ===================== */
    // Phân tích ma trận 1 hào động chi tiết (giữ nguyên chuẩn logic cũ của mchienluoc)
    function phanTichDonHaoChiTiet(qEntry, haoDong, dtLT, nhatChi, nguyetChi) {
        const chu = qEntry.data;
        const i = haoDong - 1;
        const lines = chu.n.map((n, k) => parseLine(n, k + 1));
        const T = lines.find(l => l.the);
        const U = lines.find(l => l.ung);
        const D = lines[i];
        if (!T || !U || !D) return { ok: false, loi: "Thiếu dữ liệu Thế/Ứng/Động." };

        const bien = buildBienMulti(chu, qEntry.cung, [haoDong]);
        const B = bien && bien.lines[haoDong] ? bien.lines[haoDong] : null;

        const Ys = [];
        let yFromBien = false;
        if (dtLT) {
            lines.forEach(l => { if (l.lt === dtLT) Ys.push(l); });
            if (!Ys.length && B && B.lt === dtLT) { Ys.push(B); yFromBien = true; }
        }

        const roles = [{ r: "T", e: T }, { r: "U", e: U }, { r: "D", e: D }];
        if (B) roles.push({ r: "B", e: B });
        Ys.forEach(y => { if (!y.isBien) roles.push({ r: "Y", e: y }); });

        const sameLine = (x, y) => !x.e.isBien && !y.e.isBien && x.e.pos === y.e.pos;
        const relUT = relDir(U, T);
        const ctx = {
            UT: relUT.type === "hoa" ? "hoa"
                : (relUT.from === "a" ? (relUT.type === "sinh" ? "Usinh" : "Ukhac")
                    : (relUT.type === "sinh" ? "Tsinh" : "Tkhac"))
        };

        const PAIR_GROUPS = [
            { title: "THẾ ↔ ỨNG", pairs: [["T", "U"]] },
            { title: "HÀO ĐỘNG (cấp 1) ↔ THẾ / ỨNG", pairs: [["D", "T"], ["D", "U"]] },
            { title: "HÀO BIẾN (cấp 2) ↔ THẾ / ỨNG / HÀO ĐỘNG", pairs: [["B", "T"], ["B", "U"], ["B", "D"]] },
            { title: "DỤNG THẦN ĐỘC LẬP ↔ CÁC HÀO", pairs: [["T", "Y"], ["U", "Y"], ["D", "Y"], ["B", "Y"]] }
        ];

        const E = [];
        let body = "";
        const L = (e) => (e.lt ? e.lt + " " : "") + e.chi + (e.hanh ? " " + e.hanh : "") + (e.pos ? " (H" + e.pos + ")" : "");

        PAIR_GROUPS.forEach(g => {
            let gText = "";
            g.pairs.forEach(pr => {
                roles.filter(x => x.r === pr[0]).forEach(x => {
                    roles.filter(y => y.r === pr[1]).forEach(y => {
                        if (sameLine(x, y)) return;
                        const rd = relDir(x.e, y.e);
                        if (rd.type === "none") return;
                        let actor, target, type;
                        if (rd.type === "hoa") {
                            if ((x.r === "B" && (y.r === "T" || y.r === "U")) || (y.r === "B" && (x.r === "T" || x.r === "U"))) return;
                            actor = x; target = y; type = "hoa";
                        } else {
                            actor = rd.from === "a" ? x : y;
                            target = rd.from === "a" ? y : x;
                            type = rd.type;
                            const al = allowed(actor.r, target.r, type);
                            if (al === "skip") return;
                            if (al === "noeffect") {
                                gText += "• [" + ROLE_NAME[actor.r] + "] " + L(actor.e) + "  KHẮC  [" + ROLE_NAME[target.r] + "] " + L(target.e) +
                                    "\n    → " + meaning(actor.r, target.r, type, ctx) + "\n";
                                return;
                            }
                        }
                        E.push({ a: actor.r, ae: actor.e, t: target.r, te: target.e, type: type });
                        const verb = type === "sinh" ? "SINH" : type === "khac" ? "KHẮC" : "TỶ HÒA với";
                        gText += "• [" + ROLE_NAME[actor.r] + "] " + L(actor.e) + "  " + verb + "  [" + ROLE_NAME[target.r] + "] " + L(target.e) +
                            "\n    → " + meaning(actor.r, target.r, type, ctx) + "\n";
                    });
                });
            });
            if (gText) body += "\n" + g.title + "\n" + gText;
        });

        const toT = E.filter(x => x.t === "T" && x.type !== "hoa");
        const sinhIn = toT.filter(x => x.type === "sinh");
        const khacIn = toT.filter(x => x.type === "khac");

        let s1 = 0, nguyHiem = false;
        if (khacIn.length === 0) s1 = sinhIn.length > 0 ? 1 : 0;
        else if (sinhIn.length > khacIn.length) s1 = 1;
        else if (sinhIn.length === khacIn.length) s1 = 0;
        else { s1 = -1; if (khacIn.length >= 2) nguyHiem = true; }

        let s21 = 0;
        const eUT = E.find(x => (x.a === "U" && x.t === "T") || (x.a === "T" && x.t === "U"));
        if (eUT) {
            if (eUT.type === "hoa") s21 = 0;
            else if ((eUT.a === "U" && eUT.type === "khac") || (eUT.a === "T" && eUT.type === "sinh")) s21 = -1;
            else s21 = 1;
        }

        const dbToT = E.filter(x => x.t === "T" && (x.a === "D" || x.a === "B") && x.type !== "hoa");
        const dbKhac = dbToT.filter(x => x.type === "khac");
        const s22 = dbKhac.length ? -1 : 1;

        const yList = Ys.slice();
        if (yFromBien && B) yList.push(B);
        const st23 = [];
        let hoaY = false;
        yList.forEach(y => {
            if (!y.isBien && y.pos === T.pos) return;
            const rd = relDir(y, T);
            if (rd.type === "hoa") { if (!y.isBien) hoaY = true; return; }
            if (y.isBien && rd.from !== "a") return;
            if (rd.from === "a") st23.push(rd.type === "sinh" ? 1 : -1);
            else st23.push(rd.type === "sinh" ? -1 : 1);
        });
        let s23 = 0;
        if (st23.length) {
            const g = st23.filter(v => v > 0).length, b = st23.filter(v => v < 0).length;
            s23 = b === 0 ? 1 : (g === 0 ? -1 : 0);
        }
        const s24 = hoaY ? 1 : 0;
        const eTD = E.find(x => x.a === "T" && x.t === "D" && x.type === "sinh");
        const s25 = eTD ? -1 : 0;

        const others = [s21, s22, s25].concat(dtLT && yList.length ? [s23, s24] : []);
        const goods = others.filter(v => v > 0).length;
        const bads = others.filter(v => v < 0).length;

        let verdict;
        if (nguyHiem) verdict = "🚨 NGUY HIỂM — TIÊU CỰC, dễ THẤT BẠI.";
        else if (s1 < 0) verdict = "❌ TIÊU CỰC — NGUY HẠI (nền tảng 1 của Thế không vững).";
        else if (s1 > 0) {
            if (bads === 0) verdict = "✅ THUẬN LỢI, ổn, có thể đạt tích cực & hy vọng.";
            else if (goods > bads) verdict = "🟢 KHÁ THUẬN LỢI nhưng còn trở ngại (" + bads + " điểm bất lợi).";
            else if (goods === bads) verdict = "⚖ GIẰNG CO — có lợi có hại ngang nhau.";
            else verdict = "❌ TIÊU CỰC — Thế khá ổn nhưng điều kiện còn lại bất lợi.";
        } else {
            const net = goods - bads;
            if (net >= 2) verdict = "🟢 THUẬN LỢI NHẸ.";
            else if (net === 1) verdict = "🟢 HƠI THUẬN LỢI.";
            else if (net === 0) verdict = "⚖ TRUNG TÍNH — tiệm tiến.";
            else verdict = "❌ TIÊU CỰC — bất lợi.";
        }

        return {
            ok: true, body: body, verdict: verdict, nguyHiem: nguyHiem,
            nenTang: { s1: s1, s21: s21, s22: s22, s23: s23, s24: s24, s25: s25 },
            goods: goods, bads: bads, edges: E
        };
    }

    /**
     * Hàm đánh giá Thể tính tổng hợp cho 1 cấu hình (0..4 hào động, hỗ trợ Dụng=Thế & Phục Thần)
     */
    function evaluateStructure(opts) {
        const qEntry = opts.que;
        const haos = (opts.haos || []).slice().sort((a, b) => a - b);
        const tuTri = opts.tuTri || {};
        const dtRaw = opts.dt || "";
        const quanCase = dtRaw === "Quan Quỷ" ? (opts.quanCase || "cat") : null;
        const threshold = opts.threshold || SCORE_PASS;
        const phucManual = opts.phucManual || null;

        const chu = qEntry.data;
        const lines = chu.n.map((n, k) => parseLine(n, k + 1));
        const T = lines.find(l => l.the);
        const U = lines.find(l => l.ung);
        if (!T || !U) return null;

        const bien = buildBienMulti(chu, qEntry.cung, haos);

        // Xác định Dụng Thần
        let dungObj = null;
        let dungPhu = [];
        let dungFromPhuc = false;
        let dungFromBien = false;

        if (!dtRaw || dtRaw === "Thế") {
            dungObj = T;
        } else {
            const hits = lines.filter(l => l.lt === dtRaw);
            if (hits.length) {
                dungObj = hits.find(h => h.the) || hits[0];
                dungPhu = hits.filter(h => h !== dungObj);
            } else if (bien) {
                const bHit = Object.values(bien.lines).find(b => b.lt === dtRaw);
                if (bHit) {
                    dungObj = bHit;
                    dungFromBien = true;
                }
            }
            if (!dungObj && phucManual && phucManual.chi) {
                dungFromPhuc = true;
                dungObj = {
                    pos: phucManual.pos || 0,
                    lt: phucManual.lt || dtRaw,
                    chi: phucManual.chi,
                    hanh: CHI_HANH[phucManual.chi] || "",
                    the: false, ung: false, isBien: false, isPhuc: true
                };
            }
        }

        if (!dungObj) return null; // Không có Dụng Thần hợp lệ

        // Vượng suy sơ bộ (tính trên Nguyệt hoặc bình quân Nguyệt+Nhật nếu đủ cả hai)
        function calcVS(e) {
            if (!e || !e.chi) return { chuoi: "—", diem: 50 };
            const parts = [];
            let sum = 0, cnt = 0;
            if (tuTri.nguyetChi) {
                const v = layCapVuongSuy(e.chi, tuTri.nguyetChi, "Nguyệt");
                if (v.chuoi) { parts.push("Nguyệt:" + v.chuoi); sum += v.diem; cnt++; }
            }
            if (tuTri.nhatChi && opts.includeNhatInVS) {
                const v = layCapVuongSuy(e.chi, tuTri.nhatChi, "Nhật");
                if (v.chuoi) { parts.push("Nhật:" + v.chuoi); sum += v.diem; cnt++; }
            }
            return { chuoi: parts.join(" | ") || "—", diem: cnt ? Math.round(sum / cnt) : 50 };
        }

        const vsT = calcVS(T);
        const vsY = calcVS(dungObj);
        const vsU = calcVS(U);

        const theOk = vsT.diem >= 55;
        const dungOk = vsY.diem >= 55;

        if (opts.strictGate && (!theOk || !dungOk)) {
            return {
                pass: false,
                score: 0,
                reason: !theOk ? "Thế dưới Medium (Vượng/Suy)" : "Dụng dưới Medium (Vượng/Suy)",
                breakdown: null
            };
        }

        // Tính điểm tương tác hình thái (Thế - Ứng - Động - Biến - Dụng)
        let tacDiem = 70;
        const tacNotes = [];
        const maTranTuongTac = [];

        function applyRel(a, b, label, shortPair, weight) {
            if (!a || !b) return;
            if (!a.isBien && !b.isBien && !a.isPhuc && !b.isPhuc && a.pos === b.pos) return;
            const rd = relDir(a, b);
            if (rd.type === "none") return;
            if (rd.type === "hoa") {
                tacNotes.push(label + ": tỷ hòa");
                tacDiem += 2 * weight;
                maTranTuongTac.push({ pair: shortPair, type: "tyHoa", actor: a.lt, target: b.lt });
                return;
            }
            const actorIsA = rd.from === "a";
            const actor = actorIsA ? a : b;
            const victim = actorIsA ? b : a;
            const type = rd.type;
            maTranTuongTac.push({ pair: shortPair, type: type, actor: actor.lt + " " + actor.chi, target: victim.lt + " " + victim.chi });

            if (type === "khac") {
                if (victim === T || (victim.pos === T.pos && !victim.isBien && !victim.isPhuc)) {
                    tacDiem -= 18 * weight;
                    tacNotes.push(label + ": KHẮC hướng Thế (−)");
                } else if (victim === dungObj || (victim.pos === dungObj.pos && victim.lt === dungObj.lt)) {
                    tacDiem -= 14 * weight;
                    tacNotes.push(label + ": KHẮC hướng Dụng (−)");
                } else if (victim === U || (victim.pos === U.pos && !victim.isBien && !victim.isPhuc)) {
                    tacDiem -= 6 * weight;
                    tacNotes.push(label + ": KHẮC hướng Ứng (− nhẹ)");
                } else if (actor === T || actor === dungObj) {
                    tacDiem += 4 * weight;
                    tacNotes.push(label + ": Thế/Dụng KHẮC đối phương (+ nhẹ)");
                } else {
                    tacNotes.push(label + ": chiều KHẮC " + shortPair);
                }
            } else if (type === "sinh") {
                if (victim === T || victim === dungObj) {
                    tacDiem += 10 * weight;
                    tacNotes.push(label + ": SINH trợ " + (victim === T ? "Thế" : "Dụng") + " (+)");
                } else if (victim === U || (victim.pos === U.pos && !victim.isBien && !victim.isPhuc)) {
                    tacDiem += 3 * weight;
                    tacNotes.push(label + ": SINH hướng Ứng (+ nhẹ)");
                } else if (actor === T || actor === dungObj) {
                    tacDiem -= 6 * weight;
                    tacNotes.push(label + ": " + (actor === T ? "Thế" : "Dụng") + " SINH xuất / Tiết khí (− nhẹ)");
                } else {
                    tacNotes.push(label + ": chiều SINH " + shortPair);
                }
            }
        }

        applyRel(T, dungObj, "Thế↔Dụng", "Thế/Dụng", 1.2);
        applyRel(T, U, "Thế↔Ứng", "Thế/Ứng", 1.0);
        applyRel(U, dungObj, "Ứng↔Dụng", "Ứng/Dụng", 0.9);

        const thuMap = anLucThanThu(tuTri.nhatCan || "");
        const dongDetails = [];
        const thanSatMap = {};

        lines.forEach(l => {
            thanSatMap[l.pos] = xacDinhVaiTroThan(l.hanh, dungObj.hanh);
        });

        haos.forEach(h => {
            const D = lines[h - 1];
            const vsD = calcVS(D);
            const B = bien && bien.lines[h] ? bien.lines[h] : null;
            const vsB = B ? calcVS(B) : null;
            const tienThoai = kiemTraTienThoai(D, B);

            applyRel(D, T, "Động H" + h + "↔Thế", "Động/Thế", 1.1);
            applyRel(D, dungObj, "Động H" + h + "↔Dụng", "Động/Dụng", 1.1);
            applyRel(D, U, "Động H" + h + "↔Ứng", "Động/Ứng", 0.7);

            if (B) {
                applyRel(B, T, "Biến H" + h + "↔Thế", "Biến/Thế", 1.0);
                applyRel(B, dungObj, "Biến H" + h + "↔Dụng", "Biến/Dụng", 1.0);
                applyRel(B, D, "Biến H" + h + "↔Động H" + h, "Biến/Động", 0.8);
                if (tienThoai && tienThoai.indexOf("Tiến Thần") === 0) {
                    if (D.lt === dungObj.lt || SINH[D.hanh] === dungObj.hanh) { tacDiem += 6; tacNotes.push("H" + h + " hóa " + tienThoai + " (+)"); }
                    if (KHAC[D.hanh] === dungObj.hanh) { tacDiem -= 6; tacNotes.push("Kỵ Thần H" + h + " hóa " + tienThoai + " (−)"); }
                } else if (tienThoai && tienThoai.indexOf("Thoái Thần") === 0) {
                    if (D.lt === dungObj.lt || SINH[D.hanh] === dungObj.hanh) { tacDiem -= 6; tacNotes.push("H" + h + " hóa " + tienThoai + " (−)"); }
                    if (KHAC[D.hanh] === dungObj.hanh) { tacDiem += 5; tacNotes.push("Kỵ Thần H" + h + " hóa " + tienThoai + " (+)"); }
                }
            }

            dongDetails.push({
                h: h,
                D: D,
                vsD: vsD,
                B: B,
                vsB: vsB,
                thu: thuMap[h],
                thanSat: thanSatMap[h] || [],
                tienThoai: tienThoai
            });
        });

        // Lục Thần thú
        const thuThe = thuMap[T.pos];
        const thuDung = dungObj.pos ? thuMap[dungObj.pos] : null;
        let thuDiem = 70;
        const thuNotes = [];

        if (dtRaw === "Quan Quỷ") {
            if (quanCase === "hung") {
                if (thuDung !== "Thanh Long") { thuDiem -= 25; thuNotes.push("Hung: Quan không lâm Thanh Long (−)"); }
                else { thuDiem += 8; thuNotes.push("Hung: Quan lâm Thanh Long (+)"); }
                if (haos.some(h => lines[h - 1].lt === "Quan Quỷ")) { thuDiem -= 30; thuNotes.push("Hung: Quan phát động (− nặng)"); }
                if (thuDung === "Bạch Hổ") { thuDiem -= 20; thuNotes.push("Hung: Quan lâm Bạch Hổ (−)"); }
            } else {
                if (thuDung === "Bạch Hổ") { thuDiem -= 28; thuNotes.push("Cát: Quan lâm Bạch Hổ (−)"); }
                if (thuDung === "Thanh Long") { thuDiem += 10; thuNotes.push("Cát: Quan lâm Thanh Long (+)"); }
            }
        } else {
            if (thuThe === "Bạch Hổ") { thuDiem -= 8; thuNotes.push("Thế lâm Bạch Hổ (−)"); }
            haos.forEach(h => {
                if (thuMap[h] === "Bạch Hổ") { thuDiem -= 10; thuNotes.push("Hào động H" + h + " lâm Bạch Hổ (−)"); }
                if (lines[h - 1].lt === "Quan Quỷ") { thuDiem -= 12; thuNotes.push("Quan Quỷ H" + h + " phát động (−)"); }
            });
        }

        let score = Math.round(
            vsT.diem * 0.25 +
            vsY.diem * 0.25 +
            Math.max(0, Math.min(100, tacDiem)) * 0.30 +
            Math.max(0, Math.min(100, thuDiem)) * 0.20
        );

        if (vsU.diem < 40) score -= 3;
        dongDetails.forEach(d => {
            if (d.vsD && d.vsD.diem >= 70) score += 2;
            if (d.vsB && d.vsB.diem >= 70) score += 2;
            if (d.vsB && d.vsB.diem < 40) score -= 2;
        });

        // Nếu đúng 1 hào động, hòa thêm kết quả chi tiết từ phanTichDonHaoChiTiet
        let donHaoDetail = null;
        if (haos.length === 1) {
            const dtForDetail = (dtRaw === "Thế" || dungFromPhuc) ? "" : dtRaw;
            donHaoDetail = phanTichDonHaoChiTiet(qEntry, haos[0], dtForDetail, tuTri.nhatChi, tuTri.nguyetChi);
            if (donHaoDetail && donHaoDetail.ok && !opts.strictGate) {
                if (donHaoDetail.nenTang.s1 > 0) score += 3;
                if (donHaoDetail.nenTang.s1 < 0) score -= 5;
                if (donHaoDetail.nguyHiem) score -= 8;
            }
        }

        if (!opts.strictGate) {
            if (!theOk) score = Math.min(score, 54);
            if (!dungOk) score = Math.min(score, 54);
        }

        score = Math.max(0, Math.min(100, score));
        const pass = score >= threshold && theOk && dungOk &&
            !(dtRaw === "Quan Quỷ" && quanCase === "cat" && thuDung === "Bạch Hổ");

        const boxNhac = buildBoxCanNhac(lines);

        return {
            pass: pass,
            score: score,
            medium: mediumLabel(score),
            reason: pass ? "Đạt Thể tính sơ khảo" : "Dưới ngưỡng / chưa đạt điều kiện nền",
            que: { name: qEntry.name, cungName: qEntry.cung.name, cungHanh: qEntry.cung.hanh, code: chu.c },
            queBien: bien ? { name: bien.name, code: bien.data.c } : null,
            haos: haos,
            tuTri: tuTri,
            dtRaw: dtRaw,
            quanCase: quanCase,
            thanhTo: {
                the: { pos: T.pos, lt: T.lt, chi: T.chi, hanh: T.hanh, vs: vsT, thu: thuThe, medium: mediumLabel(vsT.diem), thanSat: thanSatMap[T.pos] || [] },
                dung: {
                    pos: dungObj.pos, lt: dungObj.lt, chi: dungObj.chi, hanh: dungObj.hanh,
                    vs: vsY, thu: thuDung, medium: mediumLabel(vsY.diem),
                    isPhuc: dungFromPhuc, isBien: dungFromBien, isThe: dtRaw === "Thế" || dungObj === T,
                    phu: dungPhu.map(p => p.pos)
                },
                ung: { pos: U.pos, lt: U.lt, chi: U.chi, hanh: U.hanh, vs: vsU, medium: mediumLabel(vsU.diem), thanSat: thanSatMap[U.pos] || [] },
                dongList: dongDetails,
                allLines: lines.map(l => ({
                    pos: l.pos, lt: l.lt, chi: l.chi, hanh: l.hanh,
                    the: l.the, ung: l.ung, thu: thuMap[l.pos],
                    thanSat: thanSatMap[l.pos] || [],
                    bien: bien && bien.lines[l.pos] ? bien.lines[l.pos] : null
                }))
            },
            maTranTuongTac: maTranTuongTac,
            tacNotes: tacNotes,
            thuNotes: thuNotes,
            donHaoDetail: donHaoDetail,
            boxCanNhac: boxNhac
        };
    }

    function publishResult(res) {
        if (!res) return;
        window.LH_THE_TINH.lastResult = res;
        window.TC_LAST_RESULT = res;
        try {
            window.dispatchEvent(new CustomEvent("lh:thetinh:updated", { detail: res }));
        } catch (e) { /* ignore */ }
    }

    /* ===================== 6. GIAO DIỆN HỢP NHẤT (2 TAB) ===================== */
    const boxHtml = `
        <div class="header" style="border-bottom:1px solid var(--gold);padding:5px 0 10px 0;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <h1 style="font-size:1.1rem;margin:0;">Module Thể Tính — Soi &amp; Tìm Hào Động Quẻ Chế</h1>
            <button type="button" class="btn-secondary" id="tt_toggle" style="margin:0;padding:6px 12px;">📦 Thu Gọn</button>
        </div>
        <div id="tt_body">
            <div style="display:flex;gap:8px;margin-bottom:14px;">
                <button type="button" class="btn-secondary" id="tt_tabSoi" style="flex:1;margin:0;">⚔️ Soi Quẻ Chế (0–4 hào động)</button>
                <button type="button" class="btn-secondary" id="tt_tabTim" style="flex:1;margin:0;">🔍 Quét Tìm Quẻ (≤1 hào động)</button>
            </div>

            <!-- ================= TAB 1: SOI QUẺ CHẾ (0..4 HÀO ĐỘNG) ================= -->
            <div id="tt_panelSoi">
                <p style="font-size:0.72rem;color:#888;margin:0 0 12px;line-height:1.45;">
                    Kiểm tra cấu hình <b>1 quẻ</b> (tĩnh hoặc 1–4 hào động), định danh <b>Nguyên / Kỵ / Cừu / Tiết / Tiến–Thoái Thần</b> và xuất dữ liệu chuẩn cho các module Dụng tính nạp sau.
                </p>
                <div class="input-suggest-box">
                    <label>Tên Quẻ (gõ không dấu cũng được)</label>
                    <input type="text" id="tt_que" placeholder="vd: Hỏa Địa Tấn / thien phong cau..." autocomplete="off">
                    <div id="tt_sug" class="suggestions-list"></div>
                </div>
                <div id="tt_hoInfo" style="font-size:0.75rem;color:#888;margin:-4px 0 12px;">Họ Quẻ: —</div>

                <label>Hào động (tối đa 4 — không chọn = Quẻ Tĩnh)</label>
                <div id="tt_haoBox" style="display:flex;flex-wrap:wrap;gap:10px 16px;margin:6px 0 12px;font-size:0.85rem;">
                    ${[1, 2, 3, 4, 5, 6].map(h =>
                        `<label style="cursor:pointer;user-select:none;"><input type="checkbox" class="tt_hao" value="${h}"> Hào ${h}</label>`
                    ).join("")}
                </div>
                <div id="tt_haoWarn" style="font-size:0.72rem;color:#e74c3c;display:none;margin:-6px 0 10px;">Chỉ được chọn tối đa 4 hào động.</div>

                <label>Dụng Thần</label>
                <select id="tt_dt">
                    <option value="">-- Mặc định (lấy Thế) --</option>
                    ${DUNG_THAN_SOI.map(d => `<option value="${d}">${d}${d === "Thế" ? " (an ổn bản thân)" : ""}</option>`).join("")}
                </select>

                <div id="tt_quanBox" style="display:none;margin:8px 0;padding:8px;border:1px solid #444;border-radius:8px;">
                    <label style="margin:0;">Case Quan Quỷ</label>
                    <select id="tt_quanCase">
                        <option value="cat">Cát thần — cần Quan có khí; không lâm Bạch Hổ</option>
                        <option value="hung">Hung thần — không muốn Quan có lực; ưu tiên lâm Thanh Long &amp; tĩnh</option>
                    </select>
                </div>

                <div id="tt_phucBox" style="margin:10px 0;padding:10px;border:1px dashed #666;border-radius:8px;display:none;">
                    <div style="font-size:0.8rem;color:var(--gold);margin-bottom:6px;">Dụng Thần không lộ trên quẻ — nhập Phục Thần (thủ công)</div>
                    <div class="m-grid">
                        <div>
                            <label>Lục Thân Phục</label>
                            <select id="tt_phucLT">
                                ${DUNG_THAN_BASE.map(d => `<option value="${d}">${d}</option>`).join("")}
                            </select>
                        </div>
                        <div>
                            <label>Địa Chi Phục</label>
                            <select id="tt_phucChi">
                                <option value="">-- Chọn Chi --</option>
                                ${CHI_LIST.map(c => `<option value="${c}">${c}</option>`).join("")}
                            </select>
                        </div>
                    </div>
                    <label style="margin-top:6px;">Vị trí hào Phục (1–6, tuỳ chọn)</label>
                    <select id="tt_phucPos">
                        <option value="">-- Không chỉ định --</option>
                        ${[1, 2, 3, 4, 5, 6].map(h => `<option value="${h}">Hào ${h}</option>`).join("")}
                    </select>
                </div>

                <label style="margin-top:10px;">Nguồn Tứ Trị</label>
                <select id="tt_timeSrc">
                    <option value="form">Lấy từ Form Nền (Lập Thời phía trên)</option>
                    <option value="dl">Dương lịch (ngày + giờ Chi) → calendar-core</option>
                    <option value="manual">Nhập Can Chi thủ công</option>
                </select>
                <div id="tt_timeDL" style="display:none;margin-top:8px;">
                    <div class="m-grid">
                        <div><label>Ngày DL (D/M/YYYY)</label><input type="text" id="tt_ngayDL" placeholder="vd: 30/11/2026"></div>
                        <div>
                            <label>Giờ Chi</label>
                            <select id="tt_gioChi">
                                <option value="">-- --</option>
                                ${CHI_LIST.map(c => `<option value="${c}">${c}</option>`).join("")}
                            </select>
                        </div>
                    </div>
                </div>
                <div id="tt_timeManual" style="display:none;margin-top:8px;">
                    <div class="m-grid">
                        <div><label>Thời (Can Chi)</label><input type="text" id="tt_mThoi" placeholder="Ất Tỵ"></div>
                        <div><label>Nhật</label><input type="text" id="tt_mNhat" placeholder="Nhâm Thân"></div>
                    </div>
                    <div class="m-grid">
                        <div><label>Nguyệt</label><input type="text" id="tt_mNguyet" placeholder="Mậu Thìn"></div>
                        <div><label>Tuế</label><input type="text" id="tt_mTue" placeholder="Kỷ Hợi"></div>
                    </div>
                </div>
                <div id="tt_timePreview" style="font-size:0.75rem;color:#aaa;margin:8px 0 4px;">Tứ Trị: —</div>

                <button class="m-btn-process" id="tt_runBtn">⚔️ TÍNH THỂ TÍNH &amp; LUẬN GIAO HÒA</button>
                <textarea id="tt_output" class="m-output-box" readonly></textarea>
                <button class="btn-copy" id="tt_copyBtn" style="display:none;">📋 SAO CHÉP KẾT QUẢ</button>
                <div class="fallback-box" id="tt_fallbackBox">
                    <textarea id="tt_fallbackText" readonly></textarea>
                    <div class="fallback-hint">Chọn hết ô trên rồi Ctrl+C nếu trình duyệt chặn copy</div>
                </div>
            </div>

            <!-- ================= TAB 2: QUÉT TÌM QUẺ ================= -->
            <div id="tt_panelTim" style="display:none;">
                <p style="font-size:0.72rem;color:#888;margin:0 0 12px;line-height:1.45;">
                    Quét 64 quẻ × (tĩnh hoặc đúng 1 hào động) theo <b>Dụng Thần</b> &amp; khoảng thời gian để tìm ứng viên đạt ngưỡng Thể tính (~70%).
                </p>
                <label>Dụng Thần cần tìm</label>
                <select id="tt_tim_dt">
                    <option value="">-- Chọn Dụng Thần --</option>
                    ${DUNG_THAN_BASE.map(d => `<option value="${d}">${d}</option>`).join("")}
                </select>
                <div id="tt_tim_quanBox" style="display:none;margin:8px 0 12px;padding:10px;border:1px solid #444;border-radius:8px;">
                    <label style="margin:0 0 6px;">Case Quan Quỷ</label>
                    <select id="tt_tim_quanCase">
                        <option value="cat">Cát thần — cần Quan có khí; không lâm Bạch Hổ</option>
                        <option value="hung">Hung thần — không muốn Quan có lực; bắt buộc lâm Thanh Long; ưu tiên không phát động</option>
                    </select>
                </div>
                <label style="margin-top:8px;">Nguồn Tứ Trị</label>
                <select id="tt_tim_nguonTime">
                    <option value="form">Dùng Tứ Trị đang nhập ở Form Nền (1 mốc)</option>
                    <option value="range">Khoảng Dương lịch A → B (calendar-core)</option>
                </select>
                <div id="tt_tim_rangeBox" style="display:none;margin-top:10px;">
                    <div class="m-grid">
                        <div><label>Từ ngày (D/M/YYYY)</label><input type="text" id="tt_tim_from" placeholder="vd: 1/12/2026"></div>
                        <div><label>Đến ngày (D/M/YYYY)</label><input type="text" id="tt_tim_to" placeholder="vd: 15/12/2026"></div>
                    </div>
                    <div class="m-grid">
                        <div>
                            <label>Giờ Chi (cố định)</label>
                            <select id="tt_tim_gio">
                                <option value="">-- Không cố định --</option>
                                ${CHI_LIST.map(c => `<option value="${c}">${c}</option>`).join("")}
                            </select>
                        </div>
                        <div>
                            <label>Bước quét</label>
                            <select id="tt_tim_step">
                                <option value="1">Mỗi ngày</option>
                                <option value="3">Mỗi 3 ngày</option>
                                <option value="7">Mỗi 7 ngày</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="m-grid" style="margin-top:10px;">
                    <div>
                        <label>Hào động xét</label>
                        <select id="tt_tim_haoMode">
                            <option value="all">Tĩnh + cả 6 vị trí (1 hào)</option>
                            <option value="dong_only">Chỉ cấu hình có đúng 1 hào động</option>
                            <option value="tinh_only">Chỉ quẻ tĩnh</option>
                            <option value="1">Chỉ động Hào 1</option>
                            <option value="2">Chỉ động Hào 2</option>
                            <option value="3">Chỉ động Hào 3</option>
                            <option value="4">Chỉ động Hào 4</option>
                            <option value="5">Chỉ động Hào 5</option>
                            <option value="6">Chỉ động Hào 6</option>
                        </select>
                    </div>
                    <div>
                        <label>Ngưỡng sơ khảo (điểm)</label>
                        <input type="number" id="tt_tim_threshold" value="70" min="50" max="95" style="width:100%;padding:10px;border-radius:8px;border:1px solid #444;background:#252525;color:#fff;box-sizing:border-box;">
                    </div>
                </div>
                <label style="display:block;margin-top:10px;font-size:0.75rem;">
                    <input type="checkbox" id="tt_tim_requireCleanBox"> Chỉ hiện ứng viên Box Cân Nhắc “sạch” (không cờ Không–Phá–Mộ đã biết)
                </label>
                <button class="m-btn-process" id="tt_tim_runBtn">🔍 QUÉT TÌM QUẺ ĐẠT SƠ KHẢO</button>
                <div id="tt_tim_status" style="font-size:0.75rem;color:#888;margin:6px 0;"></div>

                <div id="tt_tim_viewBar" style="display:none;margin:10px 0;padding:10px;border:1px solid #444;border-radius:8px;">
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                        <button type="button" class="btn-secondary" id="tt_tim_modeTen" style="margin:0;flex:1;">📜 Menu Tên Quẻ (BẬT)</button>
                        <button type="button" class="btn-secondary" id="tt_tim_modeList" style="margin:0;flex:1;opacity:0.55;">📑 Menu Xem List (TẮT)</button>
                    </div>
                    <div id="tt_tim_tenBox">
                        <label>Chọn tên quẻ đã tìm được</label>
                        <select id="tt_tim_tenSelect"><option value="">-- Tất cả (rút gọn) --</option></select>
                        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
                            <button type="button" class="btn-secondary" id="tt_tim_tenShow" style="margin:0;">Xem chi tiết quẻ đã chọn</button>
                            <button type="button" class="btn-secondary" id="tt_tim_tenNext40" style="margin:0;display:none;">Xem Tiếp (41…)</button>
                        </div>
                    </div>
                    <div id="tt_tim_listBox" style="display:none;margin-top:4px;">
                        <label>Chọn List (mỗi list tối đa 10 quẻ)</label>
                        <select id="tt_tim_listSelect"><option value="0">List 1 (quẻ 1–10)</option></select>
                        <button type="button" class="btn-secondary" id="tt_tim_listShow" style="margin:8px 0 0;">Xem List đã chọn</button>
                    </div>
                </div>

                <textarea id="tt_tim_output" class="m-output-box" readonly></textarea>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
                    <button class="btn-copy" id="tt_tim_copyBtn" style="display:none;margin:0;">📋 SAO CHÉP KẾT QUẢ</button>
                    <button class="btn-copy" id="tt_tim_statsBtn" style="display:none;margin:0;">📊 THỐNG KÊ (.txt) — Tải xuống</button>
                </div>
                <div class="fallback-box" id="tt_tim_fallbackBox">
                    <textarea id="tt_tim_fallbackText" readonly></textarea>
                    <div class="fallback-hint">Chọn hết ô trên rồi Ctrl+C</div>
                </div>
            </div>
        </div>
    `;

    const box = moduleSlot(boxHtml);
    const $ = (id) => box.querySelector("#" + id);

    /* ===================== 7. SỰ KIỆN UI TAB 1 (SOI QUẺ CHẾ) ===================== */
    let collapsed = false;
    $("tt_toggle").addEventListener("click", function () {
        collapsed = !collapsed;
        $("tt_body").style.display = collapsed ? "none" : "block";
        this.textContent = collapsed ? "📖 Mở rộng" : "📦 Thu Gọn";
    });

    function showTab(which) {
        $("tt_panelSoi").style.display = which === "soi" ? "block" : "none";
        $("tt_panelTim").style.display = which === "tim" ? "block" : "none";
        $("tt_tabSoi").style.opacity = which === "soi" ? "1" : "0.6";
        $("tt_tabTim").style.opacity = which === "tim" ? "1" : "0.6";
    }
    $("tt_tabSoi").addEventListener("click", () => showTab("soi"));
    $("tt_tabTim").addEventListener("click", () => showTab("tim"));
    showTab("soi");

    function getSelectedHaos() {
        return Array.prototype.slice.call(box.querySelectorAll(".tt_hao:checked")).map(el => +el.value).sort((a, b) => a - b);
    }
    box.querySelectorAll(".tt_hao").forEach(cb => {
        cb.addEventListener("change", function () {
            if (getSelectedHaos().length > 4) {
                this.checked = false;
                $("tt_haoWarn").style.display = "block";
                setTimeout(() => { $("tt_haoWarn").style.display = "none"; }, 2200);
            }
        });
    });

    let selectedQue = null;
    function matchQue(text) {
        const f = fold(text);
        if (!f) return [];
        const exact = ALL_QUE.filter(q => q.fold === f);
        if (exact.length) return exact;
        const toks = f.split(" ");
        return ALL_QUE.filter(q => toks.every(t => q.fold.indexOf(t) !== -1));
    }
    function hideSug() { $("tt_sug").style.display = "none"; }
    function setQue(q) {
        selectedQue = q;
        if (q) {
            $("tt_que").value = q.name;
            $("tt_hoInfo").innerHTML = "Họ Quẻ: <b style=\"color:var(--gold)\">Họ " + q.cung.name + " (" + q.cung.hanh + ")</b>";
            refreshPhucVisibility();
        } else {
            $("tt_hoInfo").textContent = "Họ Quẻ: —";
        }
    }
    function resolveQue() {
        if (selectedQue && fold(selectedQue.name) === fold($("tt_que").value)) return selectedQue;
        const m = matchQue($("tt_que").value);
        if (m.length === 1) { setQue(m[0]); return m[0]; }
        setQue(null);
        return null;
    }

    $("tt_que").addEventListener("input", function () {
        const m = matchQue(this.value);
        const sug = $("tt_sug");
        sug.innerHTML = "";
        if (!this.value.trim() || !m.length) { hideSug(); setQue(null); return; }
        m.slice(0, 12).forEach(q => {
            const div = document.createElement("div");
            div.className = "suggestion-item";
            div.textContent = q.name + "  —  Họ " + q.cung.name;
            div.addEventListener("mousedown", function (ev) {
                ev.preventDefault();
                setQue(q);
                hideSug();
            });
            sug.appendChild(div);
        });
        sug.style.display = "block";
        if (m.length === 1 && m[0].fold === fold(this.value)) { setQue(m[0]); hideSug(); }
        else if (!(selectedQue && fold(selectedQue.name) === fold(this.value))) setQue(null);
    });
    $("tt_que").addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
            const m = matchQue(this.value);
            if (m.length) setQue(m[0]);
            hideSug();
            ev.preventDefault();
        }
    });
    document.addEventListener("click", function (ev) { if (!box.contains(ev.target)) hideSug(); });

    function refreshPhucVisibility() {
        const q = resolveQue();
        const dt = $("tt_dt").value;
        if (!q || !dt || dt === "Thế") {
            $("tt_phucBox").style.display = "none";
            return;
        }
        const hits = q.data.n.filter((n, i) => parseLine(n, i + 1).lt === dt);
        $("tt_phucBox").style.display = hits.length ? "none" : "block";
        if (!hits.length) $("tt_phucLT").value = dt;
    }

    $("tt_dt").addEventListener("change", function () {
        $("tt_quanBox").style.display = this.value === "Quan Quỷ" ? "block" : "none";
        refreshPhucVisibility();
    });

    $("tt_timeSrc").addEventListener("change", function () {
        $("tt_timeDL").style.display = this.value === "dl" ? "block" : "none";
        $("tt_timeManual").style.display = this.value === "manual" ? "block" : "none";
        updateTimePreview();
    });

    function readTuTriSoi() {
        const src = $("tt_timeSrc").value;
        if (src === "form") {
            const thoi = (document.getElementById("mThoi") || {}).value || "";
            const nhat = (document.getElementById("mNhat") || {}).value || "";
            const nguyet = (document.getElementById("mNguyet") || {}).value || "";
            const tue = (document.getElementById("mThaiTue") || {}).value || "";
            const pN = parseCanChi(nhat), pG = parseCanChi(nguyet), pT = parseCanChi(thoi), pU = parseCanChi(tue);
            return {
                ok: !!(pN.chi && pG.chi),
                thoi, nhat, nguyet, thaiTue: tue,
                thoiChi: pT.chi, nhatCan: pN.can, nhatChi: pN.chi,
                nguyetChi: pG.chi, thaiTueChi: pU.chi,
                label: "Form Nền"
            };
        }
        if (src === "manual") {
            const thoi = $("tt_mThoi").value.trim();
            const nhat = $("tt_mNhat").value.trim();
            const nguyet = $("tt_mNguyet").value.trim();
            const tue = $("tt_mTue").value.trim();
            const pN = parseCanChi(nhat), pG = parseCanChi(nguyet), pT = parseCanChi(thoi), pU = parseCanChi(tue);
            return {
                ok: !!(pN.chi && pG.chi),
                thoi, nhat, nguyet, thaiTue: tue,
                thoiChi: pT.chi, nhatCan: pN.can, nhatChi: pN.chi,
                nguyetChi: pG.chi, thaiTueChi: pU.chi,
                label: "Nhập tay"
            };
        }
        const dmy = parseDMY($("tt_ngayDL").value);
        const gio = $("tt_gioChi").value || null;
        if (!dmy) return { ok: false, loi: "Ngày DL không hợp lệ (D/M/YYYY)." };
        if (typeof NL_getDayContext !== "function") return { ok: false, loi: "Chưa nạp calendar-core (NL_getDayContext)." };
        try {
            const ctx = NL_getDayContext(dmy.year, dmy.month, dmy.day, gio);
            const nhat = (ctx.socVong && ctx.socVong.canChiNgay) || "";
            const nguyet = (ctx.tietKhi && ctx.tietKhi.canChiThang) || (ctx.socVong && ctx.socVong.canChiThang) || "";
            const tue = (ctx.tietKhi && ctx.tietKhi.canChiNam) || (ctx.socVong && ctx.socVong.canChiNam) || "";
            const thoi = (ctx.gio && ctx.gio.canChi) || "";
            const pN = parseCanChi(nhat), pG = parseCanChi(nguyet), pT = parseCanChi(thoi), pU = parseCanChi(tue);
            return {
                ok: !!(pN.chi && pG.chi),
                thoi, nhat, nguyet, thaiTue: tue,
                thoiChi: pT.chi, nhatCan: pN.can, nhatChi: pN.chi,
                nguyetChi: pG.chi, thaiTueChi: pU.chi,
                label: dmy.day + "/" + dmy.month + "/" + dmy.year + (gio ? " giờ " + gio : "")
            };
        } catch (e) {
            return { ok: false, loi: "calendar-core lỗi: " + (e && e.message ? e.message : e) };
        }
    }

    function updateTimePreview() {
        const tt = readTuTriSoi();
        if (!tt.ok) {
            $("tt_timePreview").textContent = "Tứ Trị: — " + (tt.loi || "(chưa đủ Nhật/Nguyệt)");
            return;
        }
        $("tt_timePreview").textContent = "Tứ Trị: Thời " + (tt.thoi || "—") +
            " | Nhật " + (tt.nhat || "—") + " | Nguyệt " + (tt.nguyet || "—") +
            " | Tuế " + (tt.thaiTue || "—") + "  [" + tt.label + "]";
    }

    ["tt_ngayDL", "tt_gioChi", "tt_mThoi", "tt_mNhat", "tt_mNguyet", "tt_mTue"].forEach(id => {
        const el = $(id);
        if (el) { el.addEventListener("change", updateTimePreview); el.addEventListener("input", updateTimePreview); }
    });
    ["mThoi", "mNhat", "mNguyet", "mThaiTue"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("change", () => { if ($("tt_timeSrc").value === "form") updateTimePreview(); });
    });
    updateTimePreview();

    function copyGeneric(text, btnId, fbBoxId, fbTaId, okLabel, normalLabel) {
        if (!text) return;
        const showSuccess = () => {
            $(fbBoxId).style.display = "none";
            $(btnId).innerText = okLabel;
            setTimeout(() => { $(btnId).innerText = normalLabel; }, 2000);
        };
        const showFallback = () => {
            $(fbBoxId).style.display = "block";
            const ta = $(fbTaId);
            ta.value = text; ta.focus(); ta.select();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(showSuccess).catch(showFallback);
        } else showFallback();
    }

    function runSoiQue() {
        const q = resolveQue();
        if (!q) { alert("Vui lòng chọn đúng 1 quẻ trong 64 quẻ."); return; }
        const haos = getSelectedHaos();
        const dtRaw = $("tt_dt").value;
        const tt = readTuTriSoi();
        if (!tt.ok) { alert(tt.loi || "Thiếu Tứ Trị (cần ít nhất Nhật Chi + Nguyệt Chi)."); return; }

        let phucManual = null;
        if ($("tt_phucBox").style.display === "block") {
            const pChi = $("tt_phucChi").value;
            if (!pChi) { alert("Dụng Thần không lộ trên quẻ — vui lòng chọn Địa Chi Phục Thần."); return; }
            phucManual = {
                lt: $("tt_phucLT").value || dtRaw,
                chi: pChi,
                pos: $("tt_phucPos").value ? +$("tt_phucPos").value : 0
            };
        }

        const res = evaluateStructure({
            que: q,
            haos: haos,
            tuTri: tt,
            dt: dtRaw,
            quanCase: $("tt_quanCase").value || "cat",
            phucManual: phucManual,
            includeNhatInVS: true,
            strictGate: false
        });

        if (!res) { alert("Không khởi tạo được cấu hình Thể tính cho quẻ này."); return; }
        publishResult(res);

        const st = res.thanhTo;
        let text = "=== THỂ TÍNH QUẺ CHẾ — GIAO HÒA NĂNG LƯỢNG ===\n";
        text += "Quẻ Chính: " + res.que.name + " (Họ " + res.que.cungName + " · " + res.que.cungHanh + ")\n";
        text += "Cấu hình động: " + (haos.length ? haos.map(h => "Hào " + h).join(", ") : "QUẺ TĨNH") + "\n";
        if (res.queBien) text += "Quẻ Biến: " + res.queBien.name + "\n";
        text += "Tứ Trị [" + tt.label + "]: Thời " + (tt.thoi || "—") + " | Nhật " + (tt.nhat || "—") +
            " | Nguyệt " + (tt.nguyet || "—") + " | Tuế " + (tt.thaiTue || "—") + "\n";
        text += "Dụng Thần: " + (dtRaw || "Mặc định (Thế)") +
            (st.dung.isPhuc ? " [PHỤC THẦN]" : st.dung.isBien ? " [TỪ HÀO BIẾN]" : "") + "\n\n";

        text += "[1] THÀNH TỐ CỐT LÕI & THẦN SÁT HÌNH THÁI\n";
        text += "• Thế H" + st.the.pos + " " + st.the.lt + " " + st.the.chi + " (" + st.the.hanh + ")" +
            " | VS nền: " + st.the.vs.chuoi + " → " + st.the.medium +
            (st.the.thu ? " | Thú: " + st.the.thu : "") +
            (st.the.thanSat.length ? " | [" + st.the.thanSat.join(", ") + "]" : "") + "\n";

        text += "• Dụng " + (st.dung.isPhuc ? "[Phục] " : "H" + st.dung.pos + " ") + st.dung.lt + " " + st.dung.chi + " (" + st.dung.hanh + ")" +
            " | VS nền: " + st.dung.vs.chuoi + " → " + st.dung.medium +
            (st.dung.thu ? " | Thú: " + st.dung.thu : "") + "\n";

        text += "• Ứng H" + st.ung.pos + " " + st.ung.lt + " " + st.ung.chi + " (" + st.ung.hanh + ")" +
            " | VS nền: " + st.ung.vs.chuoi + " → " + st.ung.medium +
            (st.ung.thanSat.length ? " | [" + st.ung.thanSat.join(", ") + "]" : "") + "\n";

        st.dongList.forEach(d => {
            text += "• Động H" + d.h + " " + d.D.lt + " " + d.D.chi + " (" + d.D.hanh + ")" +
                " | VS nền: " + d.vsD.chuoi + " → " + d.vsD.medium +
                (d.thu ? " | Thú: " + d.thu : "") +
                (d.thanSat.length ? " | Vai trò: " + d.thanSat.join(", ") : "") + "\n";
            if (d.B) {
                text += "  ↳ Biến H" + d.h + " " + d.B.lt + " " + d.B.chi + " (" + d.B.hanh + ")" +
                    " | VS nền: " + d.vsB.chuoi + " → " + d.vsB.medium +
                    (d.tienThoai ? " | ★ " + d.tienThoai : "") + "\n";
            }
        });

        text += "\n[2] MA TRẬN TƯƠNG TÁC NGŨ HÀNH\n";
        text += (res.tacNotes.length ? res.tacNotes.map(n => "• " + n).join("\n") : "• Không có tương tác sinh khắc nổi bật.") + "\n";
        if (res.thuNotes.length) text += "• Lục Thần thú: " + res.thuNotes.join("; ") + "\n";

        if (res.donHaoDetail && res.donHaoDetail.ok) {
            text += "\n[3] CHI TIẾT CẶP ĐỘNG ĐƠN (THẾ - ỨNG - ĐỘNG - BIẾN - DỤNG)\n";
            text += res.donHaoDetail.body + "\n→ Đánh giá Động Đơn: " + res.donHaoDetail.verdict + "\n";
        }

        text += "\n[4] ĐIỂM THỂ TÍNH NỀN: " + res.score + "/100 (" + res.medium + ")\n";
        text += "(Đã xuất object chuẩn tại window.LH_THE_TINH.lastResult cho các module Dụng tính nạp sau)\n";

        text += "\n【 Box Chờ Module Dụng Tính (Tứ Trị / Trường Sinh / Xung / Phá / Mộ / Tuyệt...) 】\n";
        res.boxCanNhac.forEach(b => { text += "  - [" + b.loai + "] " + b.tomTat + " (" + b.nguon + ")\n"; });
        text += "=== HẾT THỂ TÍNH ===";

        const out = $("tt_output");
        out.value = text;
        out.style.display = "block";
        out.style.height = "auto";
        out.style.height = Math.min(out.scrollHeight + 6, 1800) + "px";
        $("tt_copyBtn").style.display = "inline-block";
        $("tt_fallbackBox").style.display = "none";
    }

    $("tt_runBtn").addEventListener("click", runSoiQue);
    $("tt_copyBtn").addEventListener("click", () => {
        copyGeneric($("tt_output").value, "tt_copyBtn", "tt_fallbackBox", "tt_fallbackText", "✅ ĐÃ SAO CHÉP!", "📋 SAO CHÉP KẾT QUẢ");
    });

    /* ===================== 8. SỰ KIỆN UI TAB 2 (QUÉT TÌM QUẺ) ===================== */
    $("tt_tim_dt").addEventListener("change", function () {
        $("tt_tim_quanBox").style.display = this.value === "Quan Quỷ" ? "block" : "none";
    });
    $("tt_tim_nguonTime").addEventListener("change", function () {
        $("tt_tim_rangeBox").style.display = this.value === "range" ? "block" : "none";
    });

    function buildTimePointsFromRange(fromStr, toStr, gioChi, stepDays) {
        const a = parseDMY(fromStr), b = parseDMY(toStr);
        if (!a || !b) return { ok: false, loi: "Ngày A/B không hợp lệ (dùng D/M/YYYY)." };
        if (typeof NL_getDayContext !== "function") {
            return { ok: false, loi: "Chưa có NL_getDayContext (calendar-core). Hãy chọn nguồn Form Nền." };
        }
        const start = new Date(a.year, a.month - 1, a.day);
        const end = new Date(b.year, b.month - 1, b.day);
        if (end < start) return { ok: false, loi: "Ngày B phải ≥ ngày A." };
        const points = [];
        let cur = new Date(start.getTime());
        let guard = 0;
        while (cur <= end && guard < 120) {
            const y = cur.getFullYear(), m = cur.getMonth() + 1, d = cur.getDate();
            try {
                const ctx = NL_getDayContext(y, m, d, gioChi || null);
                const nhat = (ctx.socVong && ctx.socVong.canChiNgay) || "";
                const nguyet = (ctx.tietKhi && ctx.tietKhi.canChiThang) || (ctx.socVong && ctx.socVong.canChiThang) || "";
                const tue = (ctx.tietKhi && ctx.tietKhi.canChiNam) || (ctx.socVong && ctx.socVong.canChiNam) || "";
                const thoi = (ctx.gio && ctx.gio.canChi) || "";
                const pN = parseCanChi(nhat), pG = parseCanChi(nguyet), pT = parseCanChi(thoi), pU = parseCanChi(tue);
                if (pN.chi && pG.chi) {
                    points.push({
                        thoi: thoi, nhat: nhat, nguyet: nguyet, thaiTue: tue,
                        thoiChi: pT.chi, nhatCan: pN.can, nhatChi: pN.chi,
                        nguyetChi: pG.chi, thaiTueChi: pU.chi,
                        nguon: "calendar " + d + "/" + m + "/" + y + (gioChi ? " giờ " + gioChi : ""),
                        label: d + "/" + m + "/" + y
                    });
                }
            } catch (e) { /* skip */ }
            cur.setDate(cur.getDate() + (stepDays || 1));
            guard++;
        }
        if (!points.length) return { ok: false, loi: "Không sinh được mốc Tứ Trị nào trong khoảng." };
        return { ok: true, points: points };
    }

    function listDongConfigs(mode) {
        if (mode === "tinh_only") return [0];
        if (mode === "dong_only") return [1, 2, 3, 4, 5, 6];
        if (/^[1-6]$/.test(mode)) return [Number(mode)];
        return [0, 1, 2, 3, 4, 5, 6];
    }

    let timResults = [];
    let timTenPage = 0;
    let timHeaderMeta = "";

    function setTimOutput(text) {
        const out = $("tt_tim_output");
        out.value = text;
        out.style.display = "block";
        out.style.height = "auto";
        out.style.height = Math.min(out.scrollHeight + 6, 1800) + "px";
        $("tt_tim_copyBtn").style.display = "block";
        $("tt_tim_statsBtn").style.display = timResults.length ? "inline-block" : "none";
        $("tt_tim_fallbackBox").style.display = "none";
    }

    function formatCandidate(c, idx) {
        const st = c.evalObj.thanhTo;
        let t = "──── #" + (idx + 1) + " | Điểm Thể tính: " + c.score + "/100 ────\n";
        t += "Thời điểm: " + (c.time.label || c.time.nguon) + "\n";
        t += "  Tứ Trị: Thời " + (c.time.thoi || "—") + " | Nhật " + (c.time.nhat || "—") +
            " | Nguyệt " + (c.time.nguyet || "—") + " | Tuế " + (c.time.thaiTue || "—") + "\n";
        t += "Quẻ: " + c.queName + " (Họ " + c.cungName + ") | " + (c.haoDong ? ("Động Hào " + c.haoDong) : "QUẺ TĨNH") + "\n";
        t += "• Thế H" + st.the.pos + " " + st.the.lt + " " + st.the.chi + " (" + st.the.vs.chuoi + ")\n";
        t += "• Dụng H" + st.dung.pos + " " + st.dung.lt + " " + st.dung.chi + " (" + st.dung.vs.chuoi + ")\n";
        if (st.dongList.length) {
            const d = st.dongList[0];
            t += "• Động H" + d.h + " " + d.D.lt + " " + d.D.chi +
                (d.B ? (" → Biến " + d.B.lt + " " + d.B.chi + (d.tienThoai ? " [" + d.tienThoai + "]" : "")) : "") + "\n";
        }
        if (c.evalObj.tacNotes.length) t += "  Tương tác: " + c.evalObj.tacNotes.join("; ") + "\n";
        t += "\n";
        return t;
    }

    function renderTenView() {
        const chosen = $("tt_tim_tenSelect").value;
        const subset = chosen ? timResults.filter(r => r.queName === chosen) : timResults;
        const PAGE = 40;
        const start = timTenPage * PAGE;
        const pageItems = subset.slice(start, start + PAGE);
        $("tt_tim_tenNext40").style.display = (subset.length > PAGE) ? "inline-block" : "none";
        let text = timHeaderMeta + "Hiển thị " + pageItems.length + "/" + subset.length + " ứng viên:\n\n";
        pageItems.forEach((c, i) => { text += formatCandidate(c, start + i); });
        text += "=== HẾT ===";
        setTimOutput(text);
    }

    function renderListView() {
        const li = parseInt($("tt_tim_listSelect").value, 10) || 0;
        const start = li * 10;
        const pageItems = timResults.slice(start, start + 10);
        let text = timHeaderMeta + "【 List " + (li + 1) + " — quẻ " + (start + 1) + "–" + (start + pageItems.length) + " 】\n\n";
        pageItems.forEach((c, i) => { text += formatCandidate(c, start + i); });
        text += "=== HẾT ===";
        setTimOutput(text);
    }

    function setViewMode(mode) {
        const tenOn = mode === "ten";
        $("tt_tim_modeTen").style.opacity = tenOn ? "1" : "0.55";
        $("tt_tim_modeList").style.opacity = tenOn ? "0.55" : "1";
        $("tt_tim_modeTen").textContent = tenOn ? "📜 Menu Tên Quẻ (BẬT)" : "📜 Menu Tên Quẻ (TẮT)";
        $("tt_tim_modeList").textContent = tenOn ? "📑 Menu Xem List (TẮT)" : "📑 Menu Xem List (BẬT)";
        $("tt_tim_tenBox").style.display = tenOn ? "block" : "none";
        $("tt_tim_listBox").style.display = tenOn ? "none" : "block";
        if (tenOn) renderTenView(); else renderListView();
    }

    function runTimQue() {
        const dungLT = $("tt_tim_dt").value;
        if (!dungLT) { alert("Vui lòng chọn Dụng Thần."); return; }
        const quanCase = dungLT === "Quan Quỷ" ? ($("tt_tim_quanCase").value || "cat") : null;
        const threshold = parseInt($("tt_tim_threshold").value, 10) || SCORE_PASS;
        const dongList = listDongConfigs($("tt_tim_haoMode").value);
        const requireClean = $("tt_tim_requireCleanBox").checked;

        let timePoints = [];
        if ($("tt_tim_nguonTime").value === "form") {
            const thoi = (document.getElementById("mThoi") || {}).value || "";
            const nhat = (document.getElementById("mNhat") || {}).value || "";
            const nguyet = (document.getElementById("mNguyet") || {}).value || "";
            const tue = (document.getElementById("mThaiTue") || {}).value || "";
            const pN = parseCanChi(nhat), pG = parseCanChi(nguyet), pT = parseCanChi(thoi), pU = parseCanChi(tue);
            if (!pN.chi || !pG.chi) { alert("Form Nền thiếu Nhật hoặc Nguyệt."); return; }
            timePoints = [{
                thoi, nhat, nguyet, thaiTue: tue, thoiChi: pT.chi, nhatCan: pN.can,
                nhatChi: pN.chi, nguyetChi: pG.chi, thaiTueChi: pU.chi, nguon: "Form Nền"
            }];
        } else {
            const built = buildTimePointsFromRange($("tt_tim_from").value, $("tt_tim_to").value, $("tt_tim_gio").value || null, parseInt($("tt_tim_step").value, 10) || 1);
            if (!built.ok) { alert(built.loi); return; }
            timePoints = built.points;
        }

        $("tt_tim_status").textContent = "Đang quét " + timePoints.length + " mốc × 64 quẻ × " + dongList.length + " cấu hình…";
        setTimeout(() => {
            const results = [];
            let scanned = 0;
            timePoints.forEach(tp => {
                ALL_QUE.forEach(q => {
                    dongList.forEach(hd => {
                        scanned++;
                        const ev = evaluateStructure({
                            que: q,
                            haos: hd ? [hd] : [],
                            tuTri: tp,
                            dt: dungLT,
                            quanCase: quanCase,
                            threshold: threshold,
                            includeNhatInVS: false,
                            strictGate: true
                        });
                        if (!ev || !ev.pass) return;
                        const hasHeavy = ev.boxCanNhac.some(x => x.hao !== null);
                        if (requireClean && hasHeavy) return;
                        results.push({
                            score: ev.score,
                            time: tp,
                            queName: q.name,
                            cungName: q.cung.name,
                            haoDong: hd || 0,
                            evalObj: ev,
                            hasHeavy: hasHeavy
                        });
                    });
                });
            });

            results.sort((a, b) => b.score - a.score || (a.hasHeavy ? 1 : 0) - (b.hasHeavy ? 1 : 0));
            timResults = results;
            window.MCL_TIM_QUE_RESULTS = results;
            timTenPage = 0;
            timHeaderMeta = "=== QUÉT TÌM QUẺ & HÀO ĐỘNG (THỂ TÍNH) ===\n" +
                "Dụng Thần: " + dungLT + " | Ngưỡng: " + threshold + " | Quét: " + scanned + " | Đạt: " + results.length + "\n\n";

            if (!results.length) {
                setTimOutput(timHeaderMeta + "Không có ứng viên đạt ngưỡng.\n=== HẾT ===");
                $("tt_tim_status").textContent = "Xong — 0 ứng viên đạt.";
                $("tt_tim_viewBar").style.display = "none";
                return;
            }

            // Nạp select tên quẻ & list
            const seen = {};
            const selTen = $("tt_tim_tenSelect");
            selTen.innerHTML = '<option value="">-- Tất cả quẻ đạt --</option>';
            results.forEach(r => {
                if (!seen[r.queName]) {
                    seen[r.queName] = true;
                    const opt = document.createElement("option");
                    opt.value = r.queName;
                    opt.textContent = r.queName + " (Họ " + r.cungName + ")";
                    selTen.appendChild(opt);
                }
            });

            const selList = $("tt_tim_listSelect");
            const pages = Math.max(1, Math.ceil(results.length / 10));
            selList.innerHTML = "";
            for (let i = 0; i < pages && i < 10; i++) {
                const opt = document.createElement("option");
                opt.value = String(i);
                opt.textContent = "List " + (i + 1) + " (quẻ " + (i * 10 + 1) + "–" + Math.min((i + 1) * 10, results.length) + ")";
                selList.appendChild(opt);
            }

            $("tt_tim_viewBar").style.display = "block";
            setViewMode("ten");
            $("tt_tim_status").textContent = "Xong — đạt " + results.length + " / " + scanned + " cấu hình.";
        }, 25);
    }

    $("tt_tim_runBtn").addEventListener("click", runTimQue);
    $("tt_tim_copyBtn").addEventListener("click", () => {
        copyGeneric($("tt_tim_output").value, "tt_tim_copyBtn", "tt_tim_fallbackBox", "tt_tim_fallbackText", "✅ ĐÃ SAO CHÉP!", "📋 SAO CHÉP KẾT QUẢ");
    });
    $("tt_tim_modeTen").addEventListener("click", () => setViewMode("ten"));
    $("tt_tim_modeList").addEventListener("click", () => setViewMode("list"));
    $("tt_tim_tenShow").addEventListener("click", () => { timTenPage = 0; renderTenView(); });
    $("tt_tim_tenSelect").addEventListener("change", () => { timTenPage = 0; renderTenView(); });
    $("tt_tim_tenNext40").addEventListener("click", () => {
        const chosen = $("tt_tim_tenSelect").value;
        const subset = chosen ? timResults.filter(r => r.queName === chosen) : timResults;
        if ((timTenPage + 1) * 40 < subset.length) timTenPage++; else timTenPage = 0;
        renderTenView();
    });
    $("tt_tim_listShow").addEventListener("click", renderListView);
    $("tt_tim_listSelect").addEventListener("change", renderListView);

    $("tt_tim_statsBtn").addEventListener("click", () => {
        if (!timResults.length) return;
        const groups = {}, order = [];
        timResults.slice(0, 100).forEach(r => {
            if (!groups[r.queName]) { groups[r.queName] = []; order.push(r.queName); }
            groups[r.queName].push(r);
        });
        let t = "THỐNG KÊ QUẺ ĐẠT YÊU CẦU (Thể Tính)\n========================================\n\n";
        order.forEach(name => {
            t += name + " :\n";
            groups[name].forEach(r => {
                const ngay = (r.time.label || r.time.nguon || "—").replace(/\//g, ".");
                t += ngay + " ** hào động : " + (r.haoDong || "tĩnh") + " ** điểm sơ khảo : " + r.score + "/100\n";
            });
            t += "\n";
        });
        const blob = new Blob([t], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "thong-ke-the-tinh.txt";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    });

    /* ===================== 9. API MỞ CHO MODULE DỤNG TÍNH NẠP SAU ===================== */
    window.LH_THE_TINH = {
        version: 1,
        lastResult: null,
        evaluate: evaluateStructure,
        phanTichDonHao: phanTichDonHaoChiTiet,
        xacDinhVaiTroThan: xacDinhVaiTroThan,
        kiemTraTienThoai: kiemTraTienThoai,
        parseLine: parseLine,
        relDir: relDir,
        CHI_HANH: CHI_HANH
    };

    // Giữ tương thích ngược cho các module cũ nếu có gọi
    window.MCL_CORE = {
        version: 3,
        phanTich: (opts) => phanTichDonHaoChiTiet(opts.que, opts.hao, opts.dt, "", ""),
        evaluateCandidate: (q, hd, tp, dt, qc, th) => evaluateStructure({ que: q, haos: hd ? [hd] : [], tuTri: tp, dt: dt, quanCase: qc, threshold: th, strictGate: true }),
        parseLine: parseLine, relDir: relDir, meaning: meaning, ROLE_NAME: ROLE_NAME, CHI_HANH: CHI_HANH
    };
    window.TRACUU_CORE = { version: 2, run: runSoiQue, readTuTri: readTuTriSoi };
})();
