
import { useState, useRef, useEffect } from 'react'

import {
  ImagePlus,
  UploadCloud,
  ScanText,
  ShieldCheck,
  Trash2,
  ScanSearch,
  FileImage,
  TriangleAlert,
  CheckCircle2,
  LoaderCircle,
  XCircle,
  FileText,
  RotateCcw,
  Copy,
  Pencil,
} from 'lucide-react'

import { extractTextFromImage } from '../services/ocr'
import { analyzeMessage } from '../services/api'
import InvestigationResults from '../components/InvestigationResults'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_DIMENSION = 6000
const MAX_PIXELS = 20_000_000
const MAX_TEXT_LENGTH = 5000

const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
]

const SUPPORTED_INVESTIGATIONS = [
  'WhatsApp conversations',
  'SMS messages',
  'Suspicious emails',
  'Fake internship offers',
  'Payment requests',
  'Fraudulent advertisements',
]

function formatFileSize(bytes) {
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

function readImageDimensions(source) {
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

function ScreenshotScanner() {

  // Image state

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewURL, setPreviewURL] = useState('')
  const [dimensions, setDimensions] = useState(null)

  // Upload state

  const [dragging, setDragging] = useState(false)
  const [validating, setValidating] = useState(false)
  const [error, setError] = useState('')

  // OCR state

  const [extracting, setExtracting] = useState(false)
  const [originalText, setOriginalText] = useState('')
  const [extractedText, setExtractedText] = useState('')
  const [confidence, setConfidence] = useState(null)
  const [ocrProgress, setOcrProgress] = useState(0)
  const [ocrStatus, setOcrStatus] = useState('')
  const [ocrCompleted, setOcrCompleted] = useState(false)

  // Text editor state

  const [copyStatus, setCopyStatus] = useState('')

  // Investigation state

  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [analysisError, setAnalysisError] = useState('')

  // References

  const fileInputRef = useRef(null)
  const previewRef = useRef('')
  const selectionRef = useRef(0)
  const ocrRequestRef = useRef(null)
  const copyRequestRef = useRef(0)
  const analysisRequestRef = useRef(null)

  // Derived properties

  const isEdited = extractedText !== originalText
  const textLength = extractedText.length
  const exceedsLimit = textLength > MAX_TEXT_LENGTH
  const hasText = extractedText.trim().length > 0

  const canAnalyze =
    ocrCompleted &&
    hasText &&
    !exceedsLimit &&
    !extracting &&
    !validating &&
    !analyzing

  // Cleanup when leaving the page

  useEffect(() => {
    return () => {
      selectionRef.current += 1
      copyRequestRef.current += 1

      ocrRequestRef.current?.abort()
      ocrRequestRef.current = null

      analysisRequestRef.current?.abort()
      analysisRequestRef.current = null

      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current)
        previewRef.current = ''
      }
    }
  }, [])

  // Reset scam analysis

  function resetAnalysis() {
    analysisRequestRef.current?.abort()
    analysisRequestRef.current = null

    setAnalyzing(false)
    setAnalysisResult(null)
    setAnalysisError('')
  }

  // Reset OCR and investigation

  function resetOCR() {
    ocrRequestRef.current?.abort()
    ocrRequestRef.current = null

    copyRequestRef.current += 1

    resetAnalysis()

    setExtracting(false)
    setOriginalText('')
    setExtractedText('')
    setConfidence(null)
    setOcrProgress(0)
    setOcrStatus('')
    setOcrCompleted(false)
    setCopyStatus('')
  }

  // Release previous image

  function releasePreview() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)
      previewRef.current = ''
    }

    setPreviewURL('')
    setSelectedFile(null)
    setDimensions(null)
  }

  // Clear workspace

  function clearImage() {
    selectionRef.current += 1

    resetOCR()
    releasePreview()

    setError('')
    setDragging(false)
    setValidating(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Validate selected image

  async function handleFile(file) {
    if (!file) return

    const selectionId = ++selectionRef.current

    resetOCR()
    releasePreview()

    setError('')
    setValidating(true)

    let temporaryURL = ''

    try {
      if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error(
          'Unsupported file format. Please select a PNG, JPEG or WebP image.'
        )
      }

      if (file.size === 0) {
        throw new Error('The selected image is empty.')
      }

      if (file.size > MAX_FILE_SIZE) {
        throw new Error(
          'Image exceeds the 5 MB file size limit.'
        )
      }

      const validSignature = await validateSignature(file)

      if (!validSignature) {
        throw new Error(
          'The file content does not match a supported image format.'
        )
      }

      if (selectionRef.current !== selectionId) {
        return
      }

      temporaryURL = URL.createObjectURL(file)

      const imageDimensions =
        await readImageDimensions(temporaryURL)

      if (selectionRef.current !== selectionId) {
        return
      }

      const { width, height } = imageDimensions

      if (
        width <= 0 ||
        height <= 0 ||
        width > MAX_DIMENSION ||
        height > MAX_DIMENSION ||
        width * height > MAX_PIXELS
      ) {
        throw new Error(
          'Image dimensions are unsupported. Please resize the image and try again.'
        )
      }

      previewRef.current = temporaryURL

      setSelectedFile(file)
      setPreviewURL(temporaryURL)
      setDimensions(imageDimensions)

      temporaryURL = ''

    } catch (err) {
      if (selectionRef.current === selectionId) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to process the selected image.'
        )
      }

    } finally {
      if (temporaryURL) {
        URL.revokeObjectURL(temporaryURL)
      }

      if (selectionRef.current === selectionId) {
        setValidating(false)
      }
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (file) {
      handleFile(file)
    }
  }

  function handleDragOver(event) {
    event.preventDefault()
    setDragging(true)
  }

  function handleDragLeave(event) {
    event.preventDefault()
    setDragging(false)
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)

    const files = event.dataTransfer.files

    if (files.length !== 1) {
      clearImage()

      setError(
        'Please upload exactly one image at a time.'
      )

      return
    }

    handleFile(files[0])
  }

  // Cancel OCR

  function cancelExtraction() {
    resetOCR()
    setOcrStatus('Text extraction cancelled.')
  }

  // Extract text

  async function handleExtractText() {
    if (
      !selectedFile ||
      extracting ||
      validating ||
      ocrRequestRef.current
    ) {
      return
    }

    if (
      isEdited &&
      !window.confirm(
        'Extracting again will replace your edited text. Continue?'
      )
    ) {
      return
    }

    resetOCR()

    const controller = new AbortController()

    ocrRequestRef.current = controller

    setError('')
    setExtracting(true)
    setOcrStatus('Preparing OCR engine...')

    try {
      const result = await extractTextFromImage(
        selectedFile,

        ({ status, progress }) => {
          if (
            ocrRequestRef.current === controller &&
            !controller.signal.aborted
          ) {
            setOcrStatus(status)

            setOcrProgress(
              Math.max(0, Math.min(100, progress))
            )
          }
        },

        controller.signal
      )

      if (
        ocrRequestRef.current === controller &&
        !controller.signal.aborted
      ) {
        setOriginalText(result.text)
        setExtractedText(result.text)
        setConfidence(result.confidence)
        setOcrProgress(100)
        setOcrStatus('Text extraction completed')
        setOcrCompleted(true)
      }

    } catch (err) {
      if (
        ocrRequestRef.current === controller &&
        !controller.signal.aborted
      ) {
        setError(
          err instanceof Error
            ? err.message
            : 'OCR extraction failed. Please try again.'
        )

        setOcrStatus('Text extraction failed')
      }

    } finally {
      if (ocrRequestRef.current === controller) {
        ocrRequestRef.current = null
        setExtracting(false)
      }
    }
  }

  // Edit text and invalidate outdated analysis

  function handleTextChange(event) {
    copyRequestRef.current += 1

    resetAnalysis()

    setExtractedText(event.target.value)
    setCopyStatus('')
  }

  // Restore original OCR output

  function restoreOriginalText() {
    copyRequestRef.current += 1

    resetAnalysis()

    setExtractedText(originalText)
    setCopyStatus('')
  }

  // Copy reviewed text

  async function copyExtractedText() {
    if (!hasText) return

    const requestId = ++copyRequestRef.current

    setCopyStatus('')

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable')
      }

      await navigator.clipboard.writeText(extractedText)

      if (copyRequestRef.current === requestId) {
        setCopyStatus('Text copied successfully.')
      }

    } catch {
      if (copyRequestRef.current === requestId) {
        setCopyStatus(
          'Unable to copy automatically. Select the text and press Ctrl+C.'
        )
      }
    }
  }

  // Live scam analysis

  async function handleAnalyzeText() {
    if (!canAnalyze || analysisRequestRef.current) {
      return
    }

    const reviewedText = extractedText.trim()

    resetAnalysis()

    const controller = new AbortController()

    analysisRequestRef.current = controller

    setAnalyzing(true)

    try {
      const result = await analyzeMessage(
        reviewedText,
        controller.signal
      )

      if (
        analysisRequestRef.current === controller &&
        !controller.signal.aborted
      ) {
        setAnalysisResult(result)
      }

    } catch (err) {
      if (
        analysisRequestRef.current === controller &&
        !controller.signal.aborted &&
        err?.name !== 'AbortError'
      ) {
        setAnalysisError(
          err instanceof TypeError
            ? 'Unable to connect to the FraudFrame backend. Make sure the backend server is running.'
            : err instanceof Error
              ? err.message
              : 'Analysis failed. Please try again.'
        )
      }

    } finally {
      if (analysisRequestRef.current === controller) {
        analysisRequestRef.current = null
        setAnalyzing(false)
      }
    }
  }

  return (
    <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

      {/* Upload workspace */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
            <ImagePlus size={24} />
          </div>

          <div>
            <h3 className="text-xl font-semibold text-white">
              Upload Screenshot
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Investigate suspicious messages from images.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          aria-label="Choose screenshot image"
          className="hidden"
        />

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mt-6 flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            dragging
              ? 'border-teal-400 bg-teal-500/10'
              : 'border-slate-700 bg-[#080f1d]'
          }`}
        >
          {validating ? (
            <>
              <LoaderCircle
                size={40}
                className="animate-spin text-teal-400"
              />

              <p className="mt-4 text-sm text-slate-300">
                Validating image...
              </p>
            </>
          ) : previewURL ? (
            <>
              <img
                src={previewURL}
                alt="Selected screenshot preview"
                className="max-h-[350px] w-full rounded-xl object-contain"
              />

              <div className="mt-4 flex items-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 size={18} />
                Image ready for OCR
              </div>
            </>
          ) : (
            <>
              <div className="rounded-full bg-teal-500/10 p-5 text-teal-400">
                <UploadCloud size={40} />
              </div>

              <h4 className="mt-4 font-semibold text-white">
                Drag and drop your screenshot
              </h4>

              <p className="mt-2 text-sm text-slate-400">
                or select an image from your device
              </p>
            </>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-500"
          >
            {selectedFile ? 'Change Image' : 'Choose Image'}
          </button>

          <p className="mt-4 text-xs text-slate-500">
            PNG, JPEG, WebP — Maximum 5 MB
          </p>
        </div>

        {/* Image information */}

        {selectedFile && dimensions && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

            <div className="flex items-center gap-3">
              <FileImage
                size={24}
                className="shrink-0 text-teal-400"
              />

              <div className="min-w-0">
                <p className="break-all text-sm font-medium text-white">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {formatFileSize(selectedFile.size)}
                  {' · '}
                  {dimensions.width} × {dimensions.height} px
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              File type: {selectedFile.type}
            </p>
          </div>
        )}

        {/* Upload or OCR errors */}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <TriangleAlert
              size={20}
              className="shrink-0"
            />

            <p>{error}</p>
          </div>
        )}

        {/* OCR buttons */}

        <div className="mt-5 flex gap-3">

          <button
            type="button"
            onClick={handleExtractText}
            disabled={!selectedFile || validating || extracting}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {extracting ? (
              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Extracting...
              </>
            ) : (
              <>
                <ScanText size={20} />
                {ocrCompleted ? 'Extract Again' : 'Extract Text'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={clearImage}
            disabled={!selectedFile && !error && !validating}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={18} />
            Clear
          </button>
        </div>

        {/* OCR progress */}

        {extracting && (
          <div className="mt-5 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-teal-400">
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                OCR Processing
              </div>

              <span className="text-sm font-semibold text-teal-400">
                {ocrProgress}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Current OCR stage progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={ocrProgress}
              className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800"
            >
              <div
                className="h-full rounded-full bg-teal-500 transition-all duration-300"
                style={{ width: `${ocrProgress}%` }}
              />
            </div>

            <p
              role="status"
              className="mt-3 text-xs capitalize text-slate-400"
            >
              {ocrStatus}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Progress refers to the current OCR stage.
              The first extraction may require downloading
              language data.
            </p>

            <button
              type="button"
              onClick={cancelExtraction}
              className="mt-4 flex items-center gap-2 text-sm text-red-400 hover:text-red-300"
            >
              <XCircle size={17} />
              Cancel Extraction
            </button>
          </div>
        )}

        {/* OCR completion */}

        {ocrCompleted && (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4"
          >
            <CheckCircle2
              size={21}
              className="shrink-0 text-emerald-400"
            />

            <div>
              <p className="text-sm font-medium text-emerald-400">
                Text extracted successfully
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Review and edit the recognized text.
              </p>
            </div>
          </div>
        )}

        {!extracting && !ocrCompleted && ocrStatus && (
          <p
            role="status"
            className="mt-3 text-xs text-slate-400"
          >
            {ocrStatus}
          </p>
        )}

        {/* Privacy information */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-teal-500/10 bg-teal-500/5 p-4">

          <ShieldCheck
            size={20}
            className="shrink-0 text-teal-400"
          />

          <div>
            <p className="text-sm font-medium text-teal-400">
              Privacy-Conscious Processing
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Image preview and OCR processing take place
              in your browser. Screenshots are not uploaded
              to the FraudFrame backend.
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              The OCR engine may download supporting files
              and English language data.
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Only your reviewed text is submitted to the
              backend when you click Analyze Extracted Text.
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Remove passwords, OTPs, banking details and
              unnecessary personal information before analysis.
            </p>
          </div>
        </div>

        {/* Supported investigations */}

        <div className="mt-6 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

          <h4 className="text-sm font-semibold text-slate-300">
            Supported Investigations
          </h4>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">

            {SUPPORTED_INVESTIGATIONS.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs text-slate-400"
              >
                <FileImage
                  size={15}
                  className="shrink-0 text-teal-500"
                />

                {item}
              </div>
            ))}

          </div>
        </div>

      </section>

      {/* Text review and investigation workspace */}

      <div className="min-w-0 space-y-6">

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
              <ScanText size={24} />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-white">
                Extracted Text
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Review and correct OCR output before investigation.
              </p>
            </div>

          </div>

          {/* Original OCR statistics */}

          {ocrCompleted && (
            <div className="mt-5 grid grid-cols-2 gap-3">

              <div className="rounded-xl border border-slate-800 bg-[#080f1d] p-4">
                <p className="text-xs text-slate-400">
                  Original OCR Confidence
                </p>

                <p className="mt-2 text-2xl font-bold text-teal-400">
                  {confidence !== null
                    ? `${confidence.toFixed(1)}%`
                    : 'N/A'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080f1d] p-4">
                <p className="text-xs text-slate-400">
                  Original Characters
                </p>

                <p className="mt-2 text-2xl font-bold text-white">
                  {originalText.length}
                </p>
              </div>

            </div>
          )}

          {/* Text editor */}

          <div className="mt-6 flex items-center justify-between gap-3">

            <label
              htmlFor="extracted-text"
              className="text-sm font-medium text-slate-300"
            >
              Recognized text
            </label>

            {ocrCompleted && (
              <span
                className={`flex items-center gap-1 text-xs ${
                  isEdited
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {isEdited ? (
                  <>
                    <Pencil size={14} />
                    Edited
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} />
                    Original OCR
                  </>
                )}
              </span>
            )}

          </div>

          <textarea
            id="extracted-text"
            rows={10}
            value={extractedText}
            onChange={handleTextChange}
            readOnly={!ocrCompleted || extracting}
            aria-invalid={exceedsLimit}
            aria-describedby="ocr-text-count"
            placeholder={
              extracting
                ? 'Recognizing text from your screenshot...'
                : 'Extracted text will appear here...'
            }
            className={`mt-2 w-full resize-y rounded-xl border bg-[#080f1d] p-4 text-sm leading-relaxed text-white outline-none transition-colors ${
              exceedsLimit
                ? 'border-red-500 focus:border-red-400'
                : 'border-slate-700 focus:border-teal-500'
            }`}
          />

          {/* Character count */}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">

            <p className="text-xs text-slate-500">
              {ocrCompleted
                ? 'You can edit the recognized text.'
                : 'Extract text to enable editing.'}
            </p>

            <p
              id="ocr-text-count"
              className={`text-xs ${
                exceedsLimit
                  ? 'font-semibold text-red-400'
                  : 'text-slate-400'
              }`}
            >
              {textLength}/{MAX_TEXT_LENGTH} characters
            </p>

          </div>

          {exceedsLimit && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3"
            >
              <TriangleAlert
                size={18}
                className="shrink-0 text-red-400"
              />

              <p className="text-xs leading-relaxed text-red-400">
                The text exceeds the analysis limit by{' '}
                {textLength - MAX_TEXT_LENGTH} characters.
                Remove unnecessary content before analysis.
              </p>
            </div>
          )}

          {/* Editor controls */}

          <div className="mt-4 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={restoreOriginalText}
              disabled={!ocrCompleted || !isEdited || extracting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={17} />
              Restore Original
            </button>

            <button
              type="button"
              onClick={copyExtractedText}
              disabled={!ocrCompleted || !hasText || extracting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Copy size={17} />
              Copy Text
            </button>

          </div>

          {copyStatus && (
            <p
              role="status"
              className="mt-3 text-xs text-slate-300"
            >
              {copyStatus}
            </p>
          )}

          {/* Review guidance */}

          {ocrCompleted && (
            <div className="mt-5 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">

              <div className="flex items-center gap-2 text-sm font-medium text-teal-400">
                <Pencil size={17} />
                Review Before Analysis
              </div>

              <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
                <p>1. Correct words that OCR has misread.</p>

                <p>2. Remove unrelated interface text.</p>

                <p>3. Remove personal and sensitive information.</p>

                <p>4. Keep relevant scam warning signs and context.</p>
              </div>

            </div>
          )}

          <p className="mt-3 text-xs text-slate-500">
            OCR may misread blurry images, unusual fonts
            or handwriting.
          </p>

          {ocrCompleted && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">

              <TriangleAlert
                size={18}
                className="shrink-0 text-amber-400"
              />

              <p className="text-xs leading-relaxed text-amber-300">
                OCR confidence refers to the original
                recognition output. Editing text does not
                change this value. It is not scam risk
                or guaranteed recognition accuracy.
              </p>

            </div>
          )}

          {/* Live analysis button */}

          <button
            type="button"
            onClick={handleAnalyzeText}
            disabled={!canAnalyze}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            {analyzing ? (
              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Analyzing Text...
              </>
            ) : (
              <>
                <ScanSearch size={20} />

                {analysisResult
                  ? 'Analyze Again'
                  : 'Analyze Extracted Text'}
              </>
            )}
          </button>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Analysis uses the general message detection engine.
            Only the reviewed text is submitted.
          </p>

          {/* Analysis errors */}

          {analysisError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              <TriangleAlert
                size={20}
                className="shrink-0"
              />

              <p>{analysisError}</p>
            </div>
          )}

        </section>

        {/* Investigation results */}

        {analyzing ? (

          <section
            role="status"
            className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#111c2d] p-8 text-center"
          >
            <LoaderCircle
              size={44}
              className="animate-spin text-teal-400"
            />

            <h3 className="mt-5 text-xl font-semibold text-white">
              Investigating Screenshot Text
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Checking the reviewed text for scam warning signs.
            </p>

            <button
              type="button"
              onClick={resetAnalysis}
              className="mt-5 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel Analysis
            </button>
          </section>

        ) : analysisResult ? (

          <div className="space-y-6">

            {/* Investigation metadata */}

            <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

              <div className="flex items-center gap-2 text-sm font-semibold text-teal-400">
                <CheckCircle2 size={19} />
                Screenshot Investigation Complete
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">

                <div className="rounded-xl bg-[#080f1d] p-3">
                  <p className="text-xs text-slate-500">
                    Analysis Source
                  </p>

                  <p className="mt-1 text-sm font-medium text-white">
                    Reviewed OCR text
                  </p>
                </div>

                <div className="rounded-xl bg-[#080f1d] p-3">
                  <p className="text-xs text-slate-500">
                    Text Status
                  </p>

                  <p className="mt-1 text-sm font-medium text-white">
                    {isEdited ? 'User edited' : 'Original OCR'}
                  </p>
                </div>

                <div className="rounded-xl bg-[#080f1d] p-3">
                  <p className="text-xs text-slate-500">
                    Characters Analyzed
                  </p>

                  <p className="mt-1 text-sm font-medium text-white">
                    {extractedText.trim().length}
                  </p>
                </div>

                <div className="rounded-xl bg-[#080f1d] p-3">
                  <p className="text-xs text-slate-500">
                    Detection Engine
                  </p>

                  <p className="mt-1 text-sm font-medium text-white">
                    General message rules
                  </p>
                </div>

              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                The assessment is based on recognized and
                reviewed text, not visual authenticity or
                independent sender verification.
              </p>

            </section>

            <InvestigationResults
              result={analysisResult}
              isDemo={false}
            />

          </div>

        ) : (

          <section className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#111c2d] p-8 text-center">

            <div className="rounded-full bg-slate-800 p-5">
              {ocrCompleted ? (
                <FileText
                  size={40}
                  className="text-teal-400"
                />
              ) : (
                <ScanSearch
                  size={40}
                  className="text-slate-500"
                />
              )}
            </div>

            <h3 className="mt-5 text-xl font-semibold text-white">
              {!ocrCompleted
                ? 'Awaiting Investigation'
                : !hasText
                  ? 'No Text to Analyze'
                  : exceedsLimit
                    ? 'Text Exceeds Analysis Limit'
                    : 'Text Ready for Investigation'}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              {!ocrCompleted
                ? 'Upload a screenshot and extract its text to prepare a scam risk assessment.'
                : !hasText
                  ? 'Enter relevant text or restore the original OCR output.'
                  : exceedsLimit
                    ? 'Shorten the recognized text before proceeding.'
                    : 'Review your text carefully, then click Analyze Extracted Text to begin the investigation.'}
            </p>

          </section>

        )}

      </div>

    </div>
  )
}

export default ScreenshotScanner
