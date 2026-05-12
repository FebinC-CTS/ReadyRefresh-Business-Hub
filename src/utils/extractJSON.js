import { jsonrepair } from 'jsonrepair'

export function extractJSON(raw) {
  // Strip markdown fences Claude sometimes adds
  const stripped = raw.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '').trim()

  const start = stripped.indexOf('{')
  if (start === -1) throw new Error('No JSON object found in AI response.')

  // Walk to find the closing brace of the outermost object
  let depth = 0
  for (let i = start; i < stripped.length; i++) {
    if (stripped[i] === '{') depth++
    else if (stripped[i] === '}') {
      depth--
      if (depth === 0) {
        const candidate = stripped.slice(start, i + 1)
        try {
          // First try native parse (fastest)
          return JSON.parse(candidate)
        } catch {
          // Fall back to jsonrepair which fixes unescaped quotes,
          // trailing commas, single-quoted strings, and other common issues
          return JSON.parse(jsonrepair(candidate))
        }
      }
    }
  }
  throw new Error('Incomplete JSON in AI response. Please retry.')
}
