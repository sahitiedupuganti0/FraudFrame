
import { useState, useRef, useEffect } from 'react'

import {
  QrCode,
  UploadCloud,
  ScanSearch,
  ShieldCheck,
  Link,
  Wallet,
  FileText,
  Trash2,
  FileImage,
  TriangleAlert,
  CheckCircle2,
  LoaderCircle,
  Copy,
} from 'lucide-react'

import {
  validateImage,
  formatFileSize,
} from '../services/imageValidation'

import { decodeQRImage } from '../services/qrDecoder'
import { classifyQRPayload } from '../services/qrClassifier'
import { investigateQRPayload } from '../services/qrInvestigation'

import QRClassification from '../components/QRClassification'
import QRInvestigationResults from '../components/QRInvestigationResults'

const supportedTypes = [
  {
    title: 'Website URLs',
    description: 'Suspicious links and phishing websites',
    icon: Link,
  },
  {
    title: 'UPI Payments',
    description: 'Payment requests and recipient details',
    icon: Wallet,
  },
  {
    title: 'Plain Text',
    description: 'Suspicious messages and instructions',
    icon: FileText,
  },
]

function QRScanner() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewURL, setPreviewURL] = useState('')
  const [dimensions, setDimensions] = useState(null)

  const [dragging, setDragging] = useState(false)
  const [validating, setValidating] = useState(false)
  const [error, setError] = useState('')

  const [decoding, setDecoding] = useState(false)
  const [decodedResult, setDecodedResult] = useState(null)
  const [decodeError, setDecodeError] = useState('')
  const [copyStatus, setCopyStatus] = useState('')

  // Investigation state

  const [investigating, setInvestigating] = useState(false)
  const [investigationResult, setInvestigationResult] =
    useState(null)

  const [investigationError, setInvestigationError] =
    useState('')

  const [consent, setConsent] = useState(false)

  // References

  const fileInputRef = useRef(null)
  const previewRef = useRef('')
  const selectionRef = useRef(0)
  const decodeRef = useRef(0)
  const copyRef = useRef(0)
  const investigationRef = useRef(null)

  const classification = decodedResult
    ? classifyQRPayload(decodedResult.payload)
    : null

  const requiresBackend =
    classification?.type === 'url' ||
    classification?.type === 'text'

  const canInvestigate =
    Boolean(classification?.canInvestigate) &&
    !decoding &&
    !validating &&
    !investigating &&
    (!requiresBackend || consent)

  useEffect(() => {
    return () => {
      selectionRef.current += 1
      decodeRef.current += 1
      copyRef.current += 1

      investigationRef.current?.abort()
      investigationRef.current = null

      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current)
        previewRef.current = ''
      }
    }
  }, [])

  // Reset investigation state

  function resetInvestigation() {
    investigationRef.current?.abort()
    investigationRef.current = null

    setInvestigating(false)
    setInvestigationResult(null)
    setInvestigationError('')
  }

  function resetDecoding() {
    decodeRef.current += 1
    copyRef.current += 1

    resetInvestigation()

    setConsent(false)
    setDecoding(false)
    setDecodedResult(null)
    setDecodeError('')
    setCopyStatus('')
  }

  function releasePreview() {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)
      previewRef.current = ''
    }

    setSelectedFile(null)
    setPreviewURL('')
    setDimensions(null)
  }

  function clearImage() {
    selectionRef.current += 1

    resetDecoding()
    releasePreview()

    setError('')
    setDragging(false)
    setValidating(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleFile(file) {
    if (!file) return

    const selectionId = ++selectionRef.current

    resetDecoding()
    releasePreview()

    setError('')
    setValidating(true)

    try {
      const imageDimensions =
        await validateImage(file)

      if (selectionRef.current !== selectionId) {
        return
      }

      const objectURL = URL.createObjectURL(file)

      previewRef.current = objectURL

      setSelectedFile(file)
      setPreviewURL(objectURL)
      setDimensions(imageDimensions)

    } catch (err) {
      if (selectionRef.current === selectionId) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to process the selected image.'
        )
      }

    } finally {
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
        'Please upload exactly one QR image at a time.'
      )

      return
    }

    handleFile(files[0])
  }

  async function handleDecode() {
    if (!selectedFile || validating || decoding) {
      return
    }

    resetDecoding()

    const requestId = ++decodeRef.current

    setDecoding(true)

    try {
      const result =
        await decodeQRImage(selectedFile)

      if (decodeRef.current === requestId) {
        setDecodedResult(result)
      }

    } catch (err) {
      if (decodeRef.current === requestId) {
        setDecodeError(
          err instanceof Error
            ? err.message
            : 'QR decoding failed. Please try again.'
        )
      }

    } finally {
      if (decodeRef.current === requestId) {
        setDecoding(false)
      }
    }
  }

  async function copyPayload() {
    if (!decodedResult) return

    const requestId = ++copyRef.current

    try {
      await navigator.clipboard.writeText(
        decodedResult.payload
      )

      if (copyRef.current === requestId) {
        setCopyStatus('Decoded content copied.')
      }

    } catch {
      if (copyRef.current === requestId) {
        setCopyStatus(
          'Unable to copy automatically. Select the text and copy it manually.'
        )
      }
    }
  }

  // Live QR investigation

  async function handleInvestigate() {
    if (!canInvestigate || !decodedResult) {
      return
    }

    resetInvestigation()

    const controller = new AbortController()

    investigationRef.current = controller

    setInvestigating(true)

    try {
      const result = await investigateQRPayload(
        decodedResult.payload,
        controller.signal
      )

      if (
        investigationRef.current === controller
      ) {
        setInvestigationResult(result)
      }

    } catch (err) {
      if (
        investigationRef.current === controller &&
        err.name !== 'AbortError'
      ) {
        setInvestigationError(
          err instanceof TypeError
            ? 'Unable to connect to the analysis server. Please check that the backend is running.'
            : err.message ||
              'QR investigation failed.'
        )
      }

    } finally {
      if (
        investigationRef.current === controller
      ) {
        setInvestigating(false)
        investigationRef.current = null
      }
    }
  }

  function handleConsentChange(event) {
    const checked = event.target.checked

    setConsent(checked)

    if (!checked) {
      resetInvestigation()
    }
  }

  return (
    <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

      {/* Upload workspace */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
            <QrCode size={24} />
          </div>

          <div>
            <h3 className="text-xl font-semibold text-white">
              Upload QR Code
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Investigate suspicious QR codes before scanning or paying.
            </p>
          </div>

        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          aria-label="Choose QR code image"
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
                Validating QR image...
              </p>
            </>
          ) : previewURL ? (
            <>
              <img
                src={previewURL}
                alt="Selected QR code preview"
                className="max-h-[350px] w-full rounded-xl object-contain"
              />

              <div className="mt-4 flex items-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 size={18} />
                Image ready for decoding
              </div>
            </>
          ) : (
            <>
              <div className="rounded-full bg-teal-500/10 p-5 text-teal-400">
                <UploadCloud size={40} />
              </div>

              <h4 className="mt-4 font-semibold text-white">
                Drag and drop your QR code
              </h4>

              <p className="mt-2 text-sm text-slate-400">
                or select a QR code image from your device
              </p>
            </>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-500"
          >
            {selectedFile
              ? 'Change Image'
              : 'Choose Image'}
          </button>

          <p className="mt-4 text-xs text-slate-500">
            PNG, JPEG, WebP - Maximum 5 MiB
          </p>

        </div>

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
                  {' | '}
                  {dimensions.width} x {dimensions.height} px
                </p>

              </div>

            </div>

            <p className="mt-3 text-xs text-slate-500">
              File type: {selectedFile.type}
            </p>

          </div>

        )}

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

        <div className="mt-5 flex gap-3">

          <button
            type="button"
            onClick={handleDecode}
            disabled={!selectedFile || validating || decoding}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >

            {decoding ? (
              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Decoding...
              </>
            ) : (
              <>
                <QrCode size={20} />

                {decodedResult
                  ? 'Decode Again'
                  : 'Decode QR Code'}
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

        {decodeError && (

          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <TriangleAlert
              size={20}
              className="shrink-0"
            />
            <p>{decodeError}</p>
          </div>

        )}

        {decodedResult && (

          <div
            role="status"
            className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
          >
            <CheckCircle2
              size={20}
              className="shrink-0"
            />
            QR code decoded successfully.
          </div>

        )}

        {/* Privacy information */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-teal-500/10 bg-teal-500/5 p-4">

          <ShieldCheck
            size={20}
            className="shrink-0 text-teal-400"
          />

          <div>

            <p className="text-sm font-medium text-teal-400">
              Safe QR Investigation
            </p>

            <div className="mt-2 space-y-2 text-xs leading-relaxed text-slate-400">

              <p>
                Image validation, preview, decoding and
                classification take place locally in
                your browser.
              </p>

              <p>
                Only decoded URL or message content is
                submitted to the backend after your
                confirmation.
              </p>

              <p>
                UPI payment inspection remains local.
                QR images are not submitted to the
                analysis backend.
              </p>

              <p>
                FraudFrame does not automatically open
                links, launch payment applications or
                initiate transactions.
              </p>

              <p>
                Avoid submitting passwords, OTPs,
                private access links or confidential
                information.
              </p>

            </div>

          </div>

        </div>

        {/* Supported types */}

        <div className="mt-6 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

          <h4 className="text-sm font-semibold text-slate-300">
            Supported Investigation Types
          </h4>

          <div className="mt-4 space-y-4">

            {supportedTypes.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3"
                >

                  <div className="rounded-lg bg-teal-500/10 p-2 text-teal-400">
                    <Icon size={18} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>

                </div>
              )
            })}

          </div>

        </div>

      </section>

      {/* Results workspace */}

      <div className="min-w-0 space-y-6">

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
              <FileText size={24} />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-white">
                Decoded Content
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Inspect the information hidden inside a QR code.
              </p>
            </div>

          </div>

          {decodedResult && (

            <div className="mt-6 grid grid-cols-2 gap-3">

              <div className="rounded-xl border border-slate-800 bg-[#080f1d] p-4">

                <p className="text-xs text-slate-400">
                  QR Version
                </p>

                <p className="mt-2 text-xl font-semibold text-teal-400">
                  {decodedResult.version ?? 'Unknown'}
                </p>

              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080f1d] p-4">

                <p className="text-xs text-slate-400">
                  Content Length
                </p>

                <p className="mt-2 text-xl font-semibold text-teal-400">
                  {decodedResult.characterCount}
                </p>

              </div>

              <div className="col-span-2 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

                <p className="text-xs text-slate-400">
                  Processed Image Resolution
                </p>

                <p className="mt-2 text-sm font-medium text-white">
                  {decodedResult.processedWidth}
                  {' x '}
                  {decodedResult.processedHeight} px
                </p>

              </div>

            </div>

          )}

          <label
            htmlFor="decoded-content"
            className="mt-6 block text-sm font-medium text-slate-300"
          >
            QR Payload
          </label>

          <textarea
            id="decoded-content"
            rows={7}
            value={decodedResult?.payload ?? ''}
            readOnly
            spellCheck={false}
            placeholder="Decoded QR content will appear here..."
            className="mt-2 w-full resize-y rounded-xl border border-slate-700 bg-[#080f1d] p-4 font-mono text-sm text-white outline-none"
          />

          {decodedResult && (

            <>

              <button
                type="button"
                onClick={copyPayload}
                className="mt-3 flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                <Copy size={16} />
                Copy Content
              </button>

              {copyStatus && (
                <p
                  role="status"
                  className="mt-2 text-xs text-slate-400"
                >
                  {copyStatus}
                </p>
              )}

              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

                <TriangleAlert
                  size={18}
                  className="shrink-0 text-amber-400"
                />

                <p className="text-xs leading-relaxed text-amber-300">
                  This is unverified QR content.
                  Do not open links or make payments
                  based only on successful decoding.
                </p>

              </div>

            </>

          )}

          {/* Explicit backend submission consent */}

          {requiresBackend && (

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 bg-[#080f1d] p-4">

              <input
                type="checkbox"
                checked={consent}
                onChange={handleConsentChange}
                className="mt-1 h-4 w-4 shrink-0 accent-teal-500"
              />

              <span className="text-xs leading-relaxed text-slate-300">
                I have reviewed the decoded content
                and agree to submit it to the
                FraudFrame backend for analysis.
                It contains no unnecessary confidential
                information.
              </span>

            </label>

          )}

          {classification?.type === 'upi' && (

            <div className="mt-5 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4 text-xs leading-relaxed text-teal-300">
              UPI investigation runs locally.
              Payment information will not be
              submitted to the analysis backend.
            </div>

          )}

          <button
            type="button"
            onClick={handleInvestigate}
            disabled={!canInvestigate}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >

            {investigating ? (

              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Investigating...
              </>

            ) : (

              <>
                <ScanSearch size={20} />

                {investigationResult
                  ? 'Investigate Again'
                  : 'Investigate QR Code'}
              </>

            )}

          </button>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">

            {classification?.type === 'unsupported'
              ? 'Investigation is unavailable for this payload type.'
              : requiresBackend && !consent
                ? 'Review the content and confirm submission to enable investigation.'
                : 'Investigation does not establish that the QR code or its recipient is trustworthy.'}

          </p>

          {investigationError && (

            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >

              <TriangleAlert
                size={20}
                className="shrink-0"
              />

              <p>{investigationError}</p>

            </div>

          )}

        </section>

        {/* Classification results */}

        {classification && (

          <QRClassification
            classification={classification}
          />

        )}

        {/* Live investigation results */}

        {investigating ? (

          <section className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#111c2d] p-8 text-center">

            <LoaderCircle
              size={44}
              className="animate-spin text-teal-400"
            />

            <h3 className="mt-5 text-xl font-semibold text-white">
              Investigating QR Content
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Examining the decoded information.
            </p>

            <button
              type="button"
              onClick={resetInvestigation}
              className="mt-5 rounded-xl border border-slate-700 px-5 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel Investigation
            </button>

          </section>

        ) : investigationResult ? (

          <QRInvestigationResults
            result={investigationResult}
          />

        ) : (

          <section className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#111c2d] p-8 text-center">

            <div className="rounded-full bg-slate-800 p-5">

              {decoding ? (

                <LoaderCircle
                  size={40}
                  className="animate-spin text-teal-400"
                />

              ) : (

                <ScanSearch
                  size={40}
                  className="text-slate-500"
                />

              )}

            </div>

            <h3 className="mt-5 text-xl font-semibold text-white">

              {decoding
                ? 'Decoding QR Code'
                : classification?.type === 'unsupported'
                  ? 'Unsupported Investigation'
                  : investigationError
                    ? 'Investigation Unavailable'
                    : classification
                      ? 'Ready for Investigation'
                      : selectedFile
                        ? 'Image Ready for Decoding'
                        : 'Awaiting Investigation'}

            </h3>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">

              {decoding
                ? 'Reading the information stored inside your QR code.'
                : classification?.type === 'unsupported'
                  ? classification.description
                  : investigationError
                    ? 'Review the error and try again.'
                    : classification
                      ? 'Review the decoded content and click Investigate QR Code.'
                      : selectedFile
                        ? 'Click Decode QR Code to extract its hidden content.'
                        : 'Upload and decode a QR code to prepare an investigation report.'}

            </p>

          </section>

        )}

      </div>

    </div>
  )
}

export default QRScanner
