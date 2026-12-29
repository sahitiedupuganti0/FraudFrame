
import { analyzeMessage, analyzeURL } from './api'
import { classifyQRPayload } from './qrClassifier'

export async function investigateQRPayload(
  rawPayload,
  signal
) {
  const classification =
    classifyQRPayload(rawPayload)

  if (!classification.canInvestigate) {
    throw new Error(
      classification.description
    )
  }

  if (signal?.aborted) {
    throw new DOMException(
      'Investigation cancelled.',
      'AbortError'
    )
  }

  const payload = rawPayload.trim()

  // Website URL investigation

  if (classification.type === 'url') {
    const analysis = await analyzeURL(
      payload,
      signal
    )

    return {
      type: 'url',
      source: 'QR code website URL',
      engine: 'Structural URL detection',
      analysis,
    }
  }

  // Plain text investigation

  if (classification.type === 'text') {
    const analysis = await analyzeMessage(
      payload,
      signal
    )

    return {
      type: 'text',
      source: 'QR code plain text',
      engine: 'General message detection',
      analysis,
    }
  }

  // Local UPI inspection

  if (classification.type === 'upi') {
    return {
      type: 'upi',
      source: 'QR code payment request',
      engine: 'Local UPI parameter inspection',
      details: classification.details,
      warnings: classification.warnings,
      verificationStatus:
        'Not independently verified',
      recommendations: [
        'Confirm the recipient using a trusted source.',
        'Check the recipient name and amount in your payment application before approving.',
        'Never enter your UPI PIN to receive money.',
        'Do not approve unexpected payment requests.',
        'Do not rely on QR formatting as proof of recipient identity.',
      ],
    }
  }

  throw new Error(
    'Unsupported QR investigation type.'
  )
}
