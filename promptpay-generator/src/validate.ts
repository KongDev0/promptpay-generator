/** ตรวจ checksum เลขบัตรประชาชน 13 หลัก */
function isValidThaiNationalId(id: string): boolean {
  if (!/^\d{13}$/.test(id)) return false
  let sum = 0
  for (let i = 0; i < 12; i++) sum += Number(id[i]) * (13 - i)
  return (11 - (sum % 11)) % 10 === Number(id[12])
}

export type ParsedTarget =
  | { ok: true; target: string; kind: string }
  | { ok: false; message: string }

export function parseTarget(raw: string): ParsedTarget {
  // ตัดช่องว่าง ขีด วงเล็บ ออก และรองรับรูปแบบ +66
  let digits = raw.replace(/[\s\-()]/g, '')
  if (digits.startsWith('+66')) digits = '0' + digits.slice(3)
  else if (digits.startsWith('66') && digits.length === 11) digits = '0' + digits.slice(2)

  if (!/^\d+$/.test(digits)) return { ok: false, message: 'กรอกได้เฉพาะตัวเลขเท่านั้น' }

  if (digits.length === 10) {
    if (!/^0[689]\d{8}$/.test(digits))
      return { ok: false, message: 'เบอร์โทรต้องมี 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09' }
    return { ok: true, target: digits, kind: 'เบอร์โทรศัพท์' }
  }
  if (digits.length === 13) {
    if (!isValidThaiNationalId(digits))
      return { ok: false, message: 'เลขบัตรประชาชนไม่ถูกต้อง (ตรวจสอบเลขอีกครั้ง)' }
    return { ok: true, target: digits, kind: 'เลขบัตรประชาชน' }
  }
  return { ok: false, message: 'ต้องเป็นเบอร์โทร 10 หลัก หรือเลขบัตรประชาชน 13 หลัก' }
}

export type ParsedAmount = { ok: true; amount?: number } | { ok: false; message: string }

export function parseAmount(raw: string): ParsedAmount {
  const text = raw.replace(/,/g, '').trim()
  if (text === '') return { ok: true }
  if (!/^\d+(\.\d{1,2})?$/.test(text))
    return { ok: false, message: 'ยอดเงินต้องเป็นตัวเลข ทศนิยมไม่เกิน 2 ตำแหน่ง' }
  const amount = Number(text)
  if (amount <= 0) return { ok: false, message: 'ยอดเงินต้องมากกว่า 0' }
  if (amount > 9_999_999.99) return { ok: false, message: 'ยอดเงินสูงเกินกำหนด' }
  return { ok: true, amount }
}