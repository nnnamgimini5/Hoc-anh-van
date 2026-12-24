/* ==========================================================================
   ENGLISH 8 MASTER - Ngân hàng câu hỏi chính thức (41 câu)
   Nguồn dữ liệu duy nhất: supernigga.docx (đã đối chiếu 100% ảnh gốc & bảng đáp án)
   - Pronunciation: 10 câu (1A, 2B, 3B, 4D, 5C, 6D, 7C, 8B, 9A, 10D)
   - Word Stress:   10 câu (1D, 2B, 3A, 4A, 5C, 6D, 7C, 8B, 9D, 10C)
   - Word Form:     21 câu (Câu 22 "perform" không có câu hỏi gốc nên không đưa vào)
   ========================================================================== */

(function (global) {
  'use strict';

  const QUIZ_META = {
    sourceFile: 'supernigga.docx',
    totalQuestions: 41,
    counts: {
      pronunciation: 10,
      stress: 10,
      wordform: 21
    },
    excludedNote:
      'Câu 22 phần Word Form có đáp án "perform" trong bảng đáp án gốc nhưng không có câu hỏi trong ảnh đề gốc, nên không đưa vào ứng dụng theo đúng nguyên tắc không tự sáng tác câu hỏi.'
  };

  const QUESTIONS = [
    /* ======================================================================
       PHẦN 1: PRONUNCIATION – PHÁT ÂM (10 CÂU)
       ====================================================================== */
    {
      id: 'p1',
      section: 'pronunciation',
      number: 1,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'cook', before: 'c', underlined: 'oo', after: 'k', ipa: '/kʊk/', sound: '/ʊ/', meaning: 'nấu ăn' },
        { key: 'B', word: 'pool', before: 'p', underlined: 'oo', after: 'l', ipa: '/puːl/', sound: '/uː/', meaning: 'hồ bơi' },
        { key: 'C', word: 'school', before: 'sch', underlined: 'oo', after: 'l', ipa: '/skuːl/', sound: '/uː/', meaning: 'trường học' },
        { key: 'D', word: 'cartoon', before: 'cart', underlined: 'oo', after: 'n', ipa: '/kɑːˈtuːn/', sound: '/uː/', meaning: 'phim hoạt hình' }
      ],
      answer: 'A',
      explanation: 'Phần gạch chân "oo" trong "cook" phát âm là /ʊ/ (ngắn), trong khi ở "pool", "school" và "cartoon" đều phát âm là /uː/ (dài).'
    },
    {
      id: 'p2',
      section: 'pronunciation',
      number: 2,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'push', before: 'p', underlined: 'u', after: 'sh', ipa: '/pʊʃ/', sound: '/ʊ/', meaning: 'đẩy' },
        { key: 'B', word: 'June', before: 'J', underlined: 'u', after: 'ne', ipa: '/dʒuːn/', sound: '/uː/', meaning: 'tháng Sáu' },
        { key: 'C', word: 'put', before: 'p', underlined: 'u', after: 't', ipa: '/pʊt/', sound: '/ʊ/', meaning: 'đặt, để' },
        { key: 'D', word: 'sugar', before: 's', underlined: 'u', after: 'gar', ipa: '/ˈʃʊɡə(r)/', sound: '/ʊ/', meaning: 'đường' }
      ],
      answer: 'B',
      explanation: 'Phần gạch chân "u" trong "June" phát âm là /uː/ (dài), còn trong "push", "put" và "sugar" đều phát âm là /ʊ/ (ngắn).'
    },
    {
      id: 'p3',
      section: 'pronunciation',
      number: 3,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'activity', before: '', underlined: 'a', after: 'ctivity', ipa: '/ækˈtɪvəti/', sound: '/æ/', meaning: 'hoạt động' },
        { key: 'B', word: 'village', before: 'vill', underlined: 'a', after: 'ge', ipa: '/ˈvɪlɪdʒ/', sound: '/ɪ/', meaning: 'ngôi làng' },
        { key: 'C', word: 'hospitable', before: 'hospit', underlined: 'a', after: 'ble', ipa: '/hɒˈspɪtəbl/', sound: '/ə/', meaning: 'hiếu khách' },
        { key: 'D', word: 'buffalo', before: 'buff', underlined: 'a', after: 'lo', ipa: '/ˈbʌfələʊ/', sound: '/ə/', meaning: 'con trâu' }
      ],
      answer: 'B',
      explanation: 'Đáp án chính thức là B (village): chữ "a" trong "village" phát âm là /ɪ/ (/ˈvɪlɪdʒ/), khác với âm /ə/ ở "hospitable" (/hɒˈspɪtəbl/) và "buffalo" (/ˈbʌfələʊ/). Lưu ý thêm theo từ điển chuẩn: chữ "a" đầu trong "activity" phát âm là /æ/ (/ækˈtɪvəti/).'
    },
    {
      id: 'p4',
      section: 'pronunciation',
      number: 4,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'pick', before: 'p', underlined: 'i', after: 'ck', ipa: '/pɪk/', sound: '/ɪ/', meaning: 'hái, nhặt' },
        { key: 'B', word: 'milk', before: 'm', underlined: 'i', after: 'lk', ipa: '/mɪlk/', sound: '/ɪ/', meaning: 'sữa' },
        { key: 'C', word: 'interest', before: '', underlined: 'i', after: 'nterest', ipa: '/ˈɪntrəst/', sound: '/ɪ/', meaning: 'sự quan tâm, hứng thú' },
        { key: 'D', word: 'pencil', before: 'penc', underlined: 'i', after: 'l', ipa: '/ˈpensl/', sound: '/ə/ (âm yếu)', meaning: 'bút chì' }
      ],
      answer: 'D',
      explanation: 'Phần gạch chân "i" trong "pencil" (/ˈpensl/ hoặc /ˈpensəl/) là âm yếu /ə/ (hoặc lược âm trước âm tiết /l/), còn trong "pick", "milk" và "interest" đều phát âm là /ɪ/.'
    },
    {
      id: 'p5',
      section: 'pronunciation',
      number: 5,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'ensure', before: 'ens', underlined: 'ure', after: '', ipa: '/ɪnˈʃʊə(r)/', sound: '/ʊə(r)/', meaning: 'đảm bảo' },
        { key: 'B', word: 'mature', before: 'mat', underlined: 'ure', after: '', ipa: '/məˈtʃʊə(r)/', sound: '/ʊə(r)/', meaning: 'trưởng thành' },
        { key: 'C', word: 'future', before: 'fut', underlined: 'ure', after: '', ipa: '/ˈfjuːtʃə(r)/', sound: '/ə(r)/', meaning: 'tương lai' },
        { key: 'D', word: 'sure', before: 's', underlined: 'ure', after: '', ipa: '/ʃʊə(r)/', sound: '/ʊə(r)/', meaning: 'chắc chắn' }
      ],
      answer: 'C',
      explanation: 'Phần gạch chân "ure" trong "future" (/ˈfjuːtʃə(r)/) không nhận trọng âm nên phát âm là /ə(r)/, còn trong "ensure", "mature" và "sure" đều phát âm là /ʊə(r)/.'
    },
    {
      id: 'p6',
      section: 'pronunciation',
      number: 6,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'culture', before: '', underlined: 'c', after: 'ulture', ipa: '/ˈkʌltʃə(r)/', sound: '/k/', meaning: 'văn hóa' },
        { key: 'B', word: 'costume', before: '', underlined: 'c', after: 'ostume', ipa: '/ˈkɒstjuːm/', sound: '/k/', meaning: 'trang phục' },
        { key: 'C', word: 'musical', before: 'musi', underlined: 'c', after: 'al', ipa: '/ˈmjuːzɪkl/', sound: '/k/', meaning: 'thuộc âm nhạc' },
        { key: 'D', word: 'city', before: '', underlined: 'c', after: 'ity', ipa: '/ˈsɪti/', sound: '/s/', meaning: 'thành phố' }
      ],
      answer: 'D',
      explanation: 'Chữ "c" trong "city" đứng trước nguyên âm "i" nên phát âm là /s/, còn trong "culture", "costume" và "musical" đều phát âm là /k/.'
    },
    {
      id: 'p7',
      section: 'pronunciation',
      number: 7,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'certain', before: '', underlined: 'c', after: 'ertain', ipa: '/ˈsɜːtn/', sound: '/s/', meaning: 'chắc chắn' },
        { key: 'B', word: 'century', before: '', underlined: 'c', after: 'entury', ipa: '/ˈsentʃəri/', sound: '/s/', meaning: 'thế kỷ' },
        { key: 'C', word: 'coastal', before: '', underlined: 'c', after: 'oastal', ipa: '/ˈkəʊstl/', sound: '/k/', meaning: 'ven biển' },
        { key: 'D', word: 'center', before: '', underlined: 'c', after: 'enter', ipa: '/ˈsentə(r)/', sound: '/s/', meaning: 'trung tâm' }
      ],
      answer: 'C',
      explanation: 'Chữ "c" trong "coastal" đứng trước "o" nên phát âm là /k/, trong khi ở "certain", "century" và "center" đều đứng trước "e" nên phát âm là /s/.'
    },
    {
      id: 'p8',
      section: 'pronunciation',
      number: 8,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'girl', before: '', underlined: 'g', after: 'irl', ipa: '/ɡɜːl/', sound: '/ɡ/', meaning: 'cô gái' },
        { key: 'B', word: 'longevity', before: 'lon', underlined: 'g', after: 'evity', ipa: '/lɒnˈdʒevəti/', sound: '/dʒ/', meaning: 'sự trường thọ' },
        { key: 'C', word: 'group', before: '', underlined: 'g', after: 'roup', ipa: '/ɡruːp/', sound: '/ɡ/', meaning: 'nhóm' },
        { key: 'D', word: 'garden', before: '', underlined: 'g', after: 'arden', ipa: '/ˈɡɑːdn/', sound: '/ɡ/', meaning: 'khu vườn' }
      ],
      answer: 'B',
      explanation: 'Chữ "g" trong "longevity" (/lɒnˈdʒevəti/) phát âm là /dʒ/, còn trong "girl", "group" và "garden" đều phát âm là /ɡ/.'
    },
    {
      id: 'p9',
      section: 'pronunciation',
      number: 9,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'thank', before: 'tha', underlined: 'n', after: 'k', ipa: '/θæŋk/', sound: '/ŋ/', meaning: 'cảm ơn' },
        { key: 'B', word: 'thin', before: 'thi', underlined: 'n', after: '', ipa: '/θɪn/', sound: '/n/', meaning: 'mỏng, gầy' },
        { key: 'C', word: 'land', before: 'la', underlined: 'n', after: 'd', ipa: '/lænd/', sound: '/n/', meaning: 'đất liền' },
        { key: 'D', word: 'lantern', before: 'la', underlined: 'n', after: 'tern', ipa: '/ˈlæntən/', sound: '/n/', meaning: 'đèn lồng' }
      ],
      answer: 'A',
      explanation: 'Chữ "n" trong "thank" đứng trước "k" nên phát âm là /ŋ/ (/θæŋk/), còn trong "thin", "land" và "lantern" đều phát âm là /n/.'
    },
    {
      id: 'p10',
      section: 'pronunciation',
      number: 10,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      options: [
        { key: 'A', word: 'think', before: 'thi', underlined: 'n', after: 'k', ipa: '/θɪŋk/', sound: '/ŋ/', meaning: 'suy nghĩ' },
        { key: 'B', word: 'bank', before: 'ba', underlined: 'n', after: 'k', ipa: '/bæŋk/', sound: '/ŋ/', meaning: 'ngân hàng' },
        { key: 'C', word: 'uncle', before: 'u', underlined: 'n', after: 'cle', ipa: '/ˈʌŋkl/', sound: '/ŋ/', meaning: 'chú, bác, cậu' },
        { key: 'D', word: 'unique', before: 'u', underlined: 'n', after: 'ique', ipa: '/juˈniːk/', sound: '/n/', meaning: 'độc đáo' }
      ],
      answer: 'D',
      explanation: 'Chữ "n" trong "unique" (/juˈniːk/) phát âm là /n/, trong khi ở "think", "bank" và "uncle" đứng trước âm /k/ nên phát âm là /ŋ/.'
    },

    /* ======================================================================
       PHẦN 2: WORD STRESS – NHẤN ÂM (10 CÂU)
       ====================================================================== */
    {
      id: 's1',
      section: 'stress',
      number: 1,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'costume', ipa: '/ˈkɒstjuːm/', stress: 1, meaning: 'trang phục' },
        { key: 'B', word: 'festival', ipa: '/ˈfestɪvl/', stress: 1, meaning: 'lễ hội' },
        { key: 'C', word: 'village', ipa: '/ˈvɪlɪdʒ/', stress: 1, meaning: 'ngôi làng' },
        { key: 'D', word: 'tradition', ipa: '/trəˈdɪʃn/', stress: 2, meaning: 'truyền thống' }
      ],
      answer: 'D',
      explanation: '"tradition" (/trəˈdɪʃn/) nhấn âm tiết thứ 2 (từ có đuôi -tion nhấn ngay trước nó), còn "costume", "festival" và "village" đều nhấn âm tiết thứ 1.'
    },
    {
      id: 's2',
      section: 'stress',
      number: 2,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'majority', ipa: '/məˈdʒɒrəti/', stress: 2, meaning: 'đa số' },
        { key: 'B', word: 'generation', ipa: '/ˌdʒenəˈreɪʃn/', stress: 3, meaning: 'thế hệ' },
        { key: 'C', word: 'minority', ipa: '/maɪˈnɒrəti/', stress: 2, meaning: 'thiểu số' },
        { key: 'D', word: 'community', ipa: '/kəˈmjuːnəti/', stress: 2, meaning: 'cộng đồng' }
      ],
      answer: 'B',
      explanation: '"generation" (/ˌdʒenəˈreɪʃn/) nhấn âm tiết thứ 3 (trước đuôi -tion), còn "majority", "minority" và "community" (đuôi -ity nhấn âm tiết thứ 3 từ cuối lên) đều nhấn âm tiết thứ 2.'
    },
    {
      id: 's3',
      section: 'stress',
      number: 3,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'routine', ipa: '/ruːˈtiːn/', stress: 2, meaning: 'thói quen hằng ngày' },
        { key: 'B', word: 'lifestyle', ipa: '/ˈlaɪfstaɪl/', stress: 1, meaning: 'lối sống' },
        { key: 'C', word: 'habit', ipa: '/ˈhæbɪt/', stress: 1, meaning: 'thói quen' },
        { key: 'D', word: 'forum', ipa: '/ˈfɔːrəm/', stress: 1, meaning: 'diễn đàn' }
      ],
      answer: 'A',
      explanation: '"routine" (/ruːˈtiːn/) nhấn âm tiết thứ 2 (từ gốc Pháp có đuôi -ine nhận trọng âm), còn "lifestyle", "habit" và "forum" đều nhấn âm tiết thứ 1.'
    },
    {
      id: 's4',
      section: 'stress',
      number: 4,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'celebrate', ipa: '/ˈselɪbreɪt/', stress: 1, meaning: 'tổ chức ăn mừng' },
        { key: 'B', word: 'pagoda', ipa: '/pəˈɡəʊdə/', stress: 2, meaning: 'ngôi chùa' },
        { key: 'C', word: 'contestant', ipa: '/kənˈtestənt/', stress: 2, meaning: 'thí sinh' },
        { key: 'D', word: 'communal', ipa: '/kəˈmjuːnl/', stress: 2, meaning: 'công cộng, chung' }
      ],
      answer: 'A',
      explanation: '"celebrate" (/ˈselɪbreɪt/) nhấn âm tiết thứ 1 (động từ 3 âm tiết đuôi -ate thường nhấn âm 1), còn "pagoda", "contestant" và "communal" đều nhấn âm tiết thứ 2.'
    },
    {
      id: 's5',
      section: 'stress',
      number: 5,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'offering', ipa: '/ˈɒfərɪŋ/', stress: 1, meaning: 'lễ vật cúng' },
        { key: 'B', word: 'concentrate', ipa: '/ˈkɒnsntreɪt/', stress: 1, meaning: 'tập trung' },
        { key: 'C', word: 'performance', ipa: '/pəˈfɔːməns/', stress: 2, meaning: 'buổi biểu diễn' },
        { key: 'D', word: 'cultivate', ipa: '/ˈkʌltɪveɪt/', stress: 1, meaning: 'trồng trọt, canh tác' }
      ],
      answer: 'C',
      explanation: '"performance" (/pəˈfɔːməns/) nhấn âm tiết thứ 2 (theo động từ gốc perˈform), còn "offering", "concentrate" và "cultivate" đều nhấn âm tiết thứ 1.'
    },
    {
      id: 's6',
      section: 'stress',
      number: 6,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'cultural', ipa: '/ˈkʌltʃərəl/', stress: 1, meaning: 'thuộc văn hóa' },
        { key: 'B', word: 'possible', ipa: '/ˈpɒsəbl/', stress: 1, meaning: 'có thể' },
        { key: 'C', word: 'media', ipa: '/ˈmiːdiə/', stress: 1, meaning: 'truyền thông' },
        { key: 'D', word: 'overlook', ipa: '/ˌəʊvəˈlʊk/', stress: 3, meaning: 'nhìn ra, bỏ qua' }
      ],
      answer: 'D',
      explanation: '"overlook" (/ˌəʊvəˈlʊk/) là động từ ghép nhấn âm tiết thứ 3, trong khi "cultural", "possible" và "media" đều nhấn âm tiết thứ 1.'
    },
    {
      id: 's7',
      section: 'stress',
      number: 7,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'account', ipa: '/əˈkaʊnt/', stress: 2, meaning: 'tài khoản' },
        { key: 'B', word: 'connect', ipa: '/kəˈnekt/', stress: 2, meaning: 'kết nối' },
        { key: 'C', word: 'pressure', ipa: '/ˈpreʃə(r)/', stress: 1, meaning: 'áp lực' },
        { key: 'D', word: 'prefer', ipa: '/prɪˈfɜː(r)/', stress: 2, meaning: 'thích hơn' }
      ],
      answer: 'C',
      explanation: '"pressure" (/ˈpreʃə(r)/) là danh từ 2 âm tiết nhấn âm tiết thứ 1, còn "account", "connect" và "prefer" đều nhấn âm tiết thứ 2.'
    },
    {
      id: 's8',
      section: 'stress',
      number: 8,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'orchard', ipa: '/ˈɔːtʃəd/', stress: 1, meaning: 'vườn cây ăn quả' },
        { key: 'B', word: 'unload', ipa: '/ˌʌnˈləʊd/', stress: 2, meaning: 'dỡ hàng xuống' },
        { key: 'C', word: 'cattle', ipa: '/ˈkætl/', stress: 1, meaning: 'gia súc' },
        { key: 'D', word: 'puzzle', ipa: '/ˈpʌzl/', stress: 1, meaning: 'trò chơi ghép hình, câu đố' }
      ],
      answer: 'B',
      explanation: '"unload" (/ˌʌnˈləʊd/) nhấn âm tiết thứ 2 (tiền tố un- không nhận trọng âm chính), còn "orchard", "cattle" và "puzzle" đều nhấn âm tiết thứ 1.'
    },
    {
      id: 's9',
      section: 'stress',
      number: 9,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'harvester', ipa: '/ˈhɑːvɪstə(r)/', stress: 1, meaning: 'máy gặt, người gặt' },
        { key: 'B', word: 'cultivate', ipa: '/ˈkʌltɪveɪt/', stress: 1, meaning: 'canh tác' },
        { key: 'C', word: 'possible', ipa: '/ˈpɒsəbl/', stress: 1, meaning: 'có thể' },
        { key: 'D', word: 'relaxing', ipa: '/rɪˈlæksɪŋ/', stress: 2, meaning: 'thư giãn' }
      ],
      answer: 'D',
      explanation: '"relaxing" (/rɪˈlæksɪŋ/) nhấn âm tiết thứ 2 (theo động từ gốc reˈlax), còn "harvester", "cultivate" và "possible" đều nhấn âm tiết thứ 1.'
    },
    {
      id: 's10',
      section: 'stress',
      number: 10,
      instruction: 'Choose the word that has a different stress pattern from the others.',
      options: [
        { key: 'A', word: 'minority', ipa: '/maɪˈnɒrəti/', stress: 2, meaning: 'thiểu số' },
        { key: 'B', word: 'ceremony', ipa: '/ˈserəməni/', stress: 1, meaning: 'nghi lễ' },
        { key: 'C', word: 'ornamental', ipa: '/ˌɔːnəˈmentl/', stress: 3, meaning: 'để trang trí, làm cảnh' },
        { key: 'D', word: 'longevity', ipa: '/lɒnˈdʒevəti/', stress: 2, meaning: 'sự trường thọ' }
      ],
      answer: 'C',
      explanation: 'Đáp án chính thức là C (ornamental): "ornamental" (/ˌɔːnəˈmentl/) nhấn âm tiết thứ 3, khác với "minority" (/maɪˈnɒrəti/ — âm 2) và "longevity" (/lɒnˈdʒevəti/ — âm 2). Lưu ý: "ceremony" theo từ điển chuẩn nhấn âm tiết thứ 1 (/ˈserəməni/).'
    },

    /* ======================================================================
       PHẦN 3: WORD FORM – BIẾN ĐỔI TỪ (21 CÂU)
       ====================================================================== */
    {
      id: 'wf1',
      section: 'wordform',
      number: 1,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The villagers wear ________ costumes during important festivals.',
      rootWord: 'TRADITION',
      answer: 'traditional',
      pos: 'Tính từ (adj)',
      ipa: '/trəˈdɪʃənl/',
      meaning: 'truyền thống',
      translation: 'Dân làng mặc trang phục truyền thống trong các lễ hội quan trọng.',
      explanation: 'Trước danh từ "costumes" cần một tính từ bổ nghĩa. Biến đổi danh từ "tradition" → tính từ "traditional" (thêm hậu tố -al).',
      familyId: 'tradition'
    },
    {
      id: 'wf2',
      section: 'wordform',
      number: 2,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Viet Nam is well known for its cultural ________.',
      rootWord: 'DIVERSE',
      answer: 'diversity',
      pos: 'Danh từ (n)',
      ipa: '/daɪˈvɜːsəti/',
      meaning: 'sự đa dạng',
      translation: 'Việt Nam nổi tiếng với sự đa dạng văn hóa.',
      explanation: 'Sau tính từ sở hữu "its" và tính từ "cultural" cần một danh từ. Biến đổi tính từ "diverse" → danh từ "diversity".',
      familyId: 'diverse'
    },
    {
      id: 'wf3',
      section: 'wordform',
      number: 3,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Local people usually ________ their houses with flowers before Tet.',
      rootWord: 'DECORATION',
      answer: 'decorate',
      pos: 'Động từ (v)',
      ipa: '/ˈdekəreɪt/',
      meaning: 'trang trí',
      translation: 'Người dân địa phương thường trang trí nhà cửa bằng hoa trước Tết.',
      explanation: 'Sau chủ ngữ số nhiều "Local people" và trạng từ tần suất "usually" cần một động từ nguyên mẫu (hiện tại đơn). "decoration" (n) → "decorate" (v).',
      familyId: 'decorate'
    },
    {
      id: 'wf4',
      section: 'wordform',
      number: 4,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: '________, Vietnamese families gather together on New Year\'s Eve.',
      rootWord: 'TRADITION',
      answer: 'traditionally',
      pos: 'Trạng từ (adv)',
      ipa: '/trəˈdɪʃənəli/',
      meaning: 'theo truyền thống',
      translation: 'Theo truyền thống, các gia đình Việt Nam sum họp vào đêm Giao thừa.',
      explanation: 'Đứng đầu câu, trước dấu phẩy để bổ nghĩa cho cả mệnh đề cần một trạng từ. "tradition" (n) → "traditional" (adj) → "traditionally" (adv).',
      familyId: 'tradition'
    },
    {
      id: 'wf5',
      section: 'wordform',
      number: 5,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The students ________ completed their project on ethnic groups.',
      rootWord: 'SUCCESS',
      answer: 'successfully',
      pos: 'Trạng từ (adv)',
      ipa: '/səkˈsesfəli/',
      meaning: 'một cách thành công',
      translation: 'Các học sinh đã hoàn thành thành công dự án về các dân tộc.',
      explanation: 'Trước động từ thường "completed" cần trạng từ bổ nghĩa cho hành động. "success" (n) → "successful" (adj) → "successfully" (adv).',
      familyId: 'success'
    },
    {
      id: 'wf6',
      section: 'wordform',
      number: 6,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The ________ house is a place where villagers hold important meetings.',
      rootWord: 'COMMUNITY',
      answer: 'communal',
      pos: 'Tính từ (adj)',
      ipa: '/kəˈmjuːnl/',
      meaning: 'công cộng, chung (communal house: nhà rông/đình làng)',
      translation: 'Nhà rông (nhà sinh hoạt cộng đồng) là nơi dân làng tổ chức các cuộc họp quan trọng.',
      explanation: 'Trước danh từ "house" cần tính từ bổ nghĩa. Cụm cố định "communal house" (nhà rông / nhà cộng đồng). "community" (n) → "communal" (adj).',
      familyId: 'community'
    },
    {
      id: 'wf7',
      section: 'wordform',
      number: 7,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Many ethnic groups ________ their ancestors to show respect and gratitude.',
      rootWord: 'WORSHIPPER',
      answer: 'worship',
      pos: 'Động từ (v)',
      ipa: '/ˈwɜːʃɪp/',
      meaning: 'thờ cúng',
      translation: 'Nhiều dân tộc thờ cúng tổ tiên để bày tỏ lòng kính trọng và biết ơn.',
      explanation: 'Sau chủ ngữ số nhiều "Many ethnic groups" cần động từ chính chia ở hiện tại đơn nguyên mẫu. "worshipper" (người thờ cúng) → "worship" (v).',
      familyId: 'worship'
    },
    {
      id: 'wf8',
      section: 'wordform',
      number: 8,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The lion dance ________ attracted a large number of tourists.',
      rootWord: 'PERFORM',
      answer: 'performance',
      pos: 'Danh từ (n)',
      ipa: '/pəˈfɔːməns/',
      meaning: 'màn trình diễn, buổi biểu diễn',
      translation: 'Màn múa lân đã thu hút một lượng lớn khách du lịch.',
      explanation: 'Cụm danh từ làm chủ ngữ "The lion dance ____" cần một danh từ chính đứng trước động từ "attracted". "perform" (v) → "performance" (n).',
      familyId: 'perform'
    },
    {
      id: 'wf9',
      section: 'wordform',
      number: 9,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The customs of this ethnic group are ________ different from ours.',
      rootWord: 'COMPLETE',
      answer: 'completely',
      pos: 'Trạng từ (adv)',
      ipa: '/kəmˈpliːtli/',
      meaning: 'hoàn toàn',
      translation: 'Phong tục của dân tộc này hoàn toàn khác với của chúng tôi.',
      explanation: 'Trước tính từ "different" cần một trạng từ chỉ mức độ. "complete" (adj) → "completely" (adv).',
      familyId: 'complete'
    },
    {
      id: 'wf10',
      section: 'wordform',
      number: 10,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Visitors can enjoy the beautiful ________ rice fields in the northern mountains.',
      rootWord: 'TERRACE',
      answer: 'terraced',
      pos: 'Tính từ (adj)',
      ipa: '/ˈterəst/',
      meaning: 'có bậc thang (terraced rice fields: ruộng bậc thang)',
      translation: 'Du khách có thể ngắm nhìn những thửa ruộng bậc thang tuyệt đẹp ở vùng núi phía Bắc.',
      explanation: 'Trước cụm danh từ "rice fields" cần tính từ bổ nghĩa. "terrace" (n) → "terraced" (adj) tạo cụm "terraced rice fields" (ruộng bậc thang).',
      familyId: 'terrace'
    },
    {
      id: 'wf11',
      section: 'wordform',
      number: 11,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Tet is a special occasion for family ________.',
      rootWord: 'REUNITE',
      answer: 'reunions',
      pos: 'Danh từ số nhiều (n)',
      ipa: '/ˌriːˈjuːniənz/',
      meaning: 'những cuộc đoàn tụ',
      translation: 'Tết là dịp đặc biệt cho những cuộc sum họp gia đình.',
      explanation: 'Sau giới từ "for" và danh từ bổ nghĩa "family" cần danh từ số nhiều (không có mạo từ a/an phía trước). "reunite" (v) → "reunion" (n) → "reunions".',
      familyId: 'reunite'
    },
    {
      id: 'wf12',
      section: 'wordform',
      number: 12,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Many women in this village know how to ________ colourful pieces of cloth.',
      rootWord: 'WEAVING',
      answer: 'weave',
      pos: 'Động từ nguyên mẫu (v)',
      ipa: '/wiːv/',
      meaning: 'dệt (vải)',
      translation: 'Nhiều phụ nữ trong ngôi làng này biết cách dệt những tấm vải đầy màu sắc.',
      explanation: 'Cấu trúc "know how to + V-infinitive" (biết cách làm gì). Đổi danh động từ "weaving" → động từ nguyên mẫu "weave".',
      familyId: 'weave'
    },
    {
      id: 'wf13',
      section: 'wordform',
      number: 13,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Bamboo grows ________ in many mountainous areas of Viet Nam.',
      rootWord: 'NATURE',
      answer: 'naturally',
      pos: 'Trạng từ (adv)',
      ipa: '/ˈnætʃrəli/',
      meaning: 'một cách tự nhiên',
      translation: 'Tre mọc tự nhiên ở nhiều vùng núi của Việt Nam.',
      explanation: 'Sau động từ thường "grows" cần trạng từ chỉ cách thức. "nature" (n) → "natural" (adj) → "naturally" (adv).',
      familyId: 'nature'
    },
    {
      id: 'wf14',
      section: 'wordform',
      number: 14,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The villagers use ________ materials to build their houses.',
      rootWord: 'NATURE',
      answer: 'natural',
      pos: 'Tính từ (adj)',
      ipa: '/ˈnætʃrəl/',
      meaning: 'tự nhiên',
      translation: 'Dân làng sử dụng các vật liệu tự nhiên để xây nhà.',
      explanation: 'Trước danh từ "materials" cần một tính từ bổ nghĩa. "nature" (n) → "natural" (adj).',
      familyId: 'nature'
    },
    {
      id: 'wf15',
      section: 'wordform',
      number: 15,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Thousands of ________ come to this village during the spring festival.',
      rootWord: 'VISIT',
      answer: 'visitors',
      pos: 'Danh từ chỉ người số nhiều (n)',
      ipa: '/ˈvɪzɪtəz/',
      meaning: 'du khách, khách tham quan',
      translation: 'Hàng nghìn du khách đến ngôi làng này trong dịp lễ hội mùa xuân.',
      explanation: 'Sau cụm từ chỉ số lượng "Thousands of" cần một danh từ đếm được số nhiều chỉ người (chủ ngữ của "come"). "visit" (v) → "visitor" → "visitors".',
      familyId: 'visit'
    },
    {
      id: 'wf16',
      section: 'wordform',
      number: 16,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Vietnamese people ________ the Lunar New Year with many interesting activities.',
      rootWord: 'CELEBRATION',
      answer: 'celebrate',
      pos: 'Động từ (v)',
      ipa: '/ˈselɪbreɪt/',
      meaning: 'tổ chức, đón mừng',
      translation: 'Người Việt Nam đón Tết Nguyên Đán với nhiều hoạt động thú vị.',
      explanation: 'Sau chủ ngữ số nhiều "Vietnamese people" cần động từ chính ở thì hiện tại đơn. "celebration" (n) → "celebrate" (v).',
      familyId: 'celebrate'
    },
    {
      id: 'wf17',
      section: 'wordform',
      number: 17,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The children are ________ talented and can play several traditional instruments.',
      rootWord: 'MUSIC',
      answer: 'musically',
      pos: 'Trạng từ (adv)',
      ipa: '/ˈmjuːzɪkli/',
      meaning: 'về mặt âm nhạc',
      translation: 'Bọn trẻ có năng khiếu về âm nhạc và có thể chơi nhiều nhạc cụ truyền thống.',
      explanation: 'Trước tính từ "talented" cần một trạng từ bổ nghĩa. "music" (n) → "musical" (adj) → "musically" (adv).',
      familyId: 'music'
    },
    {
      id: 'wf18',
      section: 'wordform',
      number: 18,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The local people use ________ patterns to make their products more attractive.',
      rootWord: 'DECORATE',
      answer: 'decorative',
      pos: 'Tính từ (adj)',
      ipa: '/ˈdekərətɪv/',
      meaning: 'có tính trang trí',
      translation: 'Người dân địa phương sử dụng các hoa văn trang trí để làm sản phẩm thu hút hơn.',
      explanation: 'Trước danh từ "patterns" cần một tính từ bổ nghĩa. "decorate" (v) → "decorative" (adj).',
      familyId: 'decorate'
    },
    {
      id: 'wf19',
      section: 'wordform',
      number: 19,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The rapid ________ of tourism has created more jobs for local people.',
      rootWord: 'GROW',
      answer: 'growth',
      pos: 'Danh từ (n)',
      ipa: '/ɡrəʊθ/',
      meaning: 'sự tăng trưởng, phát triển',
      translation: 'Sự phát triển nhanh chóng của ngành du lịch đã tạo thêm nhiều việc làm cho người dân địa phương.',
      explanation: 'Giữa "The rapid" (mạo từ + tính từ) và giới từ "of" cần một danh từ. "grow" (v) → "growth" (n).',
      familyId: 'grow'
    },
    {
      id: 'wf20',
      section: 'wordform',
      number: 20,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'Many families in the mountainous areas ________ rice and vegetables for a living.',
      rootWord: 'FARMING',
      answer: 'farm',
      pos: 'Động từ (v)',
      ipa: '/fɑːm/',
      meaning: 'trồng trọt, làm nông',
      translation: 'Nhiều gia đình ở vùng núi trồng lúa và rau để kiếm sống.',
      explanation: 'Chủ ngữ số nhiều "Many families in the mountainous areas" cần động từ chính chia ở hiện tại đơn. "farming" (n/V-ing) → "farm" (v).',
      familyId: 'farm'
    },
    {
      id: 'wf21',
      section: 'wordform',
      number: 21,
      instruction: 'Complete each sentence with the correct form of the word in brackets.',
      sentence: 'The festival was a great ________ thanks to the efforts of the local people.',
      rootWord: 'SUCCEED',
      answer: 'success',
      pos: 'Danh từ (n)',
      ipa: '/səkˈses/',
      meaning: 'sự thành công',
      translation: 'Lễ hội là một thành công lớn nhờ vào nỗ lực của người dân địa phương.',
      explanation: 'Sau mạo từ "a" và tính từ "great" cần một danh từ. "succeed" (v) → "success" (n).',
      familyId: 'success'
    }
  ];

  /* ========================================================================
     HỌ TỪ ĐÃ KIỂM CHỨNG (WORD FAMILY) — GẮN TRỰC TIẾP VỚI 21 CÂU WORD FORM
     ======================================================================== */
  const WORD_FAMILIES = [
    {
      id: 'tradition',
      root: 'tradition',
      meaning: 'truyền thống',
      forms: {
        noun: ['tradition /trəˈdɪʃn/ (truyền thống)'],
        verb: [],
        adj: ['traditional /trəˈdɪʃənl/ (thuộc truyền thống)'],
        adv: ['traditionally /trəˈdɪʃənəli/ (theo truyền thống)']
      }
    },
    {
      id: 'diverse',
      root: 'diverse',
      meaning: 'đa dạng',
      forms: {
        noun: ['diversity /daɪˈvɜːsəti/ (sự đa dạng)'],
        verb: ['diversify /daɪˈvɜːsɪfaɪ/ (đa dạng hóa)'],
        adj: ['diverse /daɪˈvɜːs/ (đa dạng)'],
        adv: ['diversely /daɪˈvɜːsli/ (một cách đa dạng)']
      }
    },
    {
      id: 'decorate',
      root: 'decorate',
      meaning: 'trang trí',
      forms: {
        noun: ['decoration /ˌdekəˈreɪʃn/ (sự trang trí, đồ trang trí)', 'decorator /ˈdekəreɪtə(r)/ (người trang trí)'],
        verb: ['decorate /ˈdekəreɪt/ (trang trí)'],
        adj: ['decorative /ˈdekərətɪv/ (để trang trí)'],
        adv: ['decoratively /ˈdekərətɪvli/ (có tính trang trí)']
      }
    },
    {
      id: 'success',
      root: 'success',
      meaning: 'thành công',
      forms: {
        noun: ['success /səkˈses/ (sự thành công)'],
        verb: ['succeed /səkˈsiːd/ (thành công)'],
        adj: ['successful /səkˈsesfl/ (thành công)', 'unsuccessful /ˌʌnsəkˈsesfl/ (không thành công)'],
        adv: ['successfully /səkˈsesfəli/ (một cách thành công)']
      }
    },
    {
      id: 'community',
      root: 'community',
      meaning: 'cộng đồng',
      forms: {
        noun: ['community /kəˈmjuːnəti/ (cộng đồng)'],
        verb: [],
        adj: ['communal /kəˈmjuːnl/ (chung, cộng đồng)'],
        adv: ['communally /kəˈmjuːnəli/ (theo tính cộng đồng)']
      }
    },
    {
      id: 'worship',
      root: 'worship',
      meaning: 'thờ cúng',
      forms: {
        noun: ['worship /ˈwɜːʃɪp/ (sự thờ cúng)', 'worshipper /ˈwɜːʃɪpə(r)/ (người thờ cúng)'],
        verb: ['worship /ˈwɜːʃɪp/ (thờ cúng)'],
        adj: [],
        adv: []
      }
    },
    {
      id: 'perform',
      root: 'perform',
      meaning: 'biểu diễn',
      forms: {
        noun: ['performance /pəˈfɔːməns/ (buổi biểu diễn)', 'performer /pəˈfɔːmə(r)/ (người biểu diễn)'],
        verb: ['perform /pəˈfɔːm/ (biểu diễn, thực hiện)'],
        adj: ['performing /pəˈfɔːmɪŋ/ (biểu diễn)'],
        adv: []
      }
    },
    {
      id: 'complete',
      root: 'complete',
      meaning: 'hoàn thành / hoàn toàn',
      forms: {
        noun: ['completion /kəmˈpliːʃn/ (sự hoàn thành)'],
        verb: ['complete /kəmˈpliːt/ (hoàn thành)'],
        adj: ['complete /kəmˈpliːt/ (đầy đủ, trọn vẹn)', 'incomplete /ˌɪnkəmˈpliːt/ (chưa hoàn chỉnh)'],
        adv: ['completely /kəmˈpliːtli/ (hoàn toàn)']
      }
    },
    {
      id: 'terrace',
      root: 'terrace',
      meaning: 'bậc thang / sân thượng',
      forms: {
        noun: ['terrace /ˈterəs/ (bậc thang, sân hiên)'],
        verb: ['terrace /ˈterəs/ (làm thành bậc thang)'],
        adj: ['terraced /ˈterəst/ (có bậc thang)'],
        adv: []
      }
    },
    {
      id: 'reunite',
      root: 'reunite',
      meaning: 'đoàn tụ, sum họp',
      forms: {
        noun: ['reunion /ˌriːˈjuːniən/ (cuộc đoàn tụ, sum họp)'],
        verb: ['reunite /ˌriːjuˈnaɪt/ (đoàn tụ lại)'],
        adj: [],
        adv: []
      }
    },
    {
      id: 'weave',
      root: 'weave',
      meaning: 'dệt (vải)',
      forms: {
        noun: ['weaving /ˈwiːvɪŋ/ (nghề dệt)', 'weaver /ˈwiːvə(r)/ (thợ dệt)'],
        verb: ['weave /wiːv/ (dệt)'],
        adj: ['woven /ˈwəʊvn/ (được dệt)'],
        adv: []
      }
    },
    {
      id: 'nature',
      root: 'nature',
      meaning: 'tự nhiên, thiên nhiên',
      forms: {
        noun: ['nature /ˈneɪtʃə(r)/ (thiên nhiên)'],
        verb: [],
        adj: ['natural /ˈnætʃrəl/ (tự nhiên)', 'unnatural /ʌnˈnætʃrəl/ (không tự nhiên)'],
        adv: ['naturally /ˈnætʃrəli/ (một cách tự nhiên)']
      }
    },
    {
      id: 'visit',
      root: 'visit',
      meaning: 'thăm, tham quan',
      forms: {
        noun: ['visit /ˈvɪzɪt/ (chuyến thăm)', 'visitor /ˈvɪzɪtə(r)/ (du khách, khách thăm)'],
        verb: ['visit /ˈvɪzɪt/ (đến thăm)'],
        adj: ['visiting /ˈvɪzɪtɪŋ/ (đến thăm)'],
        adv: []
      }
    },
    {
      id: 'celebrate',
      root: 'celebrate',
      meaning: 'tổ chức ăn mừng',
      forms: {
        noun: ['celebration /ˌselɪˈbreɪʃn/ (lễ kỷ niệm, sự ăn mừng)'],
        verb: ['celebrate /ˈselɪbreɪt/ (ăn mừng, tổ chức)'],
        adj: ['celebratory /ˌseləˈbreɪtəri/ (mang tính ăn mừng)'],
        adv: []
      }
    },
    {
      id: 'music',
      root: 'music',
      meaning: 'âm nhạc',
      forms: {
        noun: ['music /ˈmjuːzɪk/ (âm nhạc)', 'musician /mjuˈzɪʃn/ (nhạc sĩ)'],
        verb: [],
        adj: ['musical /ˈmjuːzɪkl/ (thuộc âm nhạc)'],
        adv: ['musically /ˈmjuːzɪkli/ (về mặt âm nhạc)']
      }
    },
    {
      id: 'grow',
      root: 'grow',
      meaning: 'phát triển, trồng',
      forms: {
        noun: ['growth /ɡrəʊθ/ (sự tăng trưởng)', 'grower /ˈɡrəʊə(r)/ (người trồng)'],
        verb: ['grow /ɡrəʊ/ (mọc, trồng, phát triển)'],
        adj: ['growing /ˈɡrəʊɪŋ/ (đang phát triển)'],
        adv: []
      }
    },
    {
      id: 'farm',
      root: 'farm',
      meaning: 'nông trại, làm nông',
      forms: {
        noun: ['farm /fɑːm/ (nông trại)', 'farmer /ˈfɑːmə(r)/ (nông dân)', 'farming /ˈfɑːmɪŋ/ (nghề nông)'],
        verb: ['farm /fɑːm/ (làm nông, trồng trọt)'],
        adj: [],
        adv: []
      }
    }
  ];

  // Xây dựng từ điển IPA ngoại tuyến tự động từ toàn bộ 41 câu đã kiểm chứng (không trùng lặp)
  function buildIpaVocabulary() {
    const map = new Map();
    QUESTIONS.forEach((q) => {
      if (q.options) {
        q.options.forEach((opt) => {
          const key = opt.word.toLowerCase();
          if (!map.has(key)) {
            map.set(key, {
              word: opt.word,
              ipa: opt.ipa,
              meaning: opt.meaning,
              section: q.section,
              stress: opt.stress || null
            });
          } else if (opt.stress && !map.get(key).stress) {
            map.get(key).stress = opt.stress;
          }
        });
      } else if (q.section === 'wordform') {
        const key = q.answer.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            word: q.answer,
            ipa: q.ipa,
            meaning: q.meaning,
            section: 'wordform',
            pos: q.pos,
            stress: null
          });
        }
      }
    });
    return Array.from(map.values()).sort((a, b) => a.word.localeCompare(b.word));
  }

  global.ENG8_DATA = {
    meta: QUIZ_META,
    questions: QUESTIONS,
    wordFamilies: WORD_FAMILIES,
    ipaVocabulary: buildIpaVocabulary(),
    getById(id) {
      return QUESTIONS.find((q) => q.id === id) || null;
    },
    getBySection(section) {
      if (section === 'all' || section === 'mixed') return QUESTIONS.slice();
      return QUESTIONS.filter((q) => q.section === section);
    }
  };
})(window);
