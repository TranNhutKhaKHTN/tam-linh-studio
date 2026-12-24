"""Sinh studio/catalog.json (thư viện hình). Thêm hình mới: thêm 1 dòng ở đây + 1 mục DECOR trong src/engine.tsx, rồi chạy file này."""
import json, os

def N(d=None, lo=0, hi=1, anim=True, desc=""):
    p = {"type": "number", "min": lo, "max": hi, "anim": anim, "desc": desc}
    if d is not None: p["default"] = d
    return p
B = lambda desc="": {"type": "bool", "desc": desc}
C = lambda desc="": {"type": "color", "desc": desc}
S = lambda desc="", req=False: {"type": "string", "desc": desc, "required": req}
E = lambda vals, d: {"type": "enum", "values": vals.split("|"), "default": d, "desc": ""}

ITEMS = []
def I(group, t, name, desc, x=540, y=1340, params=None, fixed=False, sample=None, s=1):
    P = {}
    if not fixed:
        P["x"] = N(x, -100, 1180); P["y"] = N(y, -100, 1900)
    else:
        P["x"] = N(0, -500, 500, desc="dịch ngang"); P["y"] = N(0, -600, 600, desc="dịch dọc")
    P["s"] = N(s, 0.2, 3, desc="tỉ lệ"); P["o"] = N(1, 0, 1); P["flip"] = B("lật ngang")
    P.update(params or {})
    ITEMS.append({"t": t, "group": group, "name": name, "desc": desc, "params": P, "sample": sample or {}})

