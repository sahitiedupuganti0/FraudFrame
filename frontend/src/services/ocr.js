
import { createWorker } from 'tesseract.js'

export async function extractTextFromImage(
  image,
  onProgress = () => {},
  signal
) {

  let worker = null
  let termination = null

  function checkCancelled() {

    if (signal?.aborted) {

      throw new DOMException(
        'OCR extraction cancelled.',
        'AbortError'
      )

    }

  }

  function terminateWorker() {

    if (!worker) {
      return Promise.resolve()
    }

    if (!termination) {

      termination = worker.terminate().catch(() => {})

    }

    return termination

  }

  const handleAbort = () => {
    void terminateWorker()
  }

  signal?.addEventListener('abort', handleAbort, {
    once: true,
  })

  try {

    checkCancelled()

    onProgress({
      status: 'Initializing OCR engine',
      progress: 0,
    })

    worker = await createWorker('eng', 1, {

      logger: (message) => {

        if (signal?.aborted) return

        onProgress({

          status: message.status || 'Processing image',

          progress:
            typeof message.progress === 'number'
              ? Math.round(message.progress * 100)
              : 0,

        })

      },

    })

    checkCancelled()

    const result = await worker.recognize(image)

    checkCancelled()

    const text = (result.data.text || '').trim()

    const confidence =
      typeof result.data.confidence === 'number' &&
      Number.isFinite(result.data.confidence)
        ? Math.max(
            0,
            Math.min(100, result.data.confidence)
          )
        : null

    if (!text) {

      throw new Error(
        'No readable text was detected. Try a clearer screenshot.'
      )

    }

    onProgress({
      status: 'Text extraction completed',
      progress: 100,
    })

    return {
      text,
      confidence,
    }

  } catch (error) {

    checkCancelled()

    throw error

  } finally {

    signal?.removeEventListener(
      'abort',
      handleAbort
    )

    await terminateWorker()

  }

}
