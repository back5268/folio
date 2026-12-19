export const instructions = {
  choice: 'Chọn đáp án đúng',
  fill: 'Điền vào chỗ trống',
  verb: 'Chia động từ trong ngoặc',
  form: 'Chọn dạng từ',
  order: 'Sắp xếp thành câu',
  error: 'Chọn phần sai',
  transform: 'Viết lại câu',
  translation: 'Dịch sang tiếng Anh',
  completion: 'Hoàn thành câu',
}
export const relatedLessons = {
  approve: ['passive', 'word-forms'],
  approval: ['nouns', 'word-forms', 'passive'],
}
export const openTypes = ['translation', 'transform']
export const roleInfo = {
  S: 'Người, vật hoặc sự việc được nói đến.',
  V: 'Diễn tả hành động hoặc trạng thái của chủ ngữ.',
  O: 'Đối tượng mà hành động hướng tới.',
  C: 'Bổ sung thông tin nhận diện hoặc mô tả chủ ngữ hay tân ngữ.',
  Adj: 'Mô tả đặc điểm của danh từ hoặc đại từ.',
  Adv: 'Bổ sung thông tin về thời gian, nơi chốn hoặc cách thức.',
  AdvWord: 'Bổ nghĩa cho động từ, tính từ hoặc trạng từ.',
  Prep: 'Nối một cụm danh từ với phần còn lại của câu.',
  Clause: 'Cụm chủ ngữ và vị ngữ làm một phần của câu lớn hơn.',
  N: 'Gọi tên người, vật hoặc khái niệm.',
  Det: 'Giới hạn phạm vi của danh từ.',
}
export const roadmap = [
  [
    'Nền tảng',
    'Basic Sentence Structure',
    'Subject, Verb and Object',
    'To Be',
    'Nouns',
    'Pronouns',
    'Articles',
    'Singular and Plural Nouns',
    'Countable and Uncountable Nouns',
    'Adjectives',
    'Adverbs',
    'Determiners and Quantifiers',
  ],
  [
    'Các thì',
    'Present Simple',
    'Present Continuous',
    'Past Simple',
    'Past Continuous',
    'Future Simple',
    'Present Perfect',
    'Past Perfect',
    'Present Perfect Continuous',
    'Past Perfect Continuous',
    'Future Continuous',
    'Future Perfect',
    'Future Perfect Continuous',
  ],
  [
    'Ngữ pháp trung cấp',
    'Subject-Verb Agreement',
    'Modal Verbs',
    'Prepositions',
    'Conjunctions',
    'Comparatives and Superlatives',
    'Gerunds and Infinitives',
    'Passive Voice',
    'Relative Clauses',
    'Conditional Sentences',
    'Participles',
    'Reported Speech',
  ],
  [
    'Ngữ pháp TOEIC',
    'Word Forms',
    'Verb Forms',
    'Tense Identification',
    'Prepositions vs Conjunctions',
    'Pronouns and Determiners',
    'Active vs Passive',
    'Sentence Completion',
    'Common TOEIC Grammar Traps',
  ],
]
export const additional = {
  'basic-sentence-structure': {
    meanings: ['người quản lý', 'đã phê duyệt', 'bản đề xuất', 'hôm qua'],
    more: ['Our team needs a driver.', 'Đội chúng tôi cần một tài xế.'],
    final: [
      [
        'order',
        'the tickets / prints / The assistant',
        'The assistant prints the tickets.',
        'Chủ ngữ The assistant thực hiện hành động prints lên tân ngữ the tickets.',
      ],
      [
        'choice',
        'Trong “The guests arrived early.”, phần nào chỉ thời điểm?',
        'early',
        'Early bổ sung thời gian cho arrived. Câu này không có tân ngữ.',
        'early',
        'arrived',
        'The guests',
      ],
    ],
  },
  'present-simple': {
    meanings: ['kỹ sư', 'kiểm tra', 'máy móc', 'hằng ngày'],
    more: ['They do not work on Sundays.', 'Họ không làm việc vào Chủ nhật.'],
    final: [
      [
        'verb',
        'Our branch ___ at noon on Saturdays. (close)',
        'closes',
        'Our branch là một chi nhánh. Thêm -s vào close khi nói về giờ đóng cửa thường lệ.',
      ],
      [
        'transform',
        'Đổi sang phủ định. He drives to work.',
        'He does not drive to work.',
        'Does đi với chủ ngữ he. Sau does not dùng drive.',
      ],
    ],
  },
  'word-forms': {
    meanings: ['chúng tôi', 'cần', 'một', 'đáng tin cậy', 'trợ lý'],
    more: ['The staff responded quickly.', 'Các nhân viên đã phản hồi nhanh chóng.'],
    final: [
      [
        'form',
        'The team made a ___ decision.',
        'careful',
        'Decision là danh từ. Dùng tính từ careful để mô tả quyết định.',
        'careful',
        'carefully',
        'care',
        'cares',
      ],
      [
        'completion',
        'All visitors must ___ at the gate.',
        'register',
        'Sau must cần động từ nguyên mẫu register.',
        'registration',
        'registered',
        'register',
        'registering',
      ],
    ],
  },
}
export function exercise([type, prompt, answer, explanation, ...options]) {
  return { type, prompt, answer, explanation, options: options.length ? options : undefined }
}
export function prepare({ wordIds = [], ...l }, i) {
  const extras = additional[l.id]
  const parts = l.parts.map((p, j) => [...p.slice(0, 3), p[3] || null, extras?.meanings[j] || p[4]])
  const examples = [
    l.example,
    [parts.map((p) => p[0]).join(' '), l.translation],
    extras?.more || l.more,
  ]
  function convert(list, section) {
    return list.map((q, j) => {
      const type = q.type || (l.id === 'word-forms' ? 'form' : q.options ? 'choice' : 'verb')
      const text = (q.prompt + ' ' + q.answer).toLowerCase()
      const link = [
        q.wordId,
        wordIds[section ? l.questions.length + j : j],
        ...parts.map((p) => p[3]),
      ].find((w) => w && text.split(/[^a-z-]+/).includes(w.toLowerCase()))
      return {
        ...q,
        id: l.id + '-' + section + (j + 1),
        type,
        topic: l.title,
        level: l.level,
        lessonId: l.id,
        wordId: link,
        alternatives: q.alternatives || [],
        instruction: instructions[type],
        ...(l.id === 'adverbs' && type === 'order' && { hint: 'Đặt always ngay sau động từ be.' }),
      }
    })
  }
  return {
    ...l,
    position: i,
    prerequisite:
      l.prerequisite ||
      {
        'word-forms': 'Nouns · Adjectives · Adverbs',
        'present-simple': 'Basic Sentence Structure',
      }[l.id] ||
      'Có thể bắt đầu từ đây.',
    parts,
    examples,
    questions: convert(l.questions, ''),
    final: convert((extras?.final || l.final).map(exercise), 'final-'),
  }
}
