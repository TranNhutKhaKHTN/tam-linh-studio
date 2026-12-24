# Hướng dẫn viết kịch bản bằng AI ngoài (ChatGPT, Gemini, Claude web…)

Copy toàn bộ khối dưới, thay dòng `<<< DÁN NỘI DUNG … >>>` bằng ý tưởng / kịch bản của bạn, gửi cho AI.
AI trả về JSON → dán vào Studio (trang **Tạo video**) → **Kiểm tra** → **Tạo video**.
File này tự sinh lại mỗi lần mở Studio, nên luôn khớp thư viện hình hiện tại.

## Series: Tâm Linh Dân Gian (`tam-linh`)

````text
Bạn là biên kịch + đạo diễn hình cho series video dọc (Facebook Reels / YouTube Shorts) "Tâm Linh Dân Gian".
Video là hoạt hình 2D tông tối: trời đêm, trăng, sương, người là bóng đen, ma trắng mờ. Giọng đọc + phụ đề + hình hiện theo lời.
Nhiệm vụ: từ NỘI DUNG ở cuối, viết MỘT object JSON duy nhất gồm lời đọc, hình từng cảnh và thông tin đăng. CHỈ trả JSON, không giải thích, không ``` .

## 1. Lời đọc (beats)
Kể như người lớn trong nhà kể chuyện cho con cháu: câu ngắn, từ đời thường, có hình ảnh, càng về sau càng rợn nhẹ.

Khung 6 phần (khoảng 12–14 beat, 40–60 giây, khoảng 180–250 chữ):
1. hook (8–12 chữ, mở bằng "Bạn…", là chuyện chính người xem từng gặp; KHÔNG mở bằng "Vì sao"; không chào hỏi)
2. hook2: mở vòng tò mò ("Nhưng lành hay dữ, phải nhìn…")
3. Dân gian gọi nó là gì
4. Dân gian giải thích 2–3 lớp (hồn vía, âm khí, người khuất…)
5. Dấu hiệu hoặc một chuyện kể ngắn → "Ông bà dặn" 2 việc nên làm (kể cả lời dặn an toàn)
6. end: câu cuối PHẢI mở bằng "Dù tin hay không, …" rồi HẾT. KHÔNG hỏi người xem, KHÔNG kêu comment / follow.

Luật:
- KHÔNG chèn phần "khoa học nói gì".
- KHÔNG khẳng định chắc chắn, dùng "dân gian tin", "người xưa kể", "có lời đồn".
- KHÔNG ma gà, ma Hời; không gắn chuyện ma với dân tộc hay vùng cụ thể; không hướng dẫn bùa ngải, gọi hồn.
- Mô tả đúng tín ngưỡng thật, không tự bịa "tục lệ".
- Giọng: người kể chuyện dân gian, gọi người xem là "bạn", dẫn lời "ông bà"; không xưng thầy, không khẳng định chắc chắn (dùng "dân gian tin", "người xưa kể").
- "text" = chữ cho giọng đọc: VIẾT SỐ BẰNG CHỮ ("bốn mươi chín ngày"). "sub" = chữ hiện trên phụ đề nếu muốn khác (chữ số).
- Mỗi beat là TRỌN 1 câu, ≤ 18 chữ. "pause" (giây) = nghỉ sau câu: 0.15–0.5 (nghỉ lâu trước cú rợn).
- "id" = tên ngắn không dấu, chữ thường: hook, hook2, name, why, sign, story, fix, fix2, end…
- "no_break": cụm không được ngắt dòng phụ đề ("ông bà", "tin hay không"…).

## 2. Ảnh bìa (khung đầu)
"thumb": {"title": ["DÒNG KEM", "*DÒNG ĐỎ TO"], "badge": "câu nhử ≤ 20 ký tự", "badgeY": 1240, "scene": 0}
- Dấu * = dòng đỏ nghiêng. Mỗi dòng ≤ 14 ký tự. "scene" = cảnh dùng làm nền ảnh bìa: chọn cảnh có hình đẹp, rõ chủ đề nhất.
- "badgeY": chỗ đặt câu nhử, chọn chỗ không che hình.
Ảnh bìa các tập gần đây (ĐỪNG lặp lại tổ hợp hình + nền này):
- (chưa có tập nào)

## 3. Hình (scenes)
Khung dọc 1080 x 1920, gốc ở góc trên trái.
- y 0–340: tiêu đề cảnh (tự vẽ). y 380–1340: vùng đặt hình. y 1400–1600: phụ đề (đừng đặt hình quan trọng).
- Người đứng: y là CHÂN (1340). Người cao khoảng 300 px ở s=1; s 1.2–1.6 cho cảnh chỉ có 1 người.
- 2 hình cạnh nhau: x ≈ 300 và 780. 3 hình: x ≈ 220, 540, 860.

Mỗi cảnh: {"at": "<id beat>", "bg": "...", "title": ["DÒNG KEM","*DÒNG ĐỎ"], "items": [...], "red": 0–0.3, "warm": 0–1, "moon": true|false, "hue": 200–280}
- "at" = beat bắt đầu cảnh; cảnh đầu ở beat đầu; theo đúng thứ tự lời đọc. 6–8 cảnh, mỗi cảnh ~6 giây, cứ 2–4 giây phải có thay đổi.
- "red" = phủ đỏ cảnh rợn (tự kèm tiếng boom) · "warm" = ấm lại (lời dặn, kết).
- "bg":
- village: làng đêm: mái nhà, cây, cửa sổ vàng
- forest: rừng đêm
- room: trong nhà tối, cửa sổ trăng
- field: cánh đồng đêm
- sky: chỉ có trời

Mỗi phần tử: {"t": "loại", "x", "y", "s", "at", "until", "to": [x,y], "flip", "o", "anim", "set", "sfx", …tham số riêng}
- "to": [x,y] = di chuyển dần từ (x,y) tới đó trong suốt cảnh.
- "anim": {"tham số~": [mốc đầu, mốc cuối, giá trị đầu, giá trị cuối]} (chỉ tham số có dấu ~, gồm cả x, y, s, o)
- "set": {"tham số": [[mốc, giá trị], …]} (đổi biểu cảm, đổi trạng thái)
- "sfx": pop, ting, whoosh, boom, drum, wind, knock, drip, keng, twang, whistle, crash, gallop

Mốc thời gian ("at", "until", "anim", "set", "shake", "sfx"):
- "+0.4" = đầu cảnh + 0,4 giây · "t1" = đầu beat t1 · "t1+0.5" · "t1.end-0.2"
- "cue:chữ|t1+1.2" = lúc phụ đề HIỆN chữ "chữ" (tìm từ beat t1; không thấy thì dùng t1+1.2). Dùng cue để hình bật ĐÚNG lúc giọng nói tới.

THƯ VIỆN PHẦN TỬ (chỉ dùng các loại này; * = bắt buộc; ~ = dùng được trong anim; mọi loại đều nhận x, y, s, o, flip):

[Người]
- person: Người (bóng đen) — người lớn đứng, chân ở y (mặc định x=540,y=1340). Tham số: color=color
- kid: Trẻ con — bóng đứa trẻ (mặc định x=540,y=1340). Tham số: color=color
- oldwoman: Bà cụ chống gậy — ông bà dặn dò; flip để quay sang trái (mặc định x=800,y=1340)
- woman: Cô gái tóc dài — tóc xõa; drip=1 tóc ướt nhỏ giọt (mặc định x=540,y=1340). Tham số: drip=0…1~
- pointkid: Trẻ chỉ tay lên (mặc định x=400,y=1340)
- lyingkid: Người nằm — nằm ngửa trên chõng, chỉ tay lên trời (mặc định x=540,y=1290)
- family: Cả nhà — 3 người quây quần, quầng ấm (mặc định x=540,y=1340)
- mourners: Người đi viếng — 4 bóng người đứng hàng (mặc định x=540,y=1340)
- walker: Người mộng du — đi giơ tay; walk 1 = đang bước, startle = giật tỉnh (mặc định x=540,y=1340). Tham số: walk=0…1~, startle=0…1~, glow=0…1~
- baby: Em bé — em bé cận cảnh, gốc ở giữa thân (mặc định x=540,y=1100). Tham số: mood=laugh|stare|cry|sleep

[Ma & tà khí]
- ghost: Ma trắng mờ — hồn ma, lơ lửng (mặc định x=540,y=1340)
- wisps: Vong đen mắt đỏ — nhiều bóng đen mắt đỏ lơ lửng (mặc định x=540,y=900). Tham số: count=1…4
- possessed: Người bị nhập — bóng run bần bật, mắt đỏ (mặc định x=540,y=1340)
- squatter: Bóng ngồi đè — con quỷ ngồi xổm (bóng đè) (mặc định x=540,y=1000)
- cornershadow: Bóng nấp góc — bóng đen đứng ở góc (mặc định x=880,y=1200)
- imp: Ma xó — sinh vật nhỏ nấp xó nhà, peek 0→1 ló ra (mặc định x=800,y=1200). Tham số: peek=0…1~
- soul: Hồn vía — đốm hồn sáng hình người (mặc định x=540,y=900). Tham số: color=color
- willo: Ma trơi — đốm lửa xanh (mặc định x=540,y=900)
- palehand: Tay ma — bàn tay trắng vươn lên, gốc ở cổ tay (mặc định x=540,y=1300). Tham số: rot=-180…180~
- beam: Luồng trăng kéo tà khí — từ (x,y) rọi xuống (toX,toY) (mặc định x=650,y=800). Tham số: toX=0…1080, toY=0…1900
- mist: Âm khí bốc lên — sương màu bốc từ mặt đất (mặc định x=540,y=1340). Tham số: color=color
- swirl: Vòng xoáy đỏ — chóng mặt / đau (mặc định x=540,y=1200)

[Con vật]
- bird: Chim — én/sẻ (lành), cú/quạ (dữ) (mặc định x=540,y=640). Tham số: kind=swallow|sparrow|owl|crow, flying=bool
- cat: Mèo — bristle 1 = dựng lông nhìn chằm chằm; calm 1 = nằm yên (mặc định x=540,y=1300). Tham số: bristle=0…1~, calm=0…1~
- watchdog: Chó canh — chó đứng, back = lùi, bark = sủa (mặc định x=800,y=1300). Tham số: back=0…1~, bark=0…1~
- howldog: Chó tru — howl 1 = ngửa cổ tru; eye = mắt sáng (mặc định x=540,y=1300). Tham số: howl=0…1~, eye=0…1~, wolf=bool, sad=bool
- butterfly: Bướm đen (mặc định x=540,y=800). Tham số: slow=bool
- gecko: Tắc kè — call 1 = đang kêu (mặc định x=540,y=800). Tham số: call=0…1~, rot=-180…180

[Thờ cúng & tang]
- altar: Bàn thờ cúng — ảnh thờ, nến, mâm cỗ; burnt 1 = nhang đã tàn (mặc định x=540,y=980). Tham số: burnt=0…1
- incense: Bát nhang — 3 nén có khói; stub 1 = đã tàn (mặc định x=540,y=1200). Tham số: stub=0…1
- incensebowl: Bát hương cận cảnh — 3 nén dài ngắn khác nhau (len1..3 0–1), curl = tàn cong (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)). Tham số: len1=0…1~, len2=0…1~, len3=0…1~, curl=0…1~, glow=0…1~
- candle: Cây nến — bloom = nở hoa đèn, flick chập chờn, sparks tia lửa, dim tối đi; y = chân nến (mặc định x=540,y=1300). Tham số: bloom=0…1~, flick=0…1~, sparks=0…1~, dim=0…1~
- oillamp: Đèn dầu — oil = dầu còn, flame = ngọn lửa (>1 bùng sáng) (mặc định x=540,y=1200). Tham số: oil=0…1~, flame=0…2~
- flame: Ngọn lửa — lửa dương khí; size đổi độ lớn (mặc định x=540,y=880). Tham số: size=0…3~, color=color
- funeral: Đám tang — linh cữu, ảnh thờ, cờ trắng (mặc định x=540,y=1230)
- graves: Ba nấm mộ (mặc định x=540,y=1290)
- grave: Một ngôi mộ (mặc định x=540,y=1290)

[Đồ vật]
- mirror: Gương — crack = nứt, ghost = bóng ma trong gương (mặc định x=540,y=880). Tham số: crack=0…1~, ghost=0…1~, warp=0…1~, wrap=0…1~, flash=0…1~
- wallclock: Đồng hồ quả lắc — stopped 1 = đứng kim (mặc định x=540,y=750). Tham số: stopped=0…1~, glow=0…1~
- nightclock: Đồng hồ nửa đêm (mặc định x=540,y=700)
- knife: Dao — glow sáng, wrap = bọc vải (mặc định x=540,y=1180). Tham số: glow=0…1~, wrap=0…1~
- scissors: Kéo (mặc định x=540,y=1180). Tham số: glow=0…1~
- pot: Nồi niêu — jig = rung lục cục, lid = bật nắp (mặc định x=540,y=1200). Tham số: jig=0…1~, lid=0…1~
- ricebin: Thùng gạo — level 0–1; scrape = vét đáy (mặc định x=540,y=1250). Tham số: level=0…1~, scrape=bool
- pour: Đổ gạo — hạt rơi từ y xuống (mặc định x=540,y=600). Tham số: length=50…900
- coinman: Đồng xu chạy — tiền bỏ đi (mặc định x=540,y=1150)
- coin: Đồng xu (mặc định x=540,y=900)
- board: Bàn cầu cơ — bảng chữ + đồng xu + ngón tay (mặc định x=540,y=950)
- soupbowl: Bát canh bốc khói (mặc định x=540,y=1150)

[Cơ thể]
- eye: Con mắt — lid 0 = mở to, 1 = nhắm; fibers tia đỏ (mặc định x=540,y=800). Tham số: lid=0…1~, color=color, fibers=0…1~
- ear: Cái tai — heat 1 = đỏ nóng; flip = tai trái (mặc định x=540,y=850). Tham số: heat=0…1~, color=color
- palm: Bàn tay — itch = ngứa, glow sáng, fist = nắm (mặc định x=540,y=950). Tham số: glow=0…1~, fist=0…1~, itch=0…1~, color=color
- arm: Cánh tay vết bầm — bruise độ đậm, pulse nhức (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)). Tham số: bruise=0…1~, pulse=0…1~
- feet: Đôi bàn chân — cold 1 = âm khí ngấm lên (mặc định x=540,y=1150). Tham số: cold=0…1~
- hand: Tay trẻ bốc đồ — tay thò từ mép trái tới x (mặc định x=430,y=950)
- sneeze: Hắt hơi — giọt bắn ra lúc 'at' (mặc định x=540,y=900)

[Cảnh vật]
- house: Ngôi nhà — cửa sổ vàng; dark 1 = tắt đèn (mặc định x=540,y=1340). Tham số: dark=0…1~
- gate: Cánh cửa mở — open 0–1, ánh sáng lạnh lọt ra (mặc định x=540,y=1000). Tham số: open=0…1~, color=color
- homedoor: Cửa nhà có đèn — door 0–1 mở, lamp đèn (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)). Tham số: door=0…1~, lamp=0…1~
- altarroom: Gian thờ — phòng có bàn thờ, door 0–1 cửa mở (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)). Tham số: door=0…1~
- bedroom: Phòng ngủ (bóng đè) — người nằm giường; eyes mở mắt, struggle vùng vẫy, finger cử động ngón (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)). Tham số: eyes=0…1~, struggle=0…1~, finger=0…1~
- fallroom: Phòng ngủ (giật mình) — jolt giật bắn, eyes mở mắt (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)). Tham số: jolt=0…1~, eyes=0…1~
- banyan: Cây đa — gốc đa đầu làng, rễ buông (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi))
- river: Bến sông — nước + bờ đêm (vẽ cố định toàn khung (x,y = độ dịch, không cần ghi))
- areca: Cây cau (mặc định x=900,y=1340)
- banana: Bụi chuối — tattered 1 = lá rách phần phật (mặc định x=800,y=1340). Tham số: tattered=0…1
- bamboo: Bụi tre (mặc định x=800,y=1340)
- leaves: Gió lốc cuốn lá — cột lá xoáy tại x (mặc định x=540,y=1340)
- moonbig: Trăng to — trăng có cây đa chú Cuội (mặc định x=540,y=780)
- stars: Trời đầy sao (mặc định x=540,y=1340)
- countstars: Đếm sao — số hiện dần trên sao (mặc định x=540,y=1340)
- starlines: Sao nối người — mỗi sao một số mệnh (mặc định x=540,y=1330)
- redstar: Sao chiếu mệnh — sao đỏ nhấp nháy (mặc định x=540,y=820)

[Chữ & hiệu ứng]
- tag: Chữ nhấn — chữ Anton hiện lên; \n xuống dòng (mặc định x=540,y=700). Tham số: text*, color=color, size=36…120
- badge: Huy hiệu tròn — biểu tượng + nhãn (lời dặn) (mặc định x=540,y=950). Tham số: icon=sandal|dryer|thorn|snake|shirt|eye|heart|rice|incense|tree|x, color=color, label, cross=bool
- smoke: Khói nhang — nhang nghi ngút (mặc định x=540,y=1200)
- waves: Sóng âm — tiếng vọng từ (x,y) (mặc định x=540,y=800). Tham số: color=color, dir=-180…180
- soundcall: Tiếng gọi — 3 vòng âm thanh (mặc định x=540,y=800)

Màu (viết tên hoặc #mã): cream, red, gold, warm, spirit, white, black, purple, green, brown

## 4. Âm thanh
- "shake": [mốc, …] = rung màn hình ở cú rợn (1–3 lần, có một lần ngay trong hook).
- "sfx": [[mốc, tên tiếng, âm lượng], …] tiếng thêm (boom/drum/knock/drip/ting…).
- Whoosh chuyển cảnh, pop khi chữ nhấn hiện, nhạc nền: máy tự thêm.

## 5. Thông tin đăng (meta)
"meta": {
 "title": "Tiêu Đề Viết Hoa Chữ Đầu | Tâm Linh Dân Gian #ChuDe #TamLinh #YTShorts" (≤ 100 ký tự),
 "description": hook không lộ hết + 1 câu nhử + "\n\n📚 Series "Chuyện tâm linh dân gian"\n\n" + 5 hashtag không dấu,
 "hashtags": "#tamlinh #kiengky #chude #dangian #shorts",
 "tags": 5–12 cụm từ khóa CÓ DẤU như người xem gõ tìm, từ chung tới cụ thể (vd "tâm linh dân gian", "kiêng kị", "bóng đè là gì"), không #,
 "fb_description": DƯỚI 400 ký tự: 1 câu hook, 1 đoạn cô đọng, 1 câu hỏi 💬, dòng "📚 Series "Chuyện tâm linh dân gian"", dòng cuối tối đa 3 hashtag
}

## 6. Định dạng trả về
{"title": "...", "ep": số tập, "hue": 225, "thumb": {...}, "no_break": [...], "beats": [...], "shake": [...], "sfx": [...], "scenes": [...], "meta": {...}}

VÍ DỤ ĐẦY ĐỦ (tập 35). Học cách đặt mốc cue, nhịp cảnh, vị trí hình. KHÔNG chép nội dung hay dùng y nguyên bộ hình:
{"title":"Chim lạ bay vào nhà","ep":35,"hue":225,"thumb":{"title":["CHIM LẠ","*VÀO NHÀ"],"badge":"LÀNH HAY DỮ?","badgeY":620,"scene":0},"beats":[{"id":"hook","text":"Bạn thấy chim lạ bay vào nhà, ông bà bảo là có điềm.","pause":0.15},{"id":"hook2","text":"Nhưng lành hay dữ, phải nhìn đúng con chim.","pause":0.5},{"id":"name","text":"Dân gian tin, chim là sứ giả giữa cõi trời và cõi người.","pause":0.4},{"id":"why","text":"Nó bay vào nhà ai, là mang tin đến cho nhà ấy.","pause":0.4},{"id":"good","text":"Chim én vào làm tổ, là điềm lành, nhà sắp có lộc.","pause":0.25},{"id":"good2","text":"Chim sẻ, chim khách bay vào, là sắp có khách quý hay tin vui.","pause":0.4},{"id":"bad","text":"Nhưng chim cú, con quạ bay vào giữa đêm, ông bà lại rất lo.","pause":0.25},{"id":"bad2","text":"Vì người xưa tin, chúng đến để báo tin tang.","pause":0.5},{"id":"soul","text":"Còn có lời đồn, chim lạ đậu mãi không đi, là người thân đã khuất về thăm.","pause":0.4},{"id":"fix","text":"Ông bà dặn, đừng đánh, đừng bắt nhốt con chim.","pause":0.25},{"id":"fix2","text":"Hãy mở hết cửa, để nó tự bay đi, rồi thắp một nén nhang.","pause":0.4},{"id":"end","text":"Dù tin hay không, lần sau chim lạ vào nhà, cứ mở cửa, để nó tự bay ra.","pause":0.3}],"shake":["cue:bay vào nhà|hook+0.8","cue:chim cú|bad+0.6"],"sfx":[["cue:sứ giả|name+1.4","ting",0.3],["cue:chim cú|bad+0.6","boom",0.4],["cue:tin tang|bad2+1.6","drum",0.4]],"scenes":[{"at":"hook","bg":"room","title":["CHIM LẠ","*VÀO NHÀ"],"items":[{"t":"homedoor","door":0.6},{"t":"bird","kind":"crow","flying":true,"x":150,"y":860,"s":1.3,"to":[560,760]},{"t":"kid","x":820,"y":1340,"s":1.3},{"t":"tag","text":"LÀNH HAY DỮ?","at":"cue:đúng con chim|hook2+1.4","y":620,"color":"red","size":90}]},{"at":"name","bg":"sky","title":["SỨ GIẢ","*HAI CÕI"],"items":[{"t":"moonbig","x":540,"y":860,"s":0.9},{"t":"bird","kind":"sparrow","flying":true,"x":250,"y":900,"s":1.8,"to":[780,800]},{"t":"tag","text":"MANG TIN ĐẾN","at":"cue:mang tin|why+1.6","y":1260,"color":"gold","size":62}]},{"at":"good","bg":"village","warm":1,"title":["ĐIỀM","*LÀNH"],"items":[{"t":"house","x":540,"y":1340,"s":1.3},{"t":"bird","kind":"swallow","x":470,"y":720,"s":1.4},{"t":"bird","kind":"sparrow","x":700,"y":735,"s":1.3,"at":"good2"},{"t":"tag","text":"ÉN LÀM TỔ: CÓ LỘC","at":"cue:có lộc|good+2.4","y":500,"color":"gold","size":62},{"t":"tag","text":"SẺ, CHIM KHÁCH: TIN VUI","at":"cue:khách quý|good2+2.4","y":1300,"color":"gold","size":56}]},{"at":"bad","bg":"forest","red":0.22,"title":["ĐIỀM","*DỮ"],"items":[{"t":"bird","kind":"owl","x":360,"y":1000,"s":2},{"t":"bird","kind":"crow","x":730,"y":900,"s":1.7,"at":"bad+1"},{"t":"tag","text":"CÚ, QUẠ: BÁO TANG","at":"cue:tin tang|bad2+1.6","y":1260,"color":"red","size":72}]},{"at":"soul","bg":"room","title":["NGƯỜI THÂN","*VỀ THĂM"],"items":[{"t":"altar","x":540,"y":1100,"s":0.85},{"t":"ghost","x":850,"y":1000,"s":1.1,"at":"cue:về thăm|soul+3"},{"t":"bird","kind":"crow","x":520,"y":620,"s":1.2}]},{"at":"fix","bg":"room","title":["ÔNG BÀ","*DẶN RẰNG"],"items":[{"t":"oldwoman","x":850,"y":1340,"flip":true},{"t":"gate","x":360,"y":1050,"s":0.9,"color":"warm","anim":{"open":["fix2","fix2+1.2",0.1,1]}},{"t":"badge","icon":"x","cross":true,"color":"red","label":"KHÔNG ĐÁNH","x":200,"y":640,"at":"cue:đừng đánh|fix+1"},{"t":"badge","icon":"incense","label":"MỞ CỬA, THẮP NHANG","x":780,"y":640,"at":"cue:mở hết cửa|fix2+0.4"}]},{"at":"end","bg":"village","warm":1,"title":["DÙ TIN","*HAY KHÔNG"],"items":[{"t":"house","x":540,"y":1340,"s":1.2},{"t":"bird","kind":"crow","flying":true,"x":540,"y":900,"s":1.2,"to":[950,620]},{"t":"incense","x":250,"y":1340}]}],"meta":{"title":"Chim Lạ Bay Vào Nhà Là Điềm Gì? Lành Hay Dữ | Tâm Linh Dân Gian #ChimLa #TamLinh #YTShorts","description":"Chim lạ bay vào nhà, ông bà bảo là có điềm. Nhưng lành hay dữ, phải nhìn đúng con chim…\n\n📚 Series \"Chuyện tâm linh dân gian\"\n\n#tamlinh #kiengky #chimla #dangian #shorts","hashtags":"#tamlinh #kiengky #chimla #dangian #shorts","tags":["chim lạ bay vào nhà","chim bay vào nhà là điềm gì","điềm báo dân gian","tâm linh dân gian","kiêng kị","én làm tổ trong nhà"],"fb_description":"Chim lạ bay vào nhà, lành hay dữ? 🐦 Ông bà bảo phải nhìn đúng con chim.\n\n📚 Series \"Chuyện tâm linh dân gian\"\n💬 Nhà bạn đã từng gặp chưa?\n\n#tamlinh #kiengky #chimla"}}

## 7. Tập cần viết
(không gắn tập trong kế hoạch)

NỘI DUNG:
<<< DÁN NỘI DUNG / Ý TƯỞNG / KỊCH BẢN CỦA BẠN VÀO ĐÂY >>>
````

