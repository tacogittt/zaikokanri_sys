export const ORDER_STATUS_LABEL: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '保留中', variant: 'secondary' },
  confirmed: { label: '確認済', variant: 'default' },
  shipped: { label: '発送済', variant: 'outline' },
  completed: { label: '完了', variant: 'default' },
  cancelled: { label: 'キャンセル', variant: 'destructive' },
}
