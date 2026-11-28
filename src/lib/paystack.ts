declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: {
        key: string
        email: string
        amount: number
        currency?: string
        ref?: string
        metadata?: Record<string, unknown>
        callback: (response: { reference: string }) => void
        onClose: () => void
      }) => { openIframe: () => void }
    }
  }
}

export interface PaystackOptions {
  email: string
  amountGhs: number
  reference: string
  metadata?: Record<string, unknown>
  onSuccess: (paystackRef: string) => void
  onClose?: () => void
}

export function launchPaystack({
  email,
  amountGhs,
  reference,
  metadata,
  onSuccess,
  onClose,
}: PaystackOptions): { ok: true; error?: never } | { ok: false; error: string } {
  const key = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string | undefined
  if (!key || key.includes('your_paystack')) {
    return {
      ok: false,
      error: 'Paystack public key is not configured. Set VITE_PAYSTACK_PUBLIC_KEY in your .env file (or use "Pay Later & Confirm").',
    }
  }

  // Simulated test mode when key is 'demo' or 'test'
  if (key === 'demo' || key === 'test') {
    setTimeout(() => {
      onSuccess(`PAY-DEMO-${Date.now().toString(36).toUpperCase()}`)
    }, 600)
    return { ok: true }
  }

  if (!window.PaystackPop) {
    return {
      ok: false,
      error: 'Paystack checkout script failed to load. Check your internet connection and refresh.',
    }
  }

  const handler = window.PaystackPop.setup({
    key,
    email,
    amount: Math.round(amountGhs * 100), // Paystack expects pesewas
    currency: 'GHS',
    ref: reference,
    metadata,
    callback: (response) => onSuccess(response.reference),
    onClose: () => onClose?.(),
  })
  handler.openIframe()
  return { ok: true }
}
