
function unsupported(reason) {
  return {
    type: 'unsupported',
    label: 'Unsupported QR Content',
    description: reason,
    canInvestigate: false,
  }
}

// Detect hidden control and direction-changing characters.

function containsHiddenCharacters(value) {
  for (const character of value) {
    const code = character.codePointAt(0)

    if (
      code <= 8 ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      (code >= 127 && code <= 159) ||
      (code >= 8234 && code <= 8238) ||
      (code >= 8294 && code <= 8297)
    ) {
      return true
    }
  }

  return false
}

// Inspect UPI payment details locally.

function inspectUPI(payload) {
  let parsed

  try {
    parsed = new URL(payload)
  } catch {
    return unsupported('Invalid UPI payment format.')
  }

  if (
    parsed.protocol !== 'upi:' ||
    parsed.hostname.toLowerCase() !== 'pay' ||
    parsed.username ||
    parsed.password ||
    parsed.port ||
    parsed.hash ||
    !['', '/'].includes(parsed.pathname)
  ) {
    return unsupported(
      'This UPI payment format is not supported.'
    )
  }

  const params = parsed.searchParams

  const payeeAddress = params.get('pa') || ''
  const payeeName = params.get('pn') || ''
  const amount = params.get('am') || ''
  const currency = params.get('cu') || ''
  const note = params.get('tn') || ''

  const warnings = []

  // Also check decoded UPI parameters.

  for (const [key, value] of params) {
    if (
      containsHiddenCharacters(key) ||
      containsHiddenCharacters(value)
    ) {
      return unsupported(
        'Hidden characters detected in payment parameters.'
      )
    }
  }

  const addressFormatValid =
    /^[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+$/.test(
      payeeAddress
    )

  if (!payeeAddress) {
    warnings.push(
      'Recipient UPI address is missing.'
    )
  } else if (!addressFormatValid) {
    warnings.push(
      'Recipient address does not match the expected basic UPI format.'
    )
  }

  if (!payeeName) {
    warnings.push(
      'Recipient name is not provided.'
    )
  }

  if (amount) {
    const validAmount =
      /^\d+(\.\d{1,2})?$/.test(amount) &&
      Number.isFinite(Number(amount)) &&
      Number(amount) > 0

    if (!validAmount) {
      warnings.push(
        'The payment amount has an unexpected format.'
      )
    } else {
      warnings.push(
        'A payment amount is already specified. Verify it before approving any transaction.'
      )
    }
  }

  if (
    currency &&
    currency.toUpperCase() !== 'INR'
  ) {
    warnings.push(
      'The currency is not INR. Verify the payment details.'
    )
  }

  const duplicateFields = [
    'pa',
    'pn',
    'am',
    'cu',
    'tn',
  ].filter(
    (key) => params.getAll(key).length > 1
  )

  if (duplicateFields.length > 0) {
    warnings.push(
      `Repeated payment fields detected: ${duplicateFields.join(', ')}.`
    )
  }

  return {
    type: 'upi',
    label: 'UPI Payment Request',
    description:
      'This QR contains payment instructions. The recipient has not been independently verified.',
    canInvestigate: true,
    details: {
      payeeAddress,
      payeeName,
      amount,
      currency,
      note,
      addressFormatValid,
      verificationStatus:
        'Not independently verified',
    },
    warnings,
  }
}

// Main QR payload classifier.

export function classifyQRPayload(rawPayload) {
  if (typeof rawPayload !== 'string') {
    return unsupported('Invalid QR payload.')
  }

  if (containsHiddenCharacters(rawPayload)) {
    return unsupported(
      'Hidden control or direction-changing characters were detected.'
    )
  }

  const payload = rawPayload.trim()

  if (!payload) {
    return unsupported(
      'The QR payload is empty.'
    )
  }

  // Detect Wi-Fi configuration.

  if (/^WIFI:/i.test(payload)) {
    return unsupported(
      'Wi-Fi configuration detected. It may contain a network password. Do not share it unnecessarily.'
    )
  }

  // Detect contact and calendar information.

  if (
    /^(BEGIN:VCARD|MECARD:|BEGIN:VCALENDAR)/i.test(
      payload
    )
  ) {
    return unsupported(
      'Contact or calendar information detected. This may contain personal data.'
    )
  }

  // Detect UPI payment requests.

  if (/^upi:/i.test(payload)) {
    if (/\s/u.test(payload)) {
      return unsupported(
        'Unexpected whitespace in UPI payment URI.'
      )
    }

    return inspectUPI(payload)
  }

  // Detect HTTP and HTTPS website URLs.

  if (/^https?:/i.test(payload)) {
    if (
      !/^https?:\/\//i.test(payload) ||
      /[\s\\]/u.test(payload) ||
      payload.length > 4096
    ) {
      return unsupported(
        'Malformed or oversized website URL.'
      )
    }

    try {
      const parsed = new URL(payload)

      if (!parsed.hostname) {
        return unsupported(
          'The website URL has no hostname.'
        )
      }

      return {
        type: 'url',
        label: 'Website URL',
        description:
          'This QR contains a website link. Structural URL analysis is available.',
        canInvestigate: true,
        details: {
          hostname: parsed.hostname,
          protocol: parsed.protocol,
        },
      }

    } catch {
      return unsupported(
        'The website URL could not be parsed.'
      )
    }
  }

  // Block unsupported URI schemes.

  if (
    /^[a-z][a-z0-9+.-]*:/i.test(payload) ||
    payload.startsWith('//')
  ) {
    return unsupported(
      'This QR uses an unsupported URI scheme. ScamShield will not execute it.'
    )
  }

  // Plain text investigation.

  if (payload.length > 5000) {
    return unsupported(
      'The decoded text exceeds the 5000-character investigation limit.'
    )
  }

  return {
    type: 'text',
    label: 'Plain Text',
    description:
      'This QR contains text that can be investigated using the message detection engine.',
    canInvestigate: true,
    details: {
      characterCount: payload.length,
    },
  }
}
