// Dari mobile utils/shareLot.ts, tanpa Capacitor.
export interface ShareContent {
  title: string
  text: string
  url?: string
}

export type ShareResult = 'shared' | 'cancelled' | 'copied' | 'failed'

/** Tautan publik ke satu kavling di denah. */
export function lotShareUrl(lotId: number | string): string {
  return `${window.location.origin}/siteplan?kavling=${encodeURIComponent(String(lotId))}`
}

export interface LotShareInput {
  id?: number | string
  name: string
  block?: string
  /** Ukuran atau dimensi, sudah berbentuk teks. */
  details?: string
  /** Harga berformat. Isi hanya untuk kaveling yang masih tersedia. */
  price?: string
  status: string
}

/** Isi yang dikirim ke luar: hanya data publik, tanpa pembeli dan kesepakatan. */
export function lotShareContent({ id, name, block, details, price, status }: LotShareInput): ShareContent {
  return {
    title: `${name} PoliLand Kairagi`,
    text: [
      `${block ? `${name}, ${block}` : name} di PoliLand Kairagi`,
      details,
      price ? `Harga ${price}` : '',
      `Status: ${status}`,
    ].filter(Boolean).join('\n'),
    url: (id && lotShareUrl(id)) || undefined,
  }
}

/** Teks yang disalin: isi pesan, diikuti tautan bila ada. */
export function shareAsPlainText({ text, url }: ShareContent): string {
  return url ? `${text}\n${url}` : text
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    // Browser lama dan halaman non-HTTPS menolak Clipboard API.
    const area = document.createElement('textarea')
    area.value = value
    area.readOnly = true
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const copied = document.execCommand('copy')
    area.remove()
    return copied
  }
}

/** Lembar bagikan bawaan HP bila ada; selain itu salin teksnya. */
export async function shareContent(content: ShareContent): Promise<ShareResult> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(content)
      return 'shared'
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') return 'cancelled'
    }
  }
  return (await copyText(shareAsPlainText(content))) ? 'copied' : 'failed'
}
