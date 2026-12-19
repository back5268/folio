export const normalize = (value) =>
  String(value ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
export const fold = (value) =>
  normalize(value).normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
export const allMeanings = (w) => [w.meaning, ...(w.meanings || [])].map(normalize)
export function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[k]] = [copy[k], copy[i]]
  }
  return copy
}
export function blankSentence(word) {
  const example = word.example || ''
  const key = word.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp('(?<![a-z])' + key + '(?![a-z])', 'gi')
  const result = example.replace(pattern, '___')
  return example.match(pattern)?.length === 1 && /[a-z]/i.test(result) ? result : null
}
function compatible(a, b) {
  return (
    normalize(a.en) !== normalize(b.en) && !allMeanings(a).some((v) => allMeanings(b).includes(v))
  )
}
export function matchable(words) {
  const accepted = [],
    used = new Set()
  for (const word of words) {
    const keys = ['en:' + normalize(word.en), ...allMeanings(word).map((m) => 'vi:' + m)]
    if (keys.some((key) => used.has(key))) continue
    accepted.push(word)
    keys.forEach((k) => used.add(k))
  }
  return accepted
}
export function makeQuestions(words, kind, limit = words.length, weakIds = [], pool = words) {
  const source = shuffle(words).filter(
    (w) => !['dien-tu', 'blank', 'context'].includes(kind) || blankSentence(w),
  )
  const weak = new Set(weakIds)
  if (kind === 'hoc') source.sort((a, b) => Number(weak.has(b.id)) - Number(weak.has(a.id)))
  const choices = matchable(shuffle(pool))
  const byMeaning = new Map(),
    byEnglish = new Map()
  for (const w of pool)
    for (const m of allMeanings(w)) {
      const en = normalize(w.en)
      if (!byEnglish.has(en)) byEnglish.set(en, new Set())
      byEnglish.get(en).add(m)
      if (!byMeaning.has(m)) byMeaning.set(m, new Set())
      byMeaning.get(m).add(w.en)
    }
  return source.slice(0, limit).map((word, i) => {
    let type = { viet: 'write', 'dien-tu': 'blank' }[kind] ?? kind
    if (kind === 'hoc' || kind === 'mix') type = ['meaning', 'write', 'blank', 'english'][i % 4]
    if (type === 'trac-nghiem') type = ['meaning', 'english', 'context'][i % 3]
    const sentence = blankSentence(word)
    if (!sentence && ['blank', 'context'].includes(type)) type = 'meaning'
    const others = []
    const meanings = byEnglish.get(normalize(word.en)) || new Set(allMeanings(word))
    for (let j = 0; j < choices.length && others.length < 3; j++) {
      const candidate = choices[(i + j) % choices.length]
      const candidateMeanings = byEnglish.get(normalize(candidate.en))
      if (compatible(word, candidate) && ![...candidateMeanings].some((m) => meanings.has(m)))
        others.push(candidate)
    }
    if (!others.length && type !== 'blank') type = 'write'
    const base = {
      id: type + '-' + word.id,
      wordId: word.id,
      type,
      deckId: word.deckId,
      explanation: [word.en + ' · ' + word.meaning + '.', word.example, word.translation]
        .filter(Boolean)
        .join(' '),
    }
    if (kind === 'hoc')
      base.clue = [
        word.part,
        type === 'meaning' && word.collocation
          ? word.collocation
          : word.en[0] + ' · ' + word.en.length + ' ký tự',
      ]
        .filter(Boolean)
        .join(' · ')
    if (type === 'write')
      return {
        ...base,
        prompt: word.meaning,
        instruction: 'Viết từ tiếng Anh',
        answer: word.en,
        alternatives: [...(byMeaning.get(normalize(word.meaning)) ?? [])],
      }
    if (type === 'blank')
      return {
        ...base,
        prompt: sentence,
        hint: word.translation || word.meaning,
        instruction: 'Điền từ còn thiếu',
        answer: word.en,
      }
    if (type === 'true') {
      const yes = Math.random() > 0.5
      return {
        ...base,
        prompt: word.en + ' · ' + (yes ? word.meaning : others[0].meaning),
        instruction: 'Hai từ có cùng nghĩa không?',
        answer: yes ? 'Đúng' : 'Sai',
        options: ['Đúng', 'Sai'],
      }
    }
    const field = type === 'meaning' ? 'meaning' : 'en'
    return {
      ...base,
      prompt: type === 'context' ? sentence : field === 'meaning' ? word.en : word.meaning,
      hint: type === 'context' ? word.meaning : undefined,
      instruction: field === 'meaning' ? 'Chọn nghĩa đúng' : 'Chọn từ tiếng Anh',
      answer: word[field],
      options: shuffle([word, ...others].map((w) => w[field])),
    }
  })
}
export function gradeText(value) {
  return normalize(value)
    .replace(/[‘’]/g, "'")
    .replace(/[.,?!;:]+/g, ' ')
    .replace(/\b(can't|cannot)\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/n't\b/g, ' not')
    .replace(/'re\b/g, ' are')
    .replace(/'ve\b/g, ' have')
    .replace(/'ll\b/g, ' will')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\s+/g, ' ')
    .trim()
}
export const spelling = (value) => normalize(value).replace(/[‘’]/g, "'")
export function grade(q, v) {
  if (q.options) return normalize(q.answer) === normalize(v)
  const canonical =
    q.wordId && !q.lessonId && ['write', 'blank'].includes(q.type) ? spelling : gradeText
  return (
    !!normalize(v) &&
    [q.answer, ...(q.alternatives || [])].some((a) => canonical(a) === canonical(v))
  )
}
