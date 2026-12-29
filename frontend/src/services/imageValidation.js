
export const MAX_FILE_SIZE = 5 * 1024 * 1024
export const MAX_DIMENSION = 6000
export const MAX_PIXELS = 20_000_000

export const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
]

export function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function validateSignature(file) {
  const bytes = new Uint8Array(
    await file.slice(0, 12).arrayBuffer()
  )

  const isPNG =
    bytes.length >= 8 &&
    bytes[0] === 137 &&
    bytes[1] === 80 &&
    bytes[2] === 78 &&
    bytes[3] === 71 &&
    bytes[4] === 13 &&
    bytes[5] === 10 &&
    bytes[6] === 26 &&
    bytes[7] === 10

  const isJPEG =
    bytes.length >= 3 &&
    bytes[0] === 255 &&
    bytes[1] === 216 &&
    bytes[2] === 255

  const isWebP =
    bytes.length >= 12 &&
    bytes[0] === 82 &&
    bytes[1] === 73 &&
    bytes[2] === 70 &&
    bytes[3] === 70 &&
    bytes[8] === 87 &&
    bytes[9] === 69 &&
    bytes[10] === 66 &&
    bytes[11] === 80

  return (
    (file.type === 'image/png' && isPNG) ||
    (file.type === 'image/jpeg' && isJPEG) ||
    (file.type === 'image/webp' && isWebP)
  )
}

export function readImageDimensions(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => {
      resolve({
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
    }

    image.onerror = () => {
      reject(
        new Error(
          'Unable to read this image. It may be corrupted.'
        )
      )
    }

    image.src = source
  })
}

export async function validateImage(file) {
  if (!file) {
    throw new Error('Please select an image.')
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      'Unsupported file format. Please select PNG, JPEG or WebP.'
    )
  }

  if (file.size === 0) {
    throw new Error('The selected image is empty.')
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Image exceeds the 5 MiB file size limit.')
  }

  const validSignature = await validateSignature(file)

  if (!validSignature) {
    throw new Error(
      'The file content does not match a supported image format.'
    )
  }

  const temporaryURL = URL.createObjectURL(file)

  try {
    const dimensions = await readImageDimensions(
      temporaryURL
    )

    const { width, height } = dimensions

    if (
      width <= 0 ||
      height <= 0 ||
      width > MAX_DIMENSION ||
      height > MAX_DIMENSION ||
      width * height > MAX_PIXELS
    ) {
      throw new Error(
        'Image dimensions are unsupported. Please resize the image.'
      )
    }

    return dimensions

  } finally {
    URL.revokeObjectURL(temporaryURL)
  }
}
