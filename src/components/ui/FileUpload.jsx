import { useRef, useState } from 'react'
import { FileText, UploadCloud, X } from 'lucide-react'
import { cn } from '../../lib/cn'

export function FileUpload({
  value,
  onChange,
  accept,
  multiple = false,
  disabled,
  error,
  label = 'Drop files here or click to browse',
  hint = 'Max 10 MB per file',
  className,
}) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const files = value || []

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []).map((file) => ({
      name: file.name,
      size: formatSize(file.size),
      type: file.type,
      previewUrl: file.type?.startsWith('image/') ? URL.createObjectURL(file) : null,
    }))
    const next = multiple ? [...files, ...incoming] : [incoming[0]]
    onChange?.(next)
  }

  function removeFile(index) {
    const next = files.filter((_, i) => i !== index)
    onChange?.(next)
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) inputRef.current?.click()
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          if (!disabled) addFiles(e.dataTransfer.files)
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-edge-strong bg-subtle/50 px-4 py-8 text-center transition-colors',
          'hover:border-primary-400 hover:bg-primary-50/40 dark:hover:bg-primary-500/5',
          dragOver && 'border-primary-500 bg-primary-50/60 dark:bg-primary-500/10',
          error && 'border-danger-400',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-soft text-ink-2">
          <UploadCloud className="size-5" aria-hidden="true" />
        </span>
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-xs text-ink-3">{hint}</span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          addFiles(e.target.files)
          e.target.value = ''
        }}
      />
      {files.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center gap-2.5 rounded-lg border border-edge bg-panel px-3 py-2"
            >
              {file.previewUrl ? (
                <img
                  src={file.previewUrl}
                  alt=""
                  className="size-8 rounded object-cover"
                />
              ) : (
                <span className="flex size-8 items-center justify-center rounded bg-soft text-ink-3">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                <p className="text-xs text-ink-3">{file.size}</p>
              </div>
              {!disabled && (
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => removeFile(index)}
                  className="rounded p-1 text-ink-3 hover:bg-soft hover:text-ink"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function formatSize(bytes) {
  if (!bytes) return 'Unknown size'
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(0)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}