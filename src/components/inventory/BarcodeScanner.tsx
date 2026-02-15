'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScanLine } from 'lucide-react'

export function BarcodeScanner() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<unknown>(null)

  useEffect(() => {
    if (!open) {
      if (scannerRef.current) {
        const scanner = scannerRef.current as { stop: () => Promise<void> }
        scanner.stop().catch(() => {})
        scannerRef.current = null
      }
      return
    }

    setError(null)

    // Dialogのアニメーション完了を待ってからスキャナーを起動
    const timer = setTimeout(() => {
      import('html5-qrcode').then(({ Html5Qrcode }) => {
        // 利用可能なカメラを取得してから起動（PC/スマホ両対応）
        Html5Qrcode.getCameras()
          .then((cameras) => {
            if (!cameras || cameras.length === 0) {
              setError('カメラが見つかりません。カメラが接続されているか確認してください。')
              return
            }
            const scanner = new Html5Qrcode('barcode-reader')
            scannerRef.current = scanner
            // 最初のカメラを使用（PC: Webカメラ、スマホ: 背面カメラを優先）
            const cameraId = cameras.length > 1
              ? cameras[cameras.length - 1].id  // 複数ある場合は最後（背面カメラが多い）
              : cameras[0].id
            scanner
              .start(
                cameraId,
                { fps: 10, qrbox: { width: 250, height: 150 } },
                (decodedText) => {
                  setResult(decodedText)
                  scanner.stop().catch(() => {})
                },
                undefined
              )
              .catch((err: unknown) => {
                const message = err instanceof Error ? err.message : String(err)
                setError(`カメラの起動に失敗しました: ${message}`)
              })
          })
          .catch((err: unknown) => {
            const message = err instanceof Error ? err.message : String(err)
            setError(`カメラへのアクセスに失敗しました。ブラウザのカメラ許可を確認してください。(${message})`)
          })
      })
    }, 300)

    return () => {
      clearTimeout(timer)
      if (scannerRef.current) {
        const scanner = scannerRef.current as { stop: () => Promise<void> }
        scanner.stop().catch(() => {})
      }
    }
  }, [open])

  return (
    <>
      <Button onClick={() => { setResult(null); setError(null); setOpen(true) }} variant="outline">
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
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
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
