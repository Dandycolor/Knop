"use client"

import { useRef, useState } from "react"
import { cx } from "./hooks"
import { I } from "./icons"

/** Image control: pick one of the given images or upload your own (stays in the browser as a data URL). */
export function ImagePicker({
  value,
  onChange,
  options = [],
  maxSizeMB = 10,
  aspect = 1,
}: {
  value: string | null
  onChange: (url: string | null) => void
  options?: string[]
  maxSizeMB?: number
  /** width / height of the thumbnails */
  aspect?: number
}) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState("")
  const [over, setOver] = useState(false)
  const [uploads, setUploads] = useState<string[]>([])
  const all = [...options, ...uploads.filter((u) => !options.includes(u))]

  const read = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) return setError("Not an image")
    if (file.size > maxSizeMB * 1024 * 1024) return setError(`Larger than ${maxSizeMB} MB`)
    setError("")
    const r = new FileReader()
    r.onload = () => {
      const url = String(r.result)
      setUploads((u) => [...u, url])
      onChange(url)
    }
    r.readAsDataURL(file)
  }

  return (
    <div className="kn-images">
      <div
        className={cx("kn-image-grid", over && "is-over")}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          read(e.dataTransfer.files[0])
        }}
      >
        {all.map((src, i) => (
          <button key={i} type="button" aria-label={`Image ${i + 1}`} aria-pressed={src === value} onClick={() => onChange(src === value ? null : src)} className={cx("kn-image", src === value && "is-on")} style={{ aspectRatio: String(aspect) }}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
        <button type="button" className="kn-image is-add" style={{ aspectRatio: String(aspect) }} onClick={() => input.current?.click()} aria-label="Upload image" title="Upload or drop an image">
          {I.upload}
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => (read(e.target.files?.[0]), (e.target.value = ""))} />
      {error && <p className="kn-caption is-error">{error}</p>}
    </div>
  )
}
