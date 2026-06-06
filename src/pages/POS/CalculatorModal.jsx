import { useState, useEffect, useCallback } from 'react'

// ═══════════════════════════════════════════
//  Neumorphic Dark Calculator Modal
//  مبنية على تصميم Neumorphism Soft UI
// ═══════════════════════════════════════════

const fmt = (n) => {
  if (n === '' || n === undefined || n === null) return '0'
  const num = Number(n)
  if (isNaN(num)) return String(n)
  return num.toLocaleString('en-US', { maximumFractionDigits: 10 })
}

export default function CalculatorModal({ onClose }) {
  const [display, setDisplay] = useState('0')
  const [calculation, setCalculation] = useState('')
  const [lastOperator, setLastOperator] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const [memory, setMemory] = useState(0)
  const [copied, setCopied] = useState(false)

  // ── Keyboard support ──
  const handleKeyDown = useCallback((e) => {
    // Prevent POS barcode scanner from interfering
    e.stopPropagation()
    
    if (e.key >= '0' && e.key <= '9') inputDigit(e.key)
    else if (e.key === '.') inputDot()
    else if (e.key === '+') performOperation('+')
    else if (e.key === '-') performOperation('-')
    else if (e.key === '*') performOperation('×')
    else if (e.key === '/') { e.preventDefault(); performOperation('÷') }
    else if (e.key === 'Enter' || e.key === '=') performEquals()
    else if (e.key === 'Escape') onClose()
    else if (e.key === 'Backspace') backspace()
    else if (e.key === 'Delete' || e.key === 'c' || e.key === 'C') clearAll()
  }, [display, calculation, lastOperator, waitingForOperand])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [handleKeyDown])

  // ── Calculator Logic ──
  const inputDigit = (digit) => {
    if (waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1))
    } else {
      setDisplay('0')
    }
  }

  const clearAll = () => {
    setDisplay('0')
    setCalculation('')
    setLastOperator(null)
    setWaitingForOperand(false)
  }

  const calculate = (left, operator, right) => {
    const l = parseFloat(left)
    const r = parseFloat(right)
    switch (operator) {
      case '+': return l + r
      case '-': return l - r
      case '×': return l * r
      case '÷': return r !== 0 ? l / r : 'خطأ'
      default: return r
    }
  }

  const performOperation = (nextOp) => {
    const current = parseFloat(display)

    if (lastOperator && !waitingForOperand) {
      const result = calculate(memory, lastOperator, current)
      if (result === 'خطأ') {
        setDisplay('خطأ')
        setCalculation('')
        setLastOperator(null)
        setWaitingForOperand(true)
        return
      }
      setDisplay(String(result))
      setMemory(result)
      setCalculation(`${result} ${nextOp}`)
    } else {
      setMemory(current)
      setCalculation(`${current} ${nextOp}`)
    }

    setLastOperator(nextOp)
    setWaitingForOperand(true)
  }

  const performEquals = () => {
    const current = parseFloat(display)

    if (lastOperator) {
      const result = calculate(memory, lastOperator, current)
      setCalculation(`${memory} ${lastOperator} ${current} =`)
      setDisplay(result === 'خطأ' ? 'خطأ' : String(result))
      setMemory(0)
      setLastOperator(null)
      setWaitingForOperand(true)
    }
  }

  const toggleSign = () => {
    const num = parseFloat(display)
    setDisplay(String(-num))
  }

  const percentage = () => {
    const num = parseFloat(display)
    setDisplay(String(num / 100))
  }

  const copyResult = () => {
    navigator.clipboard?.writeText(display).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  // ── Button Component ──
  const CalcButton = ({ label, onClick, type = 'num', span = 1 }) => {
    const styles = {
      num: {
        background: 'rgba(25, 26, 30, 0.9)',
        color: '#e2e8f0',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '6px 6px 12px #0E0E0E, -4px -4px 10px rgba(95, 94, 94, 0.15)',
      },
      operator: {
        background: 'rgba(25, 26, 30, 0.9)',
        color: '#38bdf8',
        border: '1px solid rgba(56,189,248,0.15)',
        boxShadow: '6px 6px 12px #0E0E0E, -4px -4px 10px rgba(95, 94, 94, 0.15)',
      },
      clear: {
        background: 'rgba(25, 26, 30, 0.9)',
        color: '#ef4444',
        border: '1px solid rgba(239,68,68,0.15)',
        boxShadow: '6px 6px 12px #0E0E0E, -4px -4px 10px rgba(95, 94, 94, 0.15)',
      },
      equal: {
        background: 'linear-gradient(135deg, #10b981, #059669)',
        color: '#ffffff',
        border: '1px solid rgba(16,185,129,0.3)',
        boxShadow: '0 4px 20px rgba(16,185,129,0.3), 6px 6px 12px #0E0E0E',
      },
      zero: {
        background: 'rgba(25, 26, 30, 0.9)',
        color: '#fbbf24',
        border: '1px solid rgba(251,191,36,0.15)',
        boxShadow: '6px 6px 12px #0E0E0E, -4px -4px 10px rgba(95, 94, 94, 0.15)',
      },
    }

    return (
      <button
        onClick={onClick}
        className="calc-modal-btn transition-all active:scale-95"
        style={{
          ...styles[type],
          gridColumn: span > 1 ? `span ${span}` : undefined,
          borderRadius: '16px',
          fontSize: type === 'equal' ? '24px' : '18px',
          fontWeight: '700',
          fontFamily: "'Nova Round', 'Inter', sans-serif",
          cursor: 'pointer',
          padding: '0',
          height: type === 'equal' ? '100%' : '52px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          letterSpacing: '0.5px',
        }}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center"
         onClick={onClose}
         style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
      
      <div className="calc-modal-container animate-scaleIn"
           onClick={e => e.stopPropagation()}
           style={{
             background: 'linear-gradient(145deg, #1a1b20 0%, #141518 50%, #0f1012 100%)',
             borderRadius: '28px',
             padding: '24px',
             boxShadow: '0 25px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.05)',
             minWidth: '320px',
             maxWidth: '360px',
             width: '90vw',
           }}>

        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div style={{
              width: '32px', height: '32px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px', boxShadow: '0 4px 12px rgba(16,185,129,0.3)'
            }}>
              🧮
            </div>
            <span style={{ color: '#e2e8f0', fontWeight: '700', fontSize: '15px' }}>الحاسبة</span>
          </div>
          <button onClick={onClose}
            className="transition-all hover:bg-white/10 active:scale-90"
            style={{
              width: '32px', height: '32px', borderRadius: '10px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', fontSize: '14px', fontWeight: 'bold'
            }}>
            ✕
          </button>
        </div>

        {/* ── Screen ── */}
        <div style={{
          background: 'rgba(15, 16, 18, 0.95)',
          borderRadius: '20px',
          padding: '16px 20px',
          marginBottom: '16px',
          boxShadow: 'inset 2px 2px 6px #0a0a0a, inset -2px -2px 6px rgba(95,94,94,0.12)',
          border: '1px solid rgba(255,255,255,0.04)',
          minHeight: '90px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'flex-end',
        }}>
          {/* Calculation expression */}
          <div style={{
            color: 'rgba(148,163,184,0.7)',
            fontSize: '12px',
            marginBottom: '4px',
            direction: 'ltr',
            textAlign: 'right',
            width: '100%',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
          }}>
            {calculation || '\u00A0'}
          </div>

          {/* Result display */}
          <div 
            onClick={copyResult}
            style={{
              color: display === 'خطأ' ? '#ef4444' : '#fbbf24',
              fontSize: display.length > 12 ? '22px' : display.length > 8 ? '28px' : '36px',
              fontWeight: '800',
              fontFamily: "'Nova Round', 'Inter', monospace",
              direction: 'ltr',
              textAlign: 'right',
              width: '100%',
              cursor: 'copy',
              transition: 'font-size 0.2s ease',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}>
            {fmt(display)}
          </div>

          {/* Copy indicator */}
          {copied && (
            <div style={{
              color: '#10b981', fontSize: '10px', marginTop: '2px',
              animation: 'fadeIn 0.3s ease'
            }}>
              ✓ تم النسخ
            </div>
          )}
        </div>

        {/* ── Numpad Grid ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridTemplateRows: 'repeat(5, 1fr)',
          gap: '10px',
        }}>
          {/* Row 1 */}
          <CalcButton label="C" onClick={clearAll} type="clear" />
          <CalcButton label="±" onClick={toggleSign} type="operator" />
          <CalcButton label="%" onClick={percentage} type="operator" />
          <CalcButton label="÷" onClick={() => performOperation('÷')} type="operator" />

          {/* Row 2 */}
          <CalcButton label="7" onClick={() => inputDigit('7')} />
          <CalcButton label="8" onClick={() => inputDigit('8')} />
          <CalcButton label="9" onClick={() => inputDigit('9')} />
          <CalcButton label="×" onClick={() => performOperation('×')} type="operator" />

          {/* Row 3 */}
          <CalcButton label="4" onClick={() => inputDigit('4')} />
          <CalcButton label="5" onClick={() => inputDigit('5')} />
          <CalcButton label="6" onClick={() => inputDigit('6')} />
          <CalcButton label="-" onClick={() => performOperation('-')} type="operator" />

          {/* Row 4 */}
          <CalcButton label="1" onClick={() => inputDigit('1')} />
          <CalcButton label="2" onClick={() => inputDigit('2')} />
          <CalcButton label="3" onClick={() => inputDigit('3')} />
          <CalcButton label="+" onClick={() => performOperation('+')} type="operator" />

          {/* Row 5 */}
          <CalcButton label="0" onClick={() => inputDigit('0')} type="zero" span={2} />
          <CalcButton label="." onClick={inputDot} />
          <CalcButton label="=" onClick={performEquals} type="equal" />
        </div>

        {/* ── Keyboard hint ── */}
        <div style={{
          textAlign: 'center',
          marginTop: '12px',
          color: 'rgba(148,163,184,0.35)',
          fontSize: '10px',
        }}>
          ⌨️ يمكنك استخدام لوحة المفاتيح • اضغط على النتيجة للنسخ
        </div>
      </div>

      {/* ── Scoped styles ── */}
      <style>{`
        .calc-modal-container {
          animation: calcModalIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes calcModalIn {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        .calc-modal-btn:hover {
          filter: brightness(1.15);
          transform: translateY(-1px);
        }
        .calc-modal-btn:active {
          box-shadow: inset 2px 2px 4px #0a0a0a, inset -2px -2px 4px rgba(60,60,60,0.15) !important;
          transform: scale(0.95) !important;
          filter: brightness(0.9);
        }
      `}</style>
    </div>
  )
}
