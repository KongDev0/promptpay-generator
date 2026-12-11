import { useState, type SubmitEvent } from 'react'
import generatePayload from 'promptpay-qr'
import QRCode from 'qrcode'
import { parseAmount, parseTarget } from './validate'

export default function App() {
  const [target, setTarget] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [qr, setQr] = useState('')
  // const [payload, setPayload] = useState('')
  const [info, setInfo] = useState('')

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setQr('')

    const t = parseTarget(target)
    if (!t.ok) return setError(t.message)

    const a = parseAmount(amount)
    if (!a.ok) return setError(a.message)

    try {
      const text = generatePayload(t.target, a.amount ? { amount: a.amount } : {})
      const img = await QRCode.toDataURL(text, { margin: 2, width: 640 })

      // setPayload(text)
      setQr(img)
      setInfo(
        a.amount
          ? `${t.kind} ${t.target} / ${a.amount.toFixed(2)} บาท`
          : `${t.kind} ${t.target} / ไม่ระบุยอด`,
      )
    } catch {
      setError('สร้าง QR ไม่ได้ ลองใหม่อีกครั้ง')
    }
  }

  return (
    <main className="card">
      <h1>สร้าง QR พร้อมเพย์</h1>

      <form onSubmit={submit} noValidate>
        <label htmlFor="target">เบอร์โทร / เลขบัตรประชาชน</label>
        <input
          id="target"
          inputMode="numeric"
          placeholder="0812345678"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />

        <label htmlFor="amount">ยอดเงิน (บาท)</label>
        <input
          id="amount"
          inputMode="decimal"
          placeholder="ไม่ใส่ก็ได้ ให้คนโอนกรอกเอง"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {error && <p className="error">{error}</p>}
        <button type="submit">สร้าง QR</button>
      </form>

      {qr && (
        <section id="result">
          <img id="qr" src={qr} alt="QR พร้อมเพย์" width={320} height={320} />
          <p className="summary">{info}</p>
        </section>
      )}
    </main>
  )
}