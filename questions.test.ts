import { describe, expect, it } from 'vitest'
import { questions } from './questions'

describe('DEEP question bank', () => {
  it('contains exactly 1000 questions', () => {
    expect(questions).toHaveLength(1000)
  })
  it('has unique IDs and non-empty content', () => {
    expect(new Set(questions.map(q => q.id)).size).toBe(1000)
    expect(questions.every(q => q.category.trim() && q.text.trim())).toBe(true)
  })
  it('has no duplicate question text', () => {
    expect(new Set(questions.map(q => q.text.toLowerCase())).size).toBe(1000)
  })
})
