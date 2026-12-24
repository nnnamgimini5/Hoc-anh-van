/* ==========================================================================
   ENGLISH 8 MASTER - Ngữ pháp lớp 8 theo 12 chủ đề (Global Success)
   Bài tập: câu hỏi | A | B | C | D | đáp án | giải thích
   Phần giảng và bài tập do ứng dụng tự soạn.
   ========================================================================== */
(function (global) {
  'use strict';

  const LESSONS = [
    { id: 'g1', unit: 'u1', title: 'Động từ chỉ sự thích, ghét + V-ing / to V', points: [
      ['Dùng khi nào', 'Nói về việc mình thích hoặc không thích làm.'],
      ['Theo sau bởi V-ing hoặc to V', 'like, love, hate, prefer: nghĩa gần như nhau. <b>I like reading. = I like to read.</b>'],
      ['Chỉ theo sau bởi V-ing', 'enjoy, fancy, dislike, detest, don\'t mind, adore. <b>She enjoys drawing.</b>'],
      ['Tính từ hay đi kèm', 'keen on, fond of, interested in, crazy about + V-ing. <b>He is keen on cycling.</b>'] ], ex: `
My sister enjoys ________ paper flowers.|make|making|to make|makes|B|"enjoy" chỉ đi với V-ing.
Would you mind ________ the window?|open|to open|opening|opened|C|"mind" + V-ing.
He is fond of ________ old coins.|collecting|collect|to collect|collects|A|Sau giới từ "of" dùng V-ing.
They detest ________ up early on Sundays.|get|to get|gets|getting|D|"detest" chỉ đi với V-ing.
Lan is interested ________ learning origami.|on|in|at|of|B|Cụm đúng: interested in + V-ing.
I don't fancy ________ out in this rain.|going|go|to go|went|A|"fancy" + V-ing.
Which sentence is correct?|She dislikes to wait.|She dislikes wait.|She dislikes waiting.|She dislikes waits.|C|"dislike" đi với V-ing.
Minh is keen ________ playing table tennis.|about|in|of|on|D|Cụm đúng: keen on + V-ing.` },

    { id: 'g2', unit: 'u2', title: 'So sánh hơn của trạng từ', points: [
      ['Dùng khi nào', 'So sánh cách hai người hoặc hai vật làm một việc.'],
      ['Trạng từ ngắn, giống tính từ', 'fast, hard, early, late, high + <b>-er than</b>. <b>Nam runs faster than Ba.</b>'],
      ['Trạng từ đuôi -ly', '<b>more + trạng từ + than</b>. <b>She sings more beautifully than me.</b>'],
      ['Bất quy tắc', 'well → <b>better</b>, badly → <b>worse</b>, far → farther / further.'] ], ex: `
My father drives ________ than my uncle.|more carefully|carefuller|careful|more careful|A|"carefully" là trạng từ dài: more carefully than.
Mai gets up ________ than her brother.|more early|earlier|early|earliest|B|"early" thêm -er: earlier.
This year the farmers worked ________ than last year.|hardly|more hard|harder|hardest|C|"hard" (chăm chỉ) → harder. "hardly" nghĩa là hầu như không.
He plays the piano ________ than I do.|good|more well|best|better|D|"well" → better.
Buses go ________ than trains.|slowlier|more slowly|slow|the slowest|B|"slowly" → more slowly.
Our team played ________ than theirs, so we lost.|worse|badly|better|worst|A|Thua nên chơi tệ hơn: badly → worse.
The new machine harvests rice ________ than the old one.|quick|more quickly|quickest|most quickly|B|Bổ nghĩa cho động từ "harvests" cần trạng từ: more quickly than.
Hoa can jump ________ than any other girl in her class.|high|more highly|higher|highest|C|"high" → higher.` },

    { id: 'g3', unit: 'u3', title: 'Câu đơn và câu ghép', points: [
      ['Câu đơn', 'Có một mệnh đề (một cụm chủ ngữ và động từ). <b>My brother likes chess.</b>'],
      ['Câu ghép', 'Có hai mệnh đề độc lập nối với nhau.'],
      ['Nối bằng liên từ', 'and (và), but (nhưng), or (hoặc), so (vì vậy). Có dấu phẩy trước liên từ. <b>I was tired, so I went to bed.</b>'],
      ['Nối bằng trạng từ liên kết', 'however (tuy nhiên), therefore (vì vậy), otherwise (nếu không thì). Đặt sau dấu chấm phẩy, trước dấu phẩy. <b>It rained; however, we went out.</b>'] ], ex: `
It was cold, ________ we stayed at home.|but|so|or|otherwise|B|Vế sau là kết quả: so.
Hurry up; ________, you will miss the bus.|however|therefore|otherwise|and|C|otherwise = nếu không thì.
I wanted to join the club, ________ my parents didn't agree.|but|so|or|therefore|A|Hai vế trái ngược nhau: but.
She studied hard; ________, she passed the exam.|otherwise|however|but|therefore|D|Vế sau là kết quả, đứng sau dấu chấm phẩy: therefore.
Which is a compound sentence?|Tom and Ann play chess.|Tom plays chess, and Ann reads books.|Tom plays chess after school.|Tom likes chess and books.|B|Câu ghép có hai mệnh đề độc lập: "Tom plays chess" và "Ann reads books".
You can text me, ________ you can call me.|or|so|but|however|A|Đưa ra lựa chọn: or.
The test was difficult; ________, most students did well.|therefore|so|however|otherwise|C|Hai ý trái ngược, sau dấu chấm phẩy: however.
Which is a simple sentence?|I was late, so I ran.|He sings, and she dances.|We tried, but we failed.|My friends and I went to the cinema.|D|Câu đơn chỉ có một cụm chủ ngữ và động từ: "My friends and I" + "went".` },

    { id: 'g4', unit: 'u4', title: 'Câu hỏi Yes/No, câu hỏi Wh-, danh từ đếm được và không đếm được', points: [
      ['Câu hỏi Yes/No', 'Trợ động từ hoặc to be đứng đầu câu. <b>Do they live in stilt houses?</b>'],
      ['Câu hỏi Wh-', 'Từ để hỏi + trợ động từ + chủ ngữ + động từ. <b>Where do the Cham live?</b>'],
      ['Danh từ đếm được', 'Có số ít, số nhiều. Hỏi số lượng bằng <b>How many</b>; dùng a/an, many, a few.'],
      ['Danh từ không đếm được', 'Không có số nhiều (rice, water, music, money). Hỏi bằng <b>How much</b>; dùng much, a little.'] ], ex: `
________ do the Ede live? In the Central Highlands.|What|Where|When|Who|B|Câu trả lời là nơi chốn: Where.
How ________ ethnic groups are there in Viet Nam?|much|many|long|often|B|"groups" đếm được số nhiều: How many.
________ your grandmother weave this scarf?|Did|Is|Was|Has been|A|Câu hỏi quá khứ với động từ thường "weave": Did.
There is only ________ water left in the bottle.|a few|many|a little|few|C|"water" không đếm được: a little.
How ________ rice do you need?|many|much|few|long|B|"rice" không đếm được: How much.
________ is the oldest person in the village? Mr Nung.|Which|Whose|Who|What|C|Câu trả lời là người: Who.
We saw ________ old statues in front of the house.|a little|much|a few|an|C|"statues" đếm được số nhiều: a few.
Which noun is uncountable?|costume|gong|flute|music|D|"music" không đếm được.` },

    { id: 'g5', unit: 'u5', title: 'Khi nào không dùng mạo từ', points: [
      ['Nói chung chung', 'Không dùng "the" trước danh từ số nhiều hoặc không đếm được khi nói chung. <b>Children love toys.</b>'],
      ['Bữa ăn, môn học, môn thể thao', '<b>have breakfast, learn maths, play football</b>'],
      ['Phương tiện với "by"', '<b>go by bus, travel by train</b>'],
      ['Tên riêng', 'Tên người, thành phố, phần lớn tên nước, ngôn ngữ: <b>Hue, Japan, English</b>. Nhưng: the UK, the USA.'],
      ['Vẫn dùng "the"', 'Khi người nghe biết đang nói đến cái nào: <b>The book on the table is mine.</b>'] ], ex: `
We usually have ________ lunch at twelve.|a|an|the|no article (Ø)|D|Không dùng mạo từ trước tên bữa ăn.
My mother goes to work by ________ bus.|no article (Ø)|a|the|an|A|"by + phương tiện" không có mạo từ.
________ pagoda at the end of the street is very old.|A|An|The|No article (Ø)|C|Đã xác định rõ ngôi chùa nào: The.
Vietnamese people love ________ rice.|the|no article (Ø)|a|an|B|Nói chung về cơm gạo: không dùng mạo từ.
She lives in ________ USA.|no article (Ø)|a|the|an|C|Tên nước này đi với "the": the USA.
He is learning to play ________ badminton.|no article (Ø)|the|a|an|A|Môn thể thao không dùng mạo từ.
There is ________ old temple near my school.|a|an|the|no article (Ø)|B|Nhắc lần đầu, "old" bắt đầu bằng nguyên âm: an.
Which sentence is correct?|The Tet is in January.|I like the maths.|She speaks the English well.|They travelled by train.|D|"by train" không có mạo từ; các câu còn lại thừa "the".` },

    { id: 'g6', unit: 'u6', title: 'Thì tương lai đơn và câu điều kiện loại 1', points: [
      ['Tương lai đơn', '<b>will / won\'t + động từ nguyên mẫu</b>: dự đoán, lời hứa, quyết định ngay lúc nói.'],
      ['Câu điều kiện loại 1', 'Việc có thể xảy ra ở hiện tại hoặc tương lai.'],
      ['Công thức', '<b>If + hiện tại đơn, will + động từ nguyên mẫu.</b> If it rains, we will stay at home.'],
      ['Lưu ý', 'Không dùng "will" ngay sau "if". <b>Unless = if ... not.</b>'] ], ex: `
If it ________ tomorrow, we will cancel the picnic.|will rain|rains|rained|raining|B|Sau "if" dùng hiện tại đơn: rains.
If you eat all that cake now, you ________ sick tonight.|feel|felt|will feel|feeling|C|Mệnh đề chính: will + V.
I promise I ________ late again.|won't be|don't be|am not|wasn't|A|Lời hứa: won't + V.
________ you hurry, you will miss the train.|If|When|Because|Unless|D|Unless = nếu không.
She will help us if she ________ free time.|will have|has|had|having|B|Mệnh đề "if" dùng hiện tại đơn, chủ ngữ "she": has.
What ________ you do if you see a snake on our trip tomorrow?|do|did|are|will|D|Mệnh đề chính của câu điều kiện loại 1: will.
Our children ________ these traditions in the future if we don't practise them now.|will lose|lose|lost|losing|A|Kết quả có thể xảy ra trong tương lai: will lose.
If he doesn't change his lifestyle, he ________ healthy.|isn't|won't be|wasn't|doesn't be|B|Mệnh đề chính: won't be.` },

    { id: 'g7', unit: 'u7', title: 'Câu phức với mệnh đề trạng ngữ chỉ thời gian', points: [
      ['Câu phức', 'Một mệnh đề chính và một mệnh đề phụ.'],
      ['Từ nối thời gian', 'when (khi), while (trong khi), before (trước khi), after (sau khi), until / till (cho đến khi), as soon as (ngay khi).'],
      ['Vị trí', 'Mệnh đề phụ đứng trước thì có dấu phẩy. <b>When he came, I was reading.</b> / <b>I was reading when he came.</b>'],
      ['Nói về tương lai', 'Mệnh đề thời gian dùng hiện tại đơn, không dùng "will". <b>I will call you when I arrive.</b>'] ], ex: `
Turn off the lights ________ you leave the room.|until|before|while|after|B|Tắt đèn trước khi ra khỏi phòng: before.
I will wait here ________ you come back.|until|while|after|before|A|Chờ cho đến khi: until.
We will start the clean-up as soon as everyone ________.|will arrive|arrived|arrives|arriving|C|Mệnh đề thời gian nói về tương lai dùng hiện tại đơn.
________ I was picking up litter, I found a ring.|Until|While|As soon as|Before|B|Việc đang diễn ra thì việc khác xảy ra: While.
They planted new trees ________ the old ones died.|after|until|while|before that|A|Trồng cây mới sau khi cây cũ chết: after.
When the factory ________, the air will be cleaner.|will close|closed|closes|closing|C|Sau "when" nói về tương lai dùng hiện tại đơn.
Which sentence is a complex sentence?|I recycle paper.|I recycle paper, and she plants trees.|I recycle paper and glass.|I recycle paper after I use it.|D|Câu phức có mệnh đề phụ, ở đây là "after I use it".
Don't drink the water ________ you are sure that it is clean.|while|until|as soon as|when|B|Không ... cho đến khi: until.` },

    { id: 'g8', unit: 'u8', title: 'Trạng từ tần suất và hiện tại đơn chỉ tương lai', points: [
      ['Trạng từ tần suất', 'always (luôn luôn), usually, often, sometimes, rarely, never (không bao giờ).'],
      ['Vị trí', 'Trước động từ thường, sau động từ to be. <b>I often shop online. / She is never late.</b>'],
      ['Hỏi tần suất', '<b>How often do you go shopping?</b>'],
      ['Hiện tại đơn chỉ tương lai', 'Dùng cho lịch trình, giờ giấc cố định. <b>The sale starts tomorrow.</b>'] ], ex: `
The supermarket ________ at 10 p.m. tonight.|closes|closing|close|is close|A|Lịch cố định, chủ ngữ số ít: closes.
She ________ late for work.|is never|never is|never does|does never|A|Trạng từ tần suất đứng sau to be.
________ do you go to the open-air market? Twice a month.|How long|How much|How often|How far|C|Hỏi tần suất: How often.
My father ________ shops online. He likes real shops.|always|rarely|usually|often|B|Thích cửa hàng thật nên hiếm khi mua trên mạng: rarely.
The train to Vinh ________ at 6:30 tomorrow morning.|leave|leaving|left|leaves|D|Lịch tàu: hiện tại đơn, leaves.
Which sentence is correct?|I buy always fruit here.|I always buy fruit here.|Always I am buy fruit here.|I am always buy fruit here.|B|Trạng từ tần suất đứng trước động từ thường.
What time ________ the sale start on Friday?|does|is|do|are|A|Chủ ngữ số ít "the sale" với động từ "start": does.
He hates crowds, so he ________ goes to the mall at weekends.|always|usually|never|often|C|Ghét chỗ đông nên không bao giờ đi: never.` },

    { id: 'g9', unit: 'u9', title: 'Thì quá khứ tiếp diễn', points: [
      ['Công thức', '<b>was / were + V-ing.</b> I, he, she, it + was; you, we, they + were.'],
      ['Dùng khi nào', 'Việc đang diễn ra tại một thời điểm trong quá khứ. <b>At 9 p.m. last night, I was sleeping.</b>'],
      ['Kết hợp với quá khứ đơn', 'Việc dài đang diễn ra dùng quá khứ tiếp diễn, việc ngắn xen vào dùng quá khứ đơn. <b>We were eating when the lights went out.</b>'],
      ['While', 'Hai việc cùng diễn ra: <b>While Mum was cooking, Dad was watching the news.</b>'] ], ex: `
At 8 p.m. yesterday, they ________ the weather forecast.|watch|were watching|are watching|have watched|B|Thời điểm cụ thể trong quá khứ: were watching.
I ________ home when the storm started.|have walked|am walking|was walking|walk|C|Việc đang diễn ra thì việc khác xen vào.
What ________ you doing when the earthquake happened?|were|was|did|are|A|Chủ ngữ "you": were.
While we were sleeping, a tree ________ on the roof.|was falling|falls|fall|fell|D|Việc ngắn xen vào: quá khứ đơn, fell.
She ________ listening when the teacher gave the instructions.|wasn't|weren't|didn't|isn't|A|Chủ ngữ "She": wasn't + V-ing.
________ it raining when you left?|Did|Were|Was|Is|C|Chủ ngữ "it": Was.
While Dad was closing the windows, Mum ________ food.|prepares|was preparing|is preparing|prepare|B|Hai việc cùng diễn ra trong quá khứ.
The volcano erupted while people ________ in the fields.|are working|was working|work|were working|D|"people" số nhiều: were working.` },

    { id: 'g10', unit: 'u10', title: 'Giới từ chỉ nơi chốn, thời gian và đại từ sở hữu', points: [
      ['Thời gian', '<b>at</b> + giờ; <b>on</b> + ngày, thứ; <b>in</b> + tháng, năm, mùa, buổi trong ngày; <b>by</b> + mốc hạn chót; <b>for</b> + khoảng thời gian kéo dài (for two hours).'],
      ['Nơi chốn', '<b>at</b> + địa điểm; <b>on</b> + bề mặt, tầng nhà; <b>in</b> + thành phố, nước, bên trong; opposite, between, next to, in front of.'],
      ['Đại từ sở hữu', 'mine, yours, his, hers, ours, theirs. Thay cho tính từ sở hữu + danh từ.'],
      ['Phân biệt', '<b>This is my phone. = This phone is mine.</b> Sau đại từ sở hữu không có danh từ.'] ], ex: `
Our video call starts ________ 7:30.|on|in|at|by the|C|Giờ cụ thể: at.
This tablet isn't mine. It's ________.|her|hers|she|her's|B|Không có danh từ phía sau: hers.
The meeting is ________ Monday morning.|on|in|at|for|A|Buổi của một thứ cụ thể: on Monday morning.
My smartphone is new, but ________ is old.|your|you|yours|your's|C|Thay cho "your smartphone": yours.
We talked online ________ two hours.|since|for|in|at|B|Khoảng thời gian kéo dài: for.
You must send the email ________ Friday at the latest.|by|for|in|at|A|Hạn chót: by Friday.
The computer room is ________ the second floor.|in|at|to|on|D|Tầng nhà: on the second floor.
Their house has a big garden. ________ is much smaller.|Our|Ours|We|Us|B|Thay cho "Our garden": Ours.` },

    { id: 'g11', unit: 'u11', title: 'Câu tường thuật: câu kể', points: [
      ['Khi nào lùi thì', 'Khi động từ tường thuật ở quá khứ (said, told).'],
      ['Lùi thì', 'hiện tại đơn → quá khứ đơn; hiện tại tiếp diễn → quá khứ tiếp diễn; will → would; can → could.'],
      ['Đổi từ chỉ thời gian, nơi chốn', 'now → then; today → that day; tomorrow → the next day; here → there; this → that.'],
      ['say và tell', '<b>said (that)</b> ..., <b>told + người + (that)</b> ... <b>She said she was busy. / She told me she was busy.</b>'] ], ex: `
"I am tired," Lan said. → Lan said she ________ tired.|is|was|were|be|B|Hiện tại đơn lùi thành quá khứ đơn: was.
"I will invent a new robot," he said. → He said he ________ a new robot.|will invent|invents|would invent|invented|C|will → would.
She ________ me that the app was free.|said|told|spoke|talked|B|Có tân ngữ "me" ngay sau: told.
"We are doing an experiment," they said. → They said they ________ an experiment.|were doing|are doing|did|have done|A|Hiện tại tiếp diễn → quá khứ tiếp diễn.
"I can fix the computer," Nam said. → Nam said he ________ fix the computer.|can|will|could|may|C|can → could.
"I will come here tomorrow," she said. → She said she would come there ________.|tomorrow|today|yesterday|the next day|D|tomorrow → the next day.
The teacher ________ that robots were useful.|told|said|asked us|told to|B|Không có tân ngữ chỉ người: said that.
"My sister likes science," he said. → He said ________ sister liked science.|my|her|his|your|C|"My" là của người nói (he): his.` },

    { id: 'g12', unit: 'u12', title: 'Câu tường thuật: câu hỏi', points: [
      ['Câu hỏi Yes/No', '<b>asked (+ người) + if / whether + chủ ngữ + động từ</b>. "Do you like Mars?" → He asked if I liked Mars.'],
      ['Câu hỏi Wh-', '<b>asked (+ người) + từ để hỏi + chủ ngữ + động từ</b>. "Where is it?" → She asked where it was.'],
      ['Trật tự từ', 'Trở về trật tự câu kể: không đảo trợ động từ, bỏ do / does / did, bỏ dấu hỏi.'],
      ['Lùi thì', 'Giống câu kể: động từ lùi về quá khứ khi "asked" ở quá khứ.'] ], ex: `
"Do you believe in aliens?" he asked me. → He asked me ________ in aliens.|do I believe|if I believed|that I believed|if did I believe|B|Câu hỏi Yes/No: if + chủ ngữ + động từ lùi thì.
"Where is the telescope?" she asked. → She asked where the telescope ________.|is|was it|was|is it|C|Từ để hỏi + chủ ngữ + động từ lùi thì.
They asked me what ________ about Mars.|did I know|I knew|do I know|knew I|B|Trật tự câu kể: I knew.
"Can people live on Venus?" Mai asked. → Mai asked ________ people could live on Venus.|whether|that|what|did|A|Câu hỏi Yes/No: whether hoặc if.
"When will the rocket leave?" → He asked when the rocket ________.|will leave|would it leave|leaves|would leave|D|will → would, trật tự câu kể.
Which sentence is correct?|She asked where was he.|She asked where he was.|She asked where is he.|She asked that where he was.|B|Từ để hỏi + chủ ngữ + động từ.
The boy asked his teacher ________ there was water on Mars.|if|that|what|do|A|Câu hỏi Yes/No: if.
"How far is the Moon?" → He asked how far ________.|is the Moon|was the Moon|the Moon was|the Moon is it|C|how far + chủ ngữ + was.` }
  ];

  const KEYS = ['A', 'B', 'C', 'D'];
  LESSONS.forEach((l) => {
    l.questions = l.ex
      .trim()
      .split('\n')
      .map((line, i) => {
        const p = line.split('|');
        return {
          id: l.id + '-' + (i + 1),
          section: 'grammar',
          number: i + 1,
          instruction: 'Chọn đáp án đúng. (' + l.title + ')',
          sentence: p[0],
          options: KEYS.map((key, k) => ({ key, word: p[k + 1] })),
          answer: p[5],
          explanation: p[6]
        };
      });
    delete l.ex;
  });

  /* Động từ bất quy tắc: nguyên mẫu | quá khứ | quá khứ phân từ | nghĩa */
  const IRREGULAR = `
be|was/were|been|thì, là, ở
become|became|become|trở thành
begin|began|begun|bắt đầu
bite|bit|bitten|cắn
blow|blew|blown|thổi
break|broke|broken|làm vỡ
bring|brought|brought|mang đến
build|built|built|xây dựng
burn|burnt/burned|burnt/burned|đốt, cháy
buy|bought|bought|mua
catch|caught|caught|bắt, chụp lấy
choose|chose|chosen|chọn
come|came|come|đến
cost|cost|cost|có giá
cut|cut|cut|cắt
dig|dug|dug|đào
do|did|done|làm
draw|drew|drawn|vẽ
dream|dreamt/dreamed|dreamt/dreamed|mơ
drink|drank|drunk|uống
drive|drove|driven|lái xe
eat|ate|eaten|ăn
fall|fell|fallen|ngã, rơi
feed|fed|fed|cho ăn
feel|felt|felt|cảm thấy
fight|fought|fought|chiến đấu
find|found|found|tìm thấy
fly|flew|flown|bay
forget|forgot|forgotten|quên
forgive|forgave|forgiven|tha thứ
freeze|froze|frozen|đóng băng
get|got|got|nhận được, trở nên
give|gave|given|cho
go|went|gone|đi
grow|grew|grown|mọc, trồng
hang|hung|hung|treo
have|had|had|có
hear|heard|heard|nghe thấy
hide|hid|hidden|trốn, giấu
hit|hit|hit|đánh
hold|held|held|cầm, tổ chức
hurt|hurt|hurt|làm đau
keep|kept|kept|giữ
know|knew|known|biết
lay|laid|laid|đặt, để
lead|led|led|dẫn dắt
learn|learnt/learned|learnt/learned|học
leave|left|left|rời đi
lend|lent|lent|cho vay
let|let|let|để cho
lie|lay|lain|nằm
light|lit|lit|thắp sáng
lose|lost|lost|mất, thua
make|made|made|làm ra
mean|meant|meant|có nghĩa là
meet|met|met|gặp
pay|paid|paid|trả tiền
put|put|put|đặt
read|read|read|đọc
ride|rode|ridden|cưỡi, đi (xe)
ring|rang|rung|reo
rise|rose|risen|mọc lên, tăng lên
run|ran|run|chạy
say|said|said|nói
see|saw|seen|nhìn thấy
sell|sold|sold|bán
send|sent|sent|gửi
set|set|set|đặt, thiết lập
shake|shook|shaken|rung, lắc
shine|shone|shone|tỏa sáng
shoot|shot|shot|bắn
show|showed|shown|cho xem
shut|shut|shut|đóng lại
sing|sang|sung|hát
sink|sank|sunk|chìm
sit|sat|sat|ngồi
sleep|slept|slept|ngủ
speak|spoke|spoken|nói (chuyện)
spend|spent|spent|tiêu, dành (thời gian)
stand|stood|stood|đứng
steal|stole|stolen|ăn trộm
swim|swam|swum|bơi
take|took|taken|lấy, cầm
teach|taught|taught|dạy
tell|told|told|kể, bảo
think|thought|thought|nghĩ
throw|threw|thrown|ném
understand|understood|understood|hiểu
wake|woke|woken|thức dậy
wear|wore|worn|mặc, đeo
weave|wove|woven|dệt
win|won|won|thắng
write|wrote|written|viết`
    .trim()
    .split('\n')
    .map((line, i) => {
      const [v1, v2, v3, meaning] = line.split('|');
      return { id: 'iv-' + (i + 1), v1, v2, v3, meaning };
    });

  global.ENG8_GRAMMAR = {
    lessons: LESSONS,
    irregular: IRREGULAR,
    getLesson: (id) => LESSONS.find((l) => l.id === id) || null
  };
})(window);
