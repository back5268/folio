import Papa from 'papaparse'
import { split } from '../repositories/catalog'
import { fold, normalize } from './practice'
export const columns = {
  en: 'Từ',
  meaning: 'Nghĩa',
  back: 'Back của Anki',
  us: 'IPA Mỹ',
  uk: 'IPA Anh',
  part: 'Loại từ',
  example: 'Ví dụ',
  translation: 'Bản dịch',
  collocation: 'Cụm từ',
  topic: 'Chủ đề',
  deck: 'Bộ từ',
  tags: 'Nhãn',
  definition: 'Định nghĩa',
  notes: 'Ghi chú',
  level: 'CEFR',
  meanings: 'Nghĩa khác',
  family: 'Họ từ',
  synonyms: 'Đồng nghĩa',
  antonyms: 'Trái nghĩa',
  examples: 'Ví dụ khác',
}
const aliases = {
  word: 'en',
  front: 'en',
  english: 'en',
  vietnamese: 'meaning',
  ipa: 'us',
  ipaus: 'us',
  ipauk: 'uk',
  partofspeech: 'part',
  pos: 'part',
  tag: 'tags',
  cefr: 'level',
  ...Object.fromEntries(Object.entries(columns).map(([k, v]) => [fold(v).replaceAll(' ', ''), k])),
}
const key = (s) => fold(s).replace(/[\s_-]+/g, '')
const detect = (s) =>
  Object.hasOwn(columns, key(s)) ? key(s) : Object.hasOwn(aliases, key(s)) ? aliases[key(s)] : ''
function plain(s) {
  return s
    .replace(/<br\s*\/?>|<\/(?:div|p)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim()
}
export function parseBack(raw) {
  const result = { notes: raw }
  const lines = split(plain(raw), /\n/)
  const leftover = []
  for (let line of lines) {
    const named = line.match(
      /^(example|ví dụ|dịch|translation|collocations?|cụm từ|nghĩa|meaning|ipa(?: us| uk)?|từ loại|loại từ|part of speech)\s*[:：-]\s*(.+)$/i,
    )
    if (named) {
      const k =
        detect(named[1]) ||
        { dich: 'translation', tuloai: 'part', collocations: 'collocation' }[key(named[1])]
      if (k) {
        result[k] = named[2]
        continue
      }
    }
    const ipa = line.match(/\/[^/\n]+\/|\[[^\]\n]+\]/)
    if (ipa && !result.us) {
      result.us = ipa[0]
      line = line.replace(ipa[0], '').trim()
    }
    const part = line.match(
      /^\(?(noun|verb|adjective|adverb|adj|adv|n|v|danh từ|động từ|tính từ|trạng từ)\b\.?\)?\s*[:·-]?\s*/i,
    )
    if (part && !result.part) {
      result.part = part[1]
      line = line.slice(part[0].length)
    }
    if (line.trim()) leftover.push(line.trim())
  }
  result.meaning ||= leftover.shift() || ''
  return result
}
export function parseTable(source, header, delimiter) {
  const raw = source.replace(/^\uFEFF/, '').replace(/[\r\n]+$/g, '')
  const meta = {},
    lines = raw.split(/\r?\n/)
  let skip = 0
  while (/^#[^:]+:/.test(lines[skip])) {
    const [, name, value] = lines[skip++].match(/^#([^:]+):(.*)$/)
    meta[normalize(name)] = value.trim()
  }
  const sep =
    delimiter ||
    { tab: '\t', comma: ',', semicolon: ';' }[normalize(meta.separator)] ||
    (lines[skip]?.includes('\t') ? '\t' : '')
  const parsed = Papa.parse(lines.slice(skip).join('\n'), {
    delimiter: sep,
    skipEmptyLines: 'greedy',
    delimitersToGuess: ['\t', ',', ';'],
  })
  const data = parsed.data
  const first = data[0] || []
  const labels = meta.columns?.split(parsed.meta.delimiter)
  const duplicateHeader =
    labels &&
    first.length === labels.length &&
    first.every((value, i) => key(value) === key(labels[i]))
  const has =
    header ??
    (duplicateHeader ||
      (!labels &&
        first.some((c) => detect(c) === 'en') &&
        first.some((c) => ['back', 'meaning'].includes(detect(c)))))
  const headers = has ? data.shift() : labels || first.map((_, i) => 'Cột ' + (i + 1))
  const anki = !!(
    meta.notetype ||
    meta['tags column'] ||
    meta.html ||
    headers.some((c) => key(c) === 'front') ||
    first[1]?.includes('<br')
  )
  const defaults = anki
    ? ['en', 'back', 'tags', 'deck']
    : ['en', 'meaning', 'us', 'part', 'example', 'translation', 'collocation', 'topic']
  const mapping = headers.map((h, i) => (has || labels ? detect(h) : defaults[i] || ''))
  for (const k of ['deck', 'tags']) {
    const index = Number(meta[k + ' column']) - 1
    if (Number.isInteger(index) && index >= 0 && index < headers.length) mapping[index] = k
  }
  return {
    anki,
    headers,
    mapping,
    data,
    has,
    offset: skip + Number(has) + 1,
    delimiter: parsed.meta.delimiter,
    errors: parsed.errors.filter((e) => e.code !== 'UndetectableDelimiter'),
    deck: meta.deck,
  }
}
export function mappedRows(table, mapping) {
  return table.data.map((row, i) => {
    const line = table.offset + i,
      fields = {}
    for (const [j, name] of mapping.entries()) if (name) fields[name] = row[j]?.trim() || ''
    const { back, ...values } = fields
    const word = { ...(back && parseBack(back)), ...values }
    if (table.anki && word.en) word.en = plain(word.en)
    if (table.deck && !word.deck) word.deck = table.deck
    if (word.us || word.uk) word.ipa = { us: word.us || '', uk: word.uk || '' }
    delete word.us
    delete word.uk
    if (word.tags) word.tags = split(word.tags, table.anki ? /[\s,;]+/ : /[,;]+/)
    for (const k of ['family', 'meanings', 'synonyms', 'antonyms', 'tags'])
      if (k in word) word[k] = split(word[k])
    if ('examples' in word) {
      try {
        word.examples = JSON.parse(word.examples || '[]')
      } catch {
        return { line, error: 'Ví dụ khác cần là mảng JSON.' }
      }
    }
    const error =
      row.length !== mapping.length
        ? 'Số cột không khớp.'
        : table.errors.some((e) => e.row === i + Number(table.has))
          ? 'Dấu ngoặc kép không khớp.'
          : ''
    return { line, word, error }
  })
}
export function formatTable(words, deckById, delimiter) {
  return (
    '\uFEFF' +
    Papa.unparse(
      words.map((w) => ({
        word: w.en,
        meaning: w.meaning,
        ipa: w.ipa.us,
        ipaUK: w.ipa.uk,
        partOfSpeech: w.part,
        example: w.example,
        translation: w.translation,
        collocation: w.collocation,
        topic: w.topic,
        deck: deckById[w.deckId]?.title,
        tags: w.tags.join('; '),
        level: w.level,
        definition: w.definition,
        meanings: w.meanings.join('; '),
        family: w.family.join('; '),
        synonyms: w.synonyms.join('; '),
        antonyms: w.antonyms.join('; '),
        notes: w.notes,
        examples: JSON.stringify(w.examples),
      })),
      { delimiter, escapeFormulae: true },
    )
  )
}
