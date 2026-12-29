
const API_BASE_URL = '/api'

const TOKEN_KEY = 'scamshield_history_token'


// Generate a secure browser-specific token

function getHistoryToken() {
  let token = localStorage.getItem(TOKEN_KEY)

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    const bytes = new Uint8Array(32)

    crypto.getRandomValues(bytes)

    token = Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')

    localStorage.setItem(TOKEN_KEY, token)
  }

  return token
}


// Shared history API request handler

async function historyRequest(
  endpoint,
  options = {},
) {
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,

      cache: 'no-store',

      headers: {
        'Content-Type': 'application/json',
        'X-History-Token': getHistoryToken(),
      },
    },
  )

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : `History request failed (HTTP ${response.status}).`

    throw new Error(message)
  }

  if (data?.success !== true) {
    throw new Error(
      'Invalid response from the history service.',
    )
  }

  return data
}


// Save investigation metadata only

export async function saveInvestigation(
  scannerType,
  riskScore,
  signal,
) {
  return historyRequest('/history', {
    method: 'POST',

    signal,

    body: JSON.stringify({
      scanner_type: scannerType,
      risk_score: riskScore,
    }),
  })
}


// Retrieve investigation history

export async function getInvestigationHistory(
  filters = {},
  signal,
) {
  const params = new URLSearchParams()

  if (filters.scannerType) {
    params.set('scanner_type', filters.scannerType)
  }

  if (filters.riskLevel) {
    params.set('risk_level', filters.riskLevel)
  }

  params.set('limit', String(filters.limit ?? 50))
  params.set('offset', String(filters.offset ?? 0))

  return historyRequest(
    `/history?${params.toString()}`,
    {
      method: 'GET',
      signal,
    },
  )
}


// Delete one investigation

export async function deleteInvestigation(
  investigationId,
  signal,
) {
  if (
    !Number.isInteger(investigationId) ||
    investigationId <= 0
  ) {
    throw new Error('Invalid investigation ID.')
  }

  return historyRequest(
    `/history/${investigationId}`,
    {
      method: 'DELETE',
      signal,
    },
  )
}


// Delete the current browser's entire history

export async function clearInvestigationHistory(
  signal,
) {
  return historyRequest('/history', {
    method: 'DELETE',
    signal,
  })
}


// Retrieve investigation analytics

export async function getInvestigationAnalytics(
  signal,
) {
  return historyRequest('/analytics', {
    method: 'GET',
    signal,
  })
}
