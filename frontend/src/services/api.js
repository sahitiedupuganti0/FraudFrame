
const API_BASE_URL = '/api'

export async function analyzeMessage(message, signal) {
  const response = await fetch(
    `${API_BASE_URL}/analyze/message`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        message: message.trim(),
      }),

      signal,
    }
  )

  if (!response.ok) {
    throw new Error(
      `Analysis failed (HTTP ${response.status}). Please try again.`
    )
  }

  const data = await response.json()

  if (
    data.success !== true ||
    !data.analysis ||
    typeof data.analysis.risk_score !== 'number' ||
    typeof data.analysis.risk_level !== 'string' ||
    !Array.isArray(data.analysis.evidence)
  ) {
    throw new Error('Invalid response received from the server.')
  }

  return {
    ...data.analysis,
    disclaimer: data.disclaimer,
  }
}
