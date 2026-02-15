'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScanLine } from 'lucide-react'

export function BarcodeScanner() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const scannerRef = useRef<unknown>(null)

  useEffect(() => {
    if (!open) {
      // スキャナーを停止
      if (scannerRef.current) {
        const scanner = scannerRef.current as { stop: () => Promise<void> }
        scanner.stop().catch(() => {})
        scannerRef.current = null
      }
      return
    }

    // html5-qrcodeを動的インポート（SSR回避）
    import('html5-qrcode').then(({ Html5Qrcode }) => {
      const scanner = new Html5Qrcode('barcode-reader')
      scannerRef.current = scanner

      scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 150 } },
          (decodedText) => {
            setResult(decodedText)
            scanner.stop().catch(() => {})
          },
          undefined
        )
        .catch((err: unknown) => {
          console.error('スキャナー起動エラー:', err)
        })
    })

    return () => {
      if (scannerRef.current) {
        const scanner = scannerRef.current as { stop: () => Promise<void> }
        scanner.stop().catch(() => {})
      }
    }
  }, [open])

  return (
    <>
      <Button onClick={() => { setResult(null); setOpen(true) }} variant="outline">
        <ScanLine className="mr-2 h-4 w-4" />
        バーコードスキャン
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>バーコードスキャン</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div id="barcode-reader" className="w-full" />
            {result && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm font-medium text-green-800">スキャン結果：</p>
                <p className="text-lg font-mono font-bold text-green-900">{result}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
