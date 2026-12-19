import { useState } from 'react'
import { Dialog } from '../../components/UI'
import { Field, levels } from '../../components/Fields'
import { uid } from '../../database/db'
import { instructions } from '../../data/curriculum'
import { split } from '../../repositories/catalog'
import { saveLessons, prepareExercise } from '../../repositories/grammar'
import { clearStale, notify, onFailure } from '../../stores/useFolio'
export default function LessonEditor({ lesson = {}, onClose }) {
  const [rows, set] = useState(() => [
    ...(lesson.questions || []),
    ...(lesson.final || []).map((q) => ({ ...q, exam: true })),
  ])
  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    try {
      const examples = split(data.examples, /\n/).map((line) =>
        line.split('|').map((x) => x.trim()),
      )
      if (!examples.length || examples.some((row) => row.length !== 2))
        throw Error('Viết mỗi ví dụ theo mẫu câu | nghĩa.')
      const pairs = {
        ...lesson,
        id: lesson.id || uid(),
        parts: lesson.parts || [],
        translation: lesson.translation || '',
        examples,
        example: examples[0],
        mistake: [data.wrong, data.right, data.why],
        questions: [],
        final: [],
        minutes: +data.minutes,
      }
      for (const k of [
        'title',
        'group',
        'level',
        'subtitle',
        'prerequisite',
        'goal',
        'theory',
        'formula',
        'use',
        'cue',
        'comparison',
        'summary',
      ])
        pairs[k] = data[k].trim()
      rows.forEach((q, i) => {
        const input = (key) => data[i + key].trim()
        const options = split(input('options'))
        const original =
          lesson.title === q.topic ? { ...q, topic: pairs.title, level: pairs.level } : q
        pairs[input('section')].push(
          prepareExercise(
            {
              ...original,
              type: input('type'),
              prompt: input('prompt'),
              options: options.length ? options : null,
              answer: input('answer'),
              alternatives: split(input('alternatives')),
              explanation: input('explanation'),
            },
            pairs,
          ),
        )
      })
      if (!pairs.questions.length) throw Error('Cần ít nhất một câu luyện tập.')
      await saveLessons([pairs], true)
      await clearStale()
      onClose()
      notify('Đã lưu bài học.')
    } catch (err) {
      onFailure(err)
    }
  }
  return (
    <Dialog
      title={lesson.id ? 'Chỉnh sửa bài học' : 'Tạo bài học'}
      onClose={onClose}
      className="editor"
    >
      <form className="stack" onSubmit={submit}>
        <Field name="title" label="Tên bài" defaultValue={lesson.title} required />
        <div className="fields">
          <Field name="group" label="Chủ đề" defaultValue={lesson.group || 'Cá nhân'} required />
          <Field
            name="level"
            label="Trình độ"
            choices={levels.slice(1)}
            defaultValue={lesson.level}
          />
          <Field
            name="minutes"
            label="Thời lượng (phút)"
            type="number"
            min="1"
            defaultValue={lesson.minutes || 10}
            required
          />
        </div>
        {Object.entries({
          subtitle: 'Tên tiếng Việt',
          goal: 'Mục tiêu',
          prerequisite: 'Kiến thức cần biết trước',
          theory: 'Lý thuyết',
          formula: 'Công thức',
          use: 'Cách dùng',
          cue: 'Dấu hiệu nhận biết',
          comparison: 'So sánh',
          summary: 'Tổng kết',
        }).map(([k, label]) => (
          <Field
            key={k}
            label={label}
            name={k}
            area={k === 'theory' ? 4 : 0}
            defaultValue={lesson[k]}
            required={k !== 'prerequisite'}
          />
        ))}
        <Field
          name="examples"
          label="Ví dụ · Mỗi dòng một câu | bản dịch"
          area={3}
          defaultValue={lesson.examples?.map((x) => x.join(' | ')).join('\n')}
          required
        />
        {['Câu sai', 'Câu đúng', 'Vì sao'].map((label, i) => (
          <Field
            key={label}
            name={['wrong', 'right', 'why'][i]}
            label={label}
            defaultValue={lesson.mistake?.[i]}
            required
          />
        ))}
        <h3>Bài tập</h3>
        {rows.map((q, i) => (
          <div className="stack tip" key={q.id}>
            <div className="fields">
              <Field
                label="Phần"
                name={i + 'section'}
                defaultValue={q.exam ? 'final' : 'questions'}
                choices={[
                  ['questions', 'Luyện tập'],
                  ['final', 'Kiểm tra'],
                ]}
              />
              <Field
                name={i + 'type'}
                label="Dạng câu"
                choices={Object.entries(instructions)}
                defaultValue={q.type}
              />
            </div>
            <Field label="Nội dung" name={i + 'prompt'} defaultValue={q.prompt} required />
            <Field
              label="Lựa chọn · ngăn bằng dấu chấm phẩy, để trống nếu tự viết"
              name={i + 'options'}
              defaultValue={q.options?.join('; ')}
            />
            <Field label="Đáp án" name={i + 'answer'} defaultValue={q.answer} required />
            <Field
              label="Đáp án khác · cách nhau bằng dấu chấm phẩy"
              name={i + 'alternatives'}
              defaultValue={q.alternatives?.join('; ')}
            />
            <Field
              label="Giải thích"
              name={i + 'explanation'}
              defaultValue={q.explanation}
              required
            />
            <button
              type="button"
              className="text-link danger"
              onClick={() => set(rows.filter((item) => item.id !== q.id))}
            >
              Bỏ câu {i + 1}
            </button>
          </div>
        ))}
        <div className="actions">
          <button className="text-link" type="button" onClick={() => set([...rows, { id: uid() }])}>
            Thêm bài tập
          </button>
          <button className="btn ml-auto">Lưu bài học</button>
        </div>
      </form>
    </Dialog>
  )
}
