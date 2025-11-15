import { validateIntent, validateSection, validateConversationForm } from './validation'

describe('validation helpers', () => {
  test('validateIntent: fails for short question and dataCaptured', () => {
    const result = validateIntent({ id: '1', question: 'short', dataCaptured: 'abc', isMandatory: false })
    expect(result.success).toBe(false)
  })

  test('validateSection: succeeds with valid data', () => {
    const section = {
      id: 's1',
      name: 'Intro',
      intro: 'This is a proper introduction',
      intents: [
        { id: 'i1', question: 'What is your favorite color?', dataCaptured: 'color', isMandatory: true },
      ],
    }
    const result = validateSection(section)
    expect(result.success).toBe(true)
  })

  test('validateConversationForm: fails when objective too short', () => {
    const form = {
      agentName: 'Agent_01',
      objective: 'too short',
      sections: [],
    }
    const result = validateConversationForm(form)
    expect(result.success).toBe(false)
  })
})

