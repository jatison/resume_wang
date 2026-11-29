"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import PrintContent from "@/components/print-content"
import type { ResumeData } from "@/types/resume"

function decodeBase64Utf8(input: string): string {
  const binary = atob(input)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder("utf-8").decode(bytes)
}

function decodeDataParam(data?: string): ResumeData | null {
  if (!data) return null;
  try {
    const json = decodeBase64Utf8(decodeURIComponent(data));
    return JSON.parse(json) as ResumeData;
  } catch {
    return null;
  }
}

function PrintPageContent() {
  const search = useSearchParams()
  const [resumeData, setResumeData] = useState<ResumeData | null>(null)
  const [ready, setReady] = useState(false)
  const auto = String(search.get("auto") ?? '').toLowerCase()
  const autoPrint = auto === '1' || auto === 'true' || auto === 'yes'

  useEffect(() => {
    let cancelled = false
    const apply = (data: ResumeData | null) => {
      if (cancelled) return
      setResumeData(data)
      setReady(true)
    }
    apply(decodeDataParam(search.get("data") || undefined))
    return () => { cancelled = true }
  }, [search])

  if (!ready) return null
  return <PrintContent initialData={resumeData} autoPrint={autoPrint} />
}

export default function PrintPage() {
  return (
    <Suspense fallback={null}>
      <PrintPageContent />
    </Suspense>
  )
}
