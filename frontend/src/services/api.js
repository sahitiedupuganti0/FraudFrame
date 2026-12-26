
const API_BASE_URL = '/api'


async function postAnalysis(endpoint, payload, signal) {

  const response = await fetch(
    `${API_BASE_URL}/analyze/${endpoint}`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify(payload),

      signal,
    }
  )


  if (!response.ok) {

    let message =
      `Analysis failed (HTTP ${response.status}). Please try again.`

    if (response.status === 400) {

      const data = await response.json().catch(() => null)

      if (typeof data?.detail === 'string') {

        message = data.detail

      }

    } else if (response.status === 422) {

      message = 'Please check your input and try again.'

    }

    throw new Error(message)
  }


  const data = await response.json()


  if (
    data.success !== true ||
    !data.analysis ||
    typeof data.analysis.risk_score !== 'number' ||
    typeof data.analysis.risk_level !== 'string' ||
    !Array.isArray(data.analysis.evidence)
  ) {

    throw new Error(
      'Invalid response received from the server.'
    )
  }


  return {
    ...data.analysis,
    disclaimer: data.disclaimer,
  }

}


// Message Scanner API

export async function analyzeMessage(message, signal) {

  return postAnalysis(
    'message',
    {
      message: message.trim(),
    },
    signal
  )

}


// Job Scanner API

export async function analyzeJob(
  description,
  company,
  role,
  signal
) {

  return postAnalysis(
    'job',
    {
      description: description.trim(),
      company: company.trim(),
      role: role.trim(),
    },
    signal
  )

}


// URL Scanner API

export async function analyzeURL(url, signal) {

  const result = await postAnalysis(
    'url',
    {
      url: url.trim(),
    },
    signal
  )

  if (
    !result.url_details ||
    typeof result.url_details.hostname !== 'string'
  ) {

    throw new Error('Invalid URL analysis response.')

  }

  return result

}
