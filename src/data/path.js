// IDs belong to the content, not to a session or the current position in the UI.
export const levels = [
  ['A1', 'Beginner', 'Tự giới thiệu, nói về gia đình, thói quen và nhu cầu đơn giản.', 'people'],
  [
    'A2',
    'Elementary',
    'Sắp xếp cuộc hẹn, mua sắm, kể chuyện ngắn và giải thích lựa chọn.',
    'travel',
  ],
  [
    'B1',
    'Intermediate',
    'Nối ý khi kể trải nghiệm, giải thích kế hoạch và mô tả quy trình.',
    'cabin',
  ],
  [
    'B2',
    'Upper Intermediate',
    'Phân tích phương án, tóm tắt quan điểm và báo cáo kết quả.',
    'communication',
  ],
  [
    'C1',
    'Advanced',
    'Điều chỉnh sắc thái, nhấn mạnh và giới hạn kết luận khi lập luận.',
    'reading',
  ],
  [
    'TOEIC',
    'Reading',
    'Đọc thư và thông báo công việc, chọn từ và hoàn thành đoạn văn ở Part 5–6.',
    'office',
  ],
].map(([id, name, goal, cover]) => ({ id, name, goal, cover }))
export const cefr = levels.filter((l) => l.id !== 'TOEIC').map((l) => l.id)
export const levelIds = levels.map((l) => l.id)