# người & ma
I("nguoi", "person", "Người (bóng đen)", "người lớn đứng, chân ở y", params={"color": C("đổi màu áo, vd red")})
I("nguoi", "kid", "Trẻ con", "bóng đứa trẻ", params={"color": C()}, sample={"s": 1.3})
I("nguoi", "oldwoman", "Bà cụ chống gậy", "ông bà dặn dò; flip để quay sang trái", x=800)
I("nguoi", "woman", "Cô gái tóc dài", "tóc xõa; drip=1 tóc ướt nhỏ giọt", params={"drip": N(0)}, sample={"s": 1.2, "drip": 1})
I("nguoi", "pointkid", "Trẻ chỉ tay lên", "", x=400, sample={"s": 1.3})
I("nguoi", "lyingkid", "Người nằm", "nằm ngửa trên chõng, chỉ tay lên trời", y=1290, sample={"s": 1.3})
I("nguoi", "family", "Cả nhà", "3 người quây quần, quầng ấm")
I("nguoi", "mourners", "Người đi viếng", "4 bóng người đứng hàng")
I("nguoi", "walker", "Người mộng du", "đi giơ tay; walk 1 = đang bước, startle = giật tỉnh", params={"walk": N(1), "startle": N(0), "glow": N(0)})
I("nguoi", "baby", "Em bé", "em bé cận cảnh, gốc ở giữa thân", y=1100, params={"mood": E("laugh|stare|cry|sleep", "stare")})
I("ma", "ghost", "Ma trắng mờ", "hồn ma, lơ lửng", sample={"s": 1.4})
I("ma", "wisps", "Vong đen mắt đỏ", "nhiều bóng đen mắt đỏ lơ lửng", y=900, params={"count": N(3, 1, 4, False)}, sample={"s": 0.9})
I("ma", "possessed", "Người bị nhập", "bóng run bần bật, mắt đỏ", sample={"s": 1.2})
I("ma", "squatter", "Bóng ngồi đè", "con quỷ ngồi xổm (bóng đè)", y=1000)
I("ma", "cornershadow", "Bóng nấp góc", "bóng đen đứng ở góc", x=880, y=1200)
I("ma", "imp", "Ma xó", "sinh vật nhỏ nấp xó nhà, peek 0→1 ló ra", x=800, y=1200, params={"peek": N(1)})
I("ma", "soul", "Hồn vía", "đốm hồn sáng hình người", y=900, params={"color": C()})
I("ma", "willo", "Ma trơi", "đốm lửa xanh", y=900, sample={"s": 1.5})
I("ma", "palehand", "Tay ma", "bàn tay trắng vươn lên, gốc ở cổ tay", y=1300, params={"rot": N(0, -180, 180)})
I("ma", "beam", "Luồng trăng kéo tà khí", "từ (x,y) rọi xuống (toX,toY)", x=650, y=800, params={"toX": N(540, 0, 1080, False), "toY": N(1300, 0, 1900, False)})
I("ma", "mist", "Âm khí bốc lên", "sương màu bốc từ mặt đất", params={"color": C()})
I("ma", "swirl", "Vòng xoáy đỏ", "chóng mặt / đau", y=1200)
# con vật
I("vat", "bird", "Chim", "én/sẻ (lành), cú/quạ (dữ)", y=640, params={"kind": E("swallow|sparrow|owl|crow", "crow"), "flying": B("vỗ cánh")}, sample={"s": 1.3})
I("vat", "cat", "Mèo", "bristle 1 = dựng lông nhìn chằm chằm; calm 1 = nằm yên", y=1300, params={"bristle": N(0), "calm": N(0)})
I("vat", "watchdog", "Chó canh", "chó đứng, back = lùi, bark = sủa", x=800, y=1300, params={"back": N(0), "bark": N(0)})
I("vat", "howldog", "Chó tru", "howl 1 = ngửa cổ tru; eye = mắt sáng", y=1300, params={"howl": N(1), "eye": N(0), "wolf": B("sói"), "sad": B("buồn")})
I("vat", "butterfly", "Bướm đen", "", y=800, params={"slow": B("đập cánh chậm")}, sample={"s": 2})
I("vat", "gecko", "Tắc kè", "call 1 = đang kêu", y=800, params={"call": N(0), "rot": N(0, -180, 180, False)})
# đồ thờ & đồ vật
I("tho", "altar", "Bàn thờ cúng", "ảnh thờ, nến, mâm cỗ; burnt 1 = nhang đã tàn", y=980, params={"burnt": N(0, anim=False)}, sample={"s": 0.8})
I("tho", "incense", "Bát nhang", "3 nén có khói; stub 1 = đã tàn", y=1200, params={"stub": N(0, anim=False)}, sample={"s": 1.6})
I("tho", "incensebowl", "Bát hương cận cảnh", "3 nén dài ngắn khác nhau (len1..3 0–1), curl = tàn cong", fixed=True, params={"len1": N(1), "len2": N(1), "len3": N(1), "curl": N(0), "glow": N(0)})
I("tho", "candle", "Cây nến", "bloom = nở hoa đèn, flick chập chờn, sparks tia lửa, dim tối đi; y = chân nến", y=1300, params={"bloom": N(0), "flick": N(0), "sparks": N(0), "dim": N(0)})
I("tho", "oillamp", "Đèn dầu", "oil = dầu còn, flame = ngọn lửa (>1 bùng sáng)", y=1200, params={"oil": N(1), "flame": N(1, 0, 2)})
I("tho", "flame", "Ngọn lửa", "lửa dương khí; size đổi độ lớn", y=880, params={"size": N(1, 0, 3), "color": C()}, sample={"s": 2})
I("tho", "funeral", "Đám tang", "linh cữu, ảnh thờ, cờ trắng", y=1230, sample={"s": 0.9})
I("tho", "graves", "Ba nấm mộ", "", y=1290)
I("tho", "grave", "Một ngôi mộ", "", y=1290)
I("do", "mirror", "Gương", "crack = nứt, ghost = bóng ma trong gương", y=880, params={"crack": N(0), "ghost": N(0), "warp": N(0), "wrap": N(0), "flash": N(0)})
I("do", "wallclock", "Đồng hồ quả lắc", "stopped 1 = đứng kim", y=750, params={"stopped": N(0), "glow": N(0)})
I("do", "nightclock", "Đồng hồ nửa đêm", "", y=700)
I("do", "knife", "Dao", "glow sáng, wrap = bọc vải", y=1180, s=2, sample={"s": 2}, params={"glow": N(0), "wrap": N(0)})
I("do", "scissors", "Kéo", "", y=1180, s=2, sample={"s": 2}, params={"glow": N(0)})
I("do", "pot", "Nồi niêu", "jig = rung lục cục, lid = bật nắp", y=1200, s=2, sample={"s": 2}, params={"jig": N(0), "lid": N(0)})
I("do", "ricebin", "Thùng gạo", "level 0–1; scrape = vét đáy", y=1250, params={"level": N(0.7), "scrape": B()})
I("do", "pour", "Đổ gạo", "hạt rơi từ y xuống", y=600, params={"length": N(300, 50, 900, False)})
I("do", "coinman", "Đồng xu chạy", "tiền bỏ đi", y=1150)
I("do", "coin", "Đồng xu", "", y=900, sample={"s": 2})
I("do", "board", "Bàn cầu cơ", "bảng chữ + đồng xu + ngón tay", y=950, sample={"s": 0.9})
I("do", "soupbowl", "Bát canh bốc khói", "", y=1150, sample={"s": 2})
# cơ thể
I("the", "eye", "Con mắt", "lid 0 = mở to, 1 = nhắm; fibers tia đỏ", y=800, params={"lid": N(0), "color": C(), "fibers": N(0)}, sample={"s": 1.5})
I("the", "ear", "Cái tai", "heat 1 = đỏ nóng; flip = tai trái", y=850, params={"heat": N(1), "color": C()}, sample={"s": 1.5})
I("the", "palm", "Bàn tay", "itch = ngứa, glow sáng, fist = nắm", y=950, params={"glow": N(0), "fist": N(0), "itch": N(0), "color": C()}, sample={"s": 1.3})
I("the", "arm", "Cánh tay vết bầm", "bruise độ đậm, pulse nhức", fixed=True, params={"bruise": N(1), "pulse": N(0)})
I("the", "feet", "Đôi bàn chân", "cold 1 = âm khí ngấm lên", y=1150, params={"cold": N(0)})
I("the", "hand", "Tay trẻ bốc đồ", "tay thò từ mép trái tới x", x=430, y=950)
I("the", "sneeze", "Hắt hơi", "giọt bắn ra lúc 'at'", y=900)
# cảnh vật
I("canh", "house", "Ngôi nhà", "cửa sổ vàng; dark 1 = tắt đèn", y=1340, params={"dark": N(0)})
I("canh", "gate", "Cánh cửa mở", "open 0–1, ánh sáng lạnh lọt ra", y=1000, params={"open": N(0.5), "color": C()})
I("canh", "homedoor", "Cửa nhà có đèn", "door 0–1 mở, lamp đèn", fixed=True, params={"door": N(0), "lamp": N(1)})
I("canh", "altarroom", "Gian thờ", "phòng có bàn thờ, door 0–1 cửa mở", fixed=True, params={"door": N(0)})
I("canh", "bedroom", "Phòng ngủ (bóng đè)", "người nằm giường; eyes mở mắt, struggle vùng vẫy, finger cử động ngón", fixed=True, params={"eyes": N(0), "struggle": N(0), "finger": N(0)})
I("canh", "fallroom", "Phòng ngủ (giật mình)", "jolt giật bắn, eyes mở mắt", fixed=True, params={"jolt": N(0), "eyes": N(0)})
I("canh", "banyan", "Cây đa", "gốc đa đầu làng, rễ buông", fixed=True)
I("canh", "river", "Bến sông", "nước + bờ đêm", fixed=True)
I("canh", "areca", "Cây cau", "", x=900)
I("canh", "banana", "Bụi chuối", "tattered 1 = lá rách phần phật", x=800, params={"tattered": N(0, anim=False)})
I("canh", "bamboo", "Bụi tre", "", x=800, y=1340)
I("canh", "leaves", "Gió lốc cuốn lá", "cột lá xoáy tại x")
I("canh", "moonbig", "Trăng to", "trăng có cây đa chú Cuội", y=780, sample={"s": 0.8})
I("canh", "stars", "Trời đầy sao", "")
I("canh", "countstars", "Đếm sao", "số hiện dần trên sao")
I("canh", "starlines", "Sao nối người", "mỗi sao một số mệnh", y=1330)
I("canh", "redstar", "Sao chiếu mệnh", "sao đỏ nhấp nháy", y=820, sample={"s": 1.6})
# hiệu ứng & chữ
I("chu", "tag", "Chữ nhấn", "chữ Anton hiện lên; \\n xuống dòng", y=700, params={"text": S("nội dung", True), "color": C(), "size": N(62, 36, 120, False)}, sample={"text": "ÂM KHÍ NẶNG", "color": "red", "y": 700})
I("chu", "badge", "Huy hiệu tròn", "biểu tượng + nhãn (lời dặn)", y=950, params={"icon": E("sandal|dryer|thorn|snake|shirt|eye|heart|rice|incense|tree|x", "eye"), "color": C(), "label": S("chữ dưới, ≤ 16 ký tự"), "cross": B("gạch đỏ = đừng làm")}, sample={"label": "XỎ DÉP", "icon": "sandal"})
I("chu", "smoke", "Khói nhang", "nhang nghi ngút", y=1200, sample={"s": 1.6})
I("chu", "waves", "Sóng âm", "tiếng vọng từ (x,y)", y=800, params={"color": C(), "dir": N(-50, -180, 180, False)})
I("chu", "soundcall", "Tiếng gọi", "3 vòng âm thanh", y=800)

cat = {"colors": {"cream": "#efe8dc", "red": "#e0141e", "gold": "#ffd27a", "warm": "#ffb347", "spirit": "#9fd0ff", "white": "#ffffff", "black": "#03050a", "purple": "#7f6fd0", "green": "#8fdc8f", "brown": "#6a5640"},
       "bg": {"village": "làng đêm: mái nhà, cây, cửa sổ vàng", "forest": "rừng đêm", "room": "trong nhà tối, cửa sổ trăng", "field": "cánh đồng đêm", "sky": "chỉ có trời"},
       "sfx": ["pop", "ting", "whoosh", "boom", "drum", "wind", "knock", "drip", "keng", "twang", "whistle", "crash", "gallop"],
       "groups": {"nguoi": "Người", "ma": "Ma & tà khí", "vat": "Con vật", "tho": "Thờ cúng & tang", "do": "Đồ vật", "the": "Cơ thể", "canh": "Cảnh vật", "chu": "Chữ & hiệu ứng"},
       "items": ITEMS}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "catalog.json")
json.dump(cat, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"→ catalog.json: {len(ITEMS)} phần tử")
