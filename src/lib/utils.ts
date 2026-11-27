export const formatAmount = (amount: number) =>
  `₵${amount.toFixed(2)}`

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })

export const formatShortDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })

export const generateReference = (prefix: string) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const rand = Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('')
  return `${prefix}-${rand}`
}

export const statusColors: Record<string, string> = {
  pending:    'bg-amber-100 text-amber-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  ready:      'bg-green-100 text-green-700',
  completed:  'bg-slate-100 text-slate-600',
  cancelled:  'bg-red-100 text-red-600',
  received:   'bg-amber-100 text-amber-700',
  partial:    'bg-purple-100 text-purple-700',
}

export const statusLabel: Record<string, string> = {
  pending:    'Pending',
  confirmed:  'Confirmed',
  processing: 'Processing',
  ready:      'Ready',
  completed:  'Completed',
  cancelled:  'Cancelled',
  received:   'Received',
  partial:    'Partial',
}

export const EXPENSE_CATEGORIES = [
  'Utilities', 'Supplies', 'Equipment', 'Staff',
  'Rent', 'Marketing', 'Maintenance', 'Other',
]

export const PAYMENT_METHODS = ['Cash', 'Mobile Money', 'Bank Transfer', 'Card']