const outlines = {
  A1: [
    [
      'Introductions',
      'Giới thiệu bản thân',
      'Nói tên, quê quán và nghề nghiệp.',
      'to-be',
      'I am … / Are you …?',
      'name student teacher friend country city new hello meet from',
    ],
    [
      'Family & people',
      'Gia đình và người thân',
      'Giới thiệu và đếm các thành viên trong gia đình.',
      'nouns',
      'I have two …',
      'family mother father brother sister child parent baby son daughter',
    ],
    [
      'My things',
      'Đồ dùng cá nhân',
      'Cho biết đồ vật thuộc về ai.',
      'pronouns',
      'This is my … / It is mine.',
      'bag phone pen key bike watch notebook desk umbrella computer',
    ],
    [
      'Daily routines',
      'Một ngày của tôi',
      'Kể các việc thường làm từ sáng đến tối.',
      'present-simple',
      'I … / She …s every day.',
      'wake walk work sleep read eat morning evening breakfast cook',
    ],
    [
      'At the café',
      'Ở quán cà phê',
      'Gọi món và nhắc lại món đã chọn.',
      'articles',
      'Can I have a / an …?',
      'apple egg sandwich orange cake coffee tea milk menu table',
    ],
    [
      'Around town',
      'Phố phường',
      'Mô tả nơi chốn bằng tính từ.',
      'adjectives',
      'The … is … / a quiet …',
      'park street school shop library small big quiet busy market',
    ],
    [
      'At home',
      'Ngôi nhà của tôi',
      'Mô tả đồ đạc có trong nhà.',
      'there-is',
      'There is … / There are …',
      'house bed chair door window lamp room kitchen garden apartment',
    ],
    [
      'Free time',
      'Thời gian rảnh',
      'Nói về sở thích, khả năng và hỏi bạn cùng học.',
      'can-ability',
      'Can you …? / I can …',
      'swim dance sing play draw run music game weekend exercise',
    ],
  ],
  A2: [
    [
      'On the move',
      'Trên đường đi',
      'Nhắn cho bạn biết mình đang làm gì.',
      'present-continuous',
      'We are …ing now.',
      'wait drive ride train bus passenger station platform ticket arrive',
    ],
    [
      'A day away',
      'Chuyến đi vừa qua',
      'Kể lại chuyến đi theo trình tự thời gian.',
      'past-simple',
      'Yesterday we … / Did you …?',
      'visit travel-verb miss enjoy yesterday beach journey flight stay luggage',
    ],
    [
      'At the market',
      'Đi chợ',
      'Hỏi số lượng và lập danh sách đồ ăn.',
      'countable',
      'How much …? / How many …?',
      'rice water bread tomato bottle kilo banana fruit groceries fresh',
    ],
    [
      'Making plans',
      'Hẹn gặp nhau',
      'Hẹn giờ và chọn địa điểm gặp.',
      'prepositions',
      'Meet me at … on …',
      'noon tonight tomorrow Monday entrance corner appointment message call invite',
    ],
    [
      'Choosing a gift',
      'Chọn quà',
      'So sánh hai món hàng rồi đưa ra lựa chọn.',
      'comparisons',
      '… is cheaper than …',
      'cheap expensive light heavy gift price size quality sale store',
    ],
    [
      'Holidays ahead',
      'Kế hoạch kỳ nghỉ',
      'Trình bày dự định và hỏi về kế hoạch của bạn.',
      'going-to',
      'We are going to …',
      'pack leave rent hotel-noun map suitcase book airport passport destination',
    ],
    [
      'Feeling better',
      'Sức khỏe',
      'Mô tả cảm giác và đưa ra lời khuyên đơn giản.',
      'should-advice',
      'You should … / You should not …',
      'tired sick rest headache doctor dentist better feel hurt early',
    ],
    [
      'A change of plan',
      'Thay đổi lịch hẹn',
      'Viết lời nhắn giải thích nguyên nhân và kết quả.',
      'conjunctions',
      '… because … / …, so …',
      'rain late change forget sorry weather cancel traffic delay reply',
    ],
  ],
  B1: [
    [
      'First experiences',
      'Trải nghiệm mới',
      'Hỏi về trải nghiệm và mô tả kết quả đến hiện tại.',
      'present-perfect',
      'Have you ever …?',
      'experience interview training apply position learn abroad volunteer challenge opportunity',
    ],
    [
      'Learning goals',
      'Kế hoạch học tập',
      'Giải thích điều muốn làm và việc thích làm.',
      'gerunds',
      'I enjoy …ing but plan to …',
      'practice improve avoid decide goal habit course skill confident progress',
    ],
    [
      'A helpful team',
      'Đồng đội',
      'Xác định vai trò của một người bằng mệnh đề quan hệ.',
      'relative',
      'The person who …',
      'colleague assistant supervisor customer team support explain reliable prepare achieve advice',
    ],
    [
      'How it works',
      'Quy trình giao hàng',
      'Mô tả các bước từ đặt hàng đến giao hàng.',
      'passive',
      'Each … is …ed before …',
      'package delivery warehouse label deliver order box track',
    ],
  ],
  B2: [
    [
      'Alternative budgets',
      'Phân bổ ngân sách',
      'Đánh giá kết quả của một lựa chọn giả định.',
      'second-conditional',
      'If … + past, … would …',
      'budget revenue profit expense loan invest reduce alternative estimate funding',
    ],
    [
      'Research notes',
      'Ghi chép nghiên cứu',
      'Rút gọn mệnh đề để tóm tắt kết quả khảo sát.',
      'reduced-clauses',
      'Data collected … / People using …',
      'data survey result method evidence participant analysis publish outcome trend evaluate',
    ],
    [
      'Reporting decisions',
      'Tường thuật quyết định',
      'Tóm tắt phát biểu và yêu cầu của các bên.',
      'reported-speech',
      'She said that … / asked if …',
      'proposal approve policy suggest postpone feedback claim reject recommend impact debate',
    ],
  ],
  C1: [
    [
      'Challenging assumptions',
      'Phản biện giả định',
      'Dùng đảo ngữ để nhấn mạnh giới hạn của một lập luận.',
      'inversion',
      'Rarely has … / Only then did …',
      'assumption scrutiny precedent bias undermine concede stance',
    ],
    [
      'Shifting the focus',
      'Dịch chuyển trọng tâm',
      'Nhấn mạnh yếu tố quyết định trong bài bình luận.',
      'cleft',
      'It was … that … / What … was …',
      'nuance rationale consensus incentive constraint discrepancy',
    ],
    [
      'Cautious conclusions',
      'Kết luận thận trọng',
      'Diễn đạt mức chắc chắn phù hợp với bằng chứng.',
      'hedging',
      'The findings appear to … / may have …',
      'plausible tentative ambiguity implication correlation inference qualify',
    ],
  ],
  TOEIC: [
    [
      'Office requests',
      'Yêu cầu công việc',
      'Nhận ra từ loại trong yêu cầu phê duyệt.',
      'word-forms',
      'Det + adjective + noun',
      'approve approval request document file submit deadline available project department',
    ],
    [
      'Staff notices',
      'Thông báo nhân sự',
      'Tìm danh từ chính để chia động từ trong thông báo.',
      'agreement',
      'Each of … + singular verb',
      'staff employee manager director hire salary candidate engineer qualified receptionist',
    ],
    [
      'Workplace updates',
      'Thư cập nhật',
      'Đọc thông báo thay đổi và liên kết các ý trong thư.',
      'conjunctions',
      'Although …, … / … because …',
      'meeting schedule conference email notice attend contact attach agenda presentation',
    ],
  ],
}
export const units = levels.flatMap(({ id: level }) => {
  let previous
  return outlines[level].map(([title, subtitle, goal, lessonId, pattern, words], i) => {
    const number = String(i + 1).padStart(2, '0')
    const id = level.toLowerCase() + '-' + number
    const unit = {
      id,
      number,
      level,
      title,
      subtitle,
      goal,
      lessonId,
      pattern,
      wordIds: words.split(' '),
      requires: previous,
    }
    previous = id
    return unit
  })
})
export const unitById = Object.fromEntries(units.map((u) => [u.id, u]))
export const unitsFor = (level) => units.filter((u) => u.level === level)
export const pathTo = (id, step) => '/lo-trinh/' + id + '/' + step
