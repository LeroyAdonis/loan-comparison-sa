import { useState, useMemo } from 'react'

// Bank data with representative rate ranges
const banks = [
  { name: 'Capitec', rateMin: 12.9, rateMax: 27.9, initiationFee: 0 },
  { name: 'African Bank', rateMin: 15.0, rateMax: 24.5, initiationFee: 0 },
  { name: 'Nedbank', rateMin: 13.5, rateMax: 26.5, initiationFee: 1140 },
  { name: 'FNB', rateMin: 13.0, rateMax: 28.0, initiationFee: 1050 },
  { name: 'Standard Bank', rateMin: 14.0, rateMax: 27.0, initiationFee: 1140 },
  { name: 'Discovery Bank', rateMin: 14.5, rateMax: 25.5, initiationFee: 0 },
]

const loanTerms = [6, 12, 24, 36, 48, 60]

// Calculate monthly repayment using amortization formula
function calculateMonthlyRepayment(principal: number, annualRate: number, months: number): number {
  const monthlyRate = annualRate / 100 / 12
  if (monthlyRate === 0) return principal / months
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
}

// Format currency in ZAR
function formatZAR(amount: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace('ZAR', 'R')
}

interface BankResult {
  name: string
  rate: number
  rateMin: number
  rateMax: number
  monthlyRepayment: number
  totalRepayment: number
  totalInterest: number
  initiationFee: number
}

function App() {
  const [loanAmount, setLoanAmount] = useState(50000)
  const [loanTerm, setLoanTerm] = useState(24)

  const results = useMemo<BankResult[]>(() => {
    return banks.map(bank => {
      // Use midpoint rate for calculations
      const rate = (bank.rateMin + bank.rateMax) / 2
      const monthlyRepayment = calculateMonthlyRepayment(loanAmount, rate, loanTerm)
      const totalRepayment = monthlyRepayment * loanTerm + bank.initiationFee
      const totalInterest = totalRepayment - loanAmount

      return {
        name: bank.name,
        rate,
        rateMin: bank.rateMin,
        rateMax: bank.rateMax,
        monthlyRepayment,
        totalRepayment,
        totalInterest,
        initiationFee: bank.initiationFee,
      }
    })
  }, [loanAmount, loanTerm])

  // Find best rate and lowest total cost
  const bestRate = Math.min(...results.map(r => r.rate))
  const lowestTotalCost = Math.min(...results.map(r => r.totalRepayment))

  const totalInterestPaid = results.reduce((sum, r) => sum + r.totalInterest, 0) / results.length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#1e3a5f] text-white py-6 px-4 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold">Loan Comparison Calculator SA</h1>
          <p className="text-blue-200 mt-1 text-sm md:text-base">Compare personal loan rates from major South African banks</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Input Section */}
        <section className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-[#1e3a5f] mb-6">Enter Your Loan Details</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Loan Amount Slider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Amount
              </label>
              <div className="text-3xl font-bold text-[#1e3a5f] mb-3">
                {formatZAR(loanAmount)}
              </div>
              <input
                type="range"
                min="1000"
                max="500000"
                step="1000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#f59e0b]"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>R1,000</span>
                <span>R500,000</span>
              </div>
            </div>

            {/* Loan Term Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Term (months)
              </label>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {loanTerms.map(term => (
                  <button
                    key={term}
                    onClick={() => setLoanTerm(term)}
                    className={`py-3 px-4 rounded-lg font-semibold transition-all ${
                      loanTerm === term
                        ? 'bg-[#f59e0b] text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Results Summary */}
        <section className="bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8a] rounded-xl shadow-md p-6 mb-8 text-white">
          <h2 className="text-lg font-semibold mb-4">Quick Summary</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <div className="text-blue-200 text-sm">Average Interest Paid</div>
              <div className="text-2xl font-bold">{formatZAR(totalInterestPaid)}</div>
            </div>
            <div>
              <div className="text-blue-200 text-sm">Best Available Rate</div>
              <div className="text-2xl font-bold">{bestRate.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-blue-200 text-sm">You Could Save</div>
              <div className="text-2xl font-bold text-[#10b981]">
                {formatZAR(Math.max(...results.map(r => r.totalRepayment)) - lowestTotalCost)}
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Bank</th>
                  <th className="text-right py-4 px-4 font-semibold text-gray-700">Interest Rate</th>
                  <th className="text-right py-4 px-4 font-semibold text-gray-700">Monthly Payment</th>
                  <th className="text-right py-4 px-4 font-semibold text-gray-700">Total Repayment</th>
                  <th className="text-right py-4 px-4 font-semibold text-gray-700">Total Interest</th>
                  <th className="text-right py-4 px-4 font-semibold text-gray-700">Initiation Fee</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => {
                  const isBestRate = result.rate === bestRate
                  const isLowestCost = result.totalRepayment === lowestTotalCost
                  
                  return (
                    <tr
                      key={result.name}
                      className={`border-b border-gray-100 transition-colors ${
                        isLowestCost ? 'bg-green-50' : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="font-medium text-[#1e3a5f]">{result.name}</div>
                        {isLowestCost && (
                          <span className="inline-block mt-1 text-xs font-semibold text-[#10b981] bg-green-100 px-2 py-0.5 rounded">
                            Lowest Total Cost
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={isBestRate ? 'text-[#10b981] font-bold' : 'text-gray-700'}>
                          {result.rateMin}% - {result.rateMax}%
                        </span>
                        {isBestRate && (
                          <span className="ml-2 text-xs font-semibold text-[#10b981]">★ Best</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right font-medium text-gray-900">
                        {formatZAR(result.monthlyRepayment)}
                      </td>
                      <td className="py-4 px-4 text-right font-medium text-gray-900">
                        {formatZAR(result.totalRepayment)}
                      </td>
                      <td className="py-4 px-4 text-right text-gray-700">
                        {formatZAR(result.totalInterest)}
                      </td>
                      <td className="py-4 px-4 text-right text-gray-600">
                        {result.initiationFee > 0 ? formatZAR(result.initiationFee) : 'None'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Explanation */}
        <section className="mt-8 bg-blue-50 rounded-xl p-6">
          <h3 className="font-semibold text-[#1e3a5f] mb-2">How Calculations Work</h3>
          <ul className="text-sm text-gray-700 space-y-2">
            <li>• <strong>Interest rates</strong> are shown as representative ranges. We use the midpoint for calculations.</li>
            <li>• <strong>Monthly payment</strong> is calculated using standard amortization formula.</li>
            <li>• <strong>Total repayment</strong> = Monthly payment × Term + Initiation fee.</li>
            <li>• <strong>Total interest</strong> = Total repayment - Loan amount.</li>
            <li>• <strong>Best rate</strong> is highlighted in green with a star. <strong>Lowest total cost</strong> is shown with a badge.</li>
          </ul>
          <p className="text-xs text-gray-500 mt-4">
            <strong>Disclaimer:</strong> These are representative rates for comparison purposes. Actual rates depend on your credit score, income, and other factors. Contact banks directly for personalized quotes. Last updated: April 2026.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#1e3a5f] text-white py-6 px-4 mt-12">
        <div className="max-w-6xl mx-auto text-center text-sm text-blue-200">
          <p>© 2026 Loan Comparison Calculator SA. For informational purposes only.</p>
          <p className="mt-1">Compare personal loans from Capitec, African Bank, FNB, Nedbank, Standard Bank, and Discovery Bank.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
