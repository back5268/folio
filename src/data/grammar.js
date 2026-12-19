import { pathLessons } from './pathGrammar.js'
import course from './lessons.json' with { type: 'json' }
import { prepare, exercise, roadmap } from './curriculum.js'
// The correct text is stored separately from the display order, including for typed answers.
const question = (prompt, answer, options, explanation, wordId) => ({
  prompt,
  answer,
  options,
  explanation,
  wordId,
})

export const roles = {
  C: 'Bổ ngữ',
  Clause: 'Mệnh đề',
  AdvWord: 'Trạng từ',
  S: 'Chủ ngữ',
  V: 'Động từ',
  O: 'Tân ngữ',
  Adv: 'Trạng ngữ',
  Adj: 'Tính từ',
  N: 'Danh từ',
  Prep: 'Giới từ',
  Det: 'Từ hạn định',
}

const structure = {
  id: 'basic-sentence-structure',
  title: 'Basic Sentence Structure',
  subtitle: 'Cấu trúc câu cơ bản',
  level: 'A1',
  group: 'Nền tảng',
  minutes: 10,
  goal: 'Xác định ai làm gì và hành động hướng đến ai hoặc vật gì.',
  theory:
    'Một câu kể tiếng Anh thường cần chủ ngữ và động từ. Với những động từ như send (gửi) hay approve (phê duyệt), ta thường cần thêm tân ngữ để biết hành động tác động lên điều gì.',
  formula: 'S + V + O',
  use: 'Bắt đầu với người hoặc vật thực hiện hành động (S), thêm động từ (V), rồi đặt đối tượng nhận hành động (O) ngay sau động từ.',
  cue: 'Hỏi “Ai làm?” để tìm S, “Làm gì?” để tìm V và “Làm điều đó với ai hoặc cái gì?” để tìm O.',
  comparison:
    'Một số động từ như arrive có thể đứng một mình. The train arrives (Tàu đến) đã đủ ý. Với be, phần theo sau thường mô tả chủ ngữ, như trong She is a manager.',
  example: ['Linh sends a report every week.', 'Linh gửi báo cáo mỗi tuần.'],
  parts: [
    ['The manager', 'S', 'Cụm danh từ này chỉ người thực hiện hành động.', 'manager'],
    ['approved', 'V', 'Động từ approve ở quá khứ đơn, chỉ hành động đã hoàn tất.', 'approve'],
    ['the proposal', 'O', 'Bản đề xuất là thứ được phê duyệt.', 'proposal'],
    ['yesterday.', 'Adv', 'Trạng ngữ cho biết hành động xảy ra hôm qua.'],
  ],
  translation: 'Hôm qua, quản lý đã phê duyệt bản đề xuất.',
  mistake: [
    'The manager the proposal approved.',
    'The manager approved the proposal.',
    'Trong câu kể thông thường, đặt động từ approved ngay sau chủ ngữ, trước tân ngữ the proposal.',
  ],
  summary: 'Tìm động từ chính trước, sau đó xác định chủ ngữ và tân ngữ nếu có.',
  questions: [
    question(
      '___ checks the tickets.',
      'The assistant',
      ['The assistant', 'Checks', 'Carefully', 'On time'],
      'Câu cần chủ ngữ chỉ người kiểm tra vé. The assistant là cụm danh từ và đi với checks.',
      'assistant',
    ),
    question(
      'Trong “We book a room.”, đâu là động từ?',
      'book',
      ['a room', 'We', 'book', 'room'],
      'Book diễn tả hành động đặt phòng. We là chủ ngữ, a room là tân ngữ.',
      'book',
    ),
    question(
      'Đâu là tân ngữ trong “Linh sends a report.”?',
      'a report',
      ['Linh', 'sends', 'a report', 'Linh sends'],
      'Hỏi “Linh gửi gì?” sẽ tìm được tân ngữ a report. Mạo từ a cũng thuộc cụm này.',
      'report',
    ),
    question(
      'We ___ the schedule every morning.',
      'check',
      ['the manager', 'quickly', 'in', 'check'],
      'Sau chủ ngữ We cần động từ. Check the schedule nghĩa là kiểm tra lịch trình.',
    ),
    question(
      'Hoàn thành câu theo thứ tự S + V + O.',
      'They confirm the booking.',
      [
        'They the booking confirm.',
        'Confirm they the booking.',
        'They confirm the booking.',
        'The booking they.',
      ],
      'They là chủ ngữ, confirm là động từ và the booking là tân ngữ.',
      'confirm',
    ),
  ],
}
const present = {
  id: 'present-simple',
  title: 'Present Simple',
  subtitle: 'Thì hiện tại đơn',
  level: 'A1',
  group: 'Các thì',
  minutes: 12,
  goal: 'Kể về thói quen, sự thật và lịch trình cố định bằng thì hiện tại đơn.',
  theory:
    'Dùng hiện tại đơn cho điều lặp lại thường xuyên hoặc đúng nói chung. Khi chủ ngữ là he, she, it hoặc một danh từ số ít, thêm -s hoặc -es vào động từ thường trong câu khẳng định.',
  formula: 'S + V(s/es)',
  use: 'I, you, we, they đi với động từ nguyên mẫu. He, she, it đi với V-s/es. Dùng do hoặc does để hỏi, don’t hoặc doesn’t để phủ định, rồi dùng động từ nguyên mẫu.',
  cue: 'Các từ usually, often, every day và on Mondays thường gợi ý một thói quen. Thời gian cụ thể cũng có thể chỉ lịch trình.',
  comparison:
    'She works here là công việc thường ngày. She is working now nhấn mạnh hành động đang diễn ra. Với động từ be, dùng am, is hoặc are và không thêm do/does.',
  example: ['Our meeting starts at nine.', 'Cuộc họp của chúng ta bắt đầu lúc chín giờ.'],
  parts: [
    ['The engineer', 'S', 'Một kỹ sư, tương đương he hoặc she.', 'engineer'],
    ['checks', 'V', 'Chủ ngữ số ít nên thêm -s vào check.'],
    ['the machines', 'O', 'Các máy móc là đối tượng được kiểm tra.'],
    ['daily.', 'Adv', 'Daily nghĩa là hằng ngày, cho thấy hành động lặp lại.'],
  ],
  translation: 'Kỹ sư kiểm tra máy móc hằng ngày.',
  mistake: [
    'She doesn’t works here.',
    'She doesn’t work here.',
    'Does đã thể hiện ngôi thứ ba số ít, vì vậy động từ theo sau trở về nguyên mẫu work.',
  ],
  summary: 'Kiểm tra chủ ngữ trước khi chia động từ. Sau do hoặc does, dùng động từ nguyên mẫu.',
  questions: [
    question(
      'Mai ___ to work by bus every day.',
      'goes',
      ['go', 'going', 'goes', 'gone'],
      'Mai là ngôi thứ ba số ít. Go thêm -es thành goes khi nói về thói quen.',
    ),
    question(
      'We ___ our emails every morning.',
      'check',
      ['checks', 'check', 'checking', 'checked'],
      'Chủ ngữ we đi với động từ nguyên mẫu check trong thì hiện tại đơn.',
    ),
    question(
      '___ your manager work on Saturdays?',
      'Does',
      ['Do', 'Does', 'Is', 'Are'],
      'Your manager là số ít. Câu hỏi với động từ thường cần Does + chủ ngữ + work.',
      'manager',
    ),
    question(
      'The train ___ at six every day. (leave)',
      'leaves',
      null,
      'The train là chủ ngữ số ít và đây là lịch tàu cố định. Thêm -s vào leave.',
    ),
    question(
      'She doesn’t ___ meetings on Fridays.',
      'schedule',
      ['schedules', 'scheduling', 'scheduled', 'schedule'],
      'Sau doesn’t phải dùng động từ nguyên mẫu schedule, dù chủ ngữ là she.',
      'schedule',
    ),
  ],
}
const forms = {
  id: 'word-forms',
  title: 'Word Forms',
  subtitle: 'Các dạng của từ',
  level: 'A2',
  group: 'Ngữ pháp TOEIC',
  minutes: 15,
  goal: 'Nhận ra vị trí của danh từ, động từ, tính từ và trạng từ trong câu.',
  theory:
    'Một họ từ có thể có nhiều từ loại. Hãy nhìn hai bên chỗ trống để xác định vai trò cần có trước khi dịch nghĩa. Ví dụ, approve chỉ hành động còn approval gọi tên sự phê duyệt.',
  formula: 'Det + Adj + N',
  use: 'Một cụm danh từ có thể gồm từ hạn định (a, the, my), tính từ bổ nghĩa và danh từ chính. Tính từ có thể được lược bỏ. Sau động từ khuyết thiếu như can, dùng động từ nguyên mẫu.',
  cue: 'Đuôi -tion, -ment hoặc -al có thể gợi ý danh từ, -able thường gặp ở tính từ và -ly ở trạng từ. Luôn đối chiếu với vị trí trong câu.',
  comparison:
    'A reliable assistant dùng tính từ để mô tả trợ lý. The assistant works reliably dùng trạng từ để mô tả cách làm việc.',
  example: ['We need approval before Friday.', 'Chúng ta cần sự phê duyệt trước thứ Sáu.'],
  parts: [
    ['We', 'S', 'Đại từ we là chủ ngữ.'],
    ['need', 'V', 'Need chỉ hành động cần một ai hay điều gì.'],
    ['a', 'Det', 'Mạo từ cho biết phía sau là một cụm danh từ số ít.'],
    ['reliable', 'Adj', 'Tính từ bổ nghĩa cho danh từ assistant đứng sau.', 'reliable'],
    [
      'assistant.',
      'N',
      'Danh từ chính của cụm a reliable assistant. Cả cụm là tân ngữ của need.',
      'assistant',
    ],
  ],
  translation: 'Chúng tôi cần một trợ lý đáng tin cậy.',
  mistake: [
    'We need your approve.',
    'We need your approval.',
    'Sau tính từ sở hữu your, cần một danh từ làm trung tâm của cụm tân ngữ. Approval là danh từ, approve là động từ.',
  ],
  summary:
    'Dựa vào vị trí của từ trong câu và từ loại cần dùng, sau đó kiểm tra lại nghĩa của cả câu.',
  questions: [
    question(
      'The proposal requires the manager’s ___ before implementation.',
      'approval',
      ['approve', 'approval', 'approved', 'approving'],
      'Sở hữu cách the manager’s đứng trước một danh từ chỉ điều bản đề xuất cần. Approval có nghĩa là sự phê duyệt và là danh từ phù hợp ở đây.',
      'approve',
    ),
    question(
      'Can you ___ the booking?',
      'confirm',
      ['confirmed', 'confirmation', 'confirm', 'confirming'],
      'Sau can và chủ ngữ trong câu hỏi là động từ nguyên mẫu confirm. Confirmation là danh từ.',
      'confirm',
    ),
    question(
      'We are looking for a ___ driver.',
      'reliable',
      ['rely', 'reliably', 'reliability', 'reliable'],
      'Giữa mạo từ a và danh từ driver cần tính từ reliable để mô tả tài xế.',
      'reliable',
    ),
    question(
      'The assistant answered the question ___.',
      'clearly',
      ['clearly', 'clear', 'clarity', 'clears'],
      'Trạng từ clearly cho biết cách trợ lý trả lời. Clear là tính từ còn clarity là danh từ.',
      'assistant',
    ),
    question(
      'Please send us your ___ by Monday.',
      'application',
      ['apply', 'application', 'applied', 'applying'],
      'Sau your cần một danh từ chỉ thứ có thể gửi. Application nghĩa là đơn ứng tuyển.',
      'apply',
    ),
  ],
}
export const lessons = [
  structure,
  present,
  forms,
  ...course.map((l) => ({ ...l, questions: l.questions.map(exercise) })),
]
  .sort((a, b) => roadmap.flat().indexOf(a.title) - roadmap.flat().indexOf(b.title))
  .concat(pathLessons)
  .map(prepare)
