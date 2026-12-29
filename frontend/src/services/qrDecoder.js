
import jsQR from 'jsqr'

const MAX_DECODE_DIMENSION = 1600

export async function decodeQRImage(file) {
  if (!file) {
    throw new Error('Please select a QR code image.')
  }

  const bitmap = await createImageBitmap(file)

  let canvas = null

  try {
    const scale = Math.min(
      1,
      MAX_DECODE_DIMENSION /
        Math.max(bitmap.width, bitmap.height)
    )

    const width = Math.max(
      1,
      Math.round(bitmap.width * scale)
    )

    const height = Math.max(
      1,
      Math.round(bitmap.height * scale)
    )

    canvas = document.createElement('canvas')

    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d', {
      willReadFrequently: true,
    })

    if (!context) {
      throw new Error(
        'Unable to initialize the QR decoding engine.'
      )
    }

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)

    context.drawImage(
      bitmap,
      0,
      0,
      width,
      height
    )

    const imageData = context.getImageData(
      0,
      0,
      width,
      height
    )

    const result = jsQR(
      imageData.data,
      width,
      height,
      {
        inversionAttempts: 'attemptBoth',
      }
    )

    if (!result) {
      throw new Error(
        'No readable QR code found. Try a clearer image with the complete QR code visible.'
      )
    }

    if (!result.data || !result.data.trim()) {
      throw new Error(
        'The QR code does not contain readable text.'
      )
    }

    return {
      payload: result.data,
      version: result.version,
      characterCount: result.data.length,
      processedWidth: width,
      processedHeight: height,
    }

  } finally {
    bitmap.close()

    if (canvas) {
      canvas.width = 0
      canvas.height = 0
    }
  }
}
