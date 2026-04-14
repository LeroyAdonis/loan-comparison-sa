// Quick verification of calculations
const banks = [
  { name: 'Capitec', rateMin: 12.9, rateMax: 27.9, initiationFee: 0 },
  { name: 'African Bank', rateMin: 15.0, rateMax: 24.5, initiationFee: 0 },
  { name: 'Nedbank', rateMin: 13.5, rateMax: 26.5, initiationFee: 1140 },
  { name: 'FNB', rateMin: 13.0, rateMax: 28.0, initiationFee: 1050 },
  { name: 'Standard Bank', rateMin: 14.0, rateMax: 27.0, initiationFee: 1140 },
  { name: 'Discovery Bank', rateMin: 14.5, rateMax: 25.5, initiationFee: 0 },
];

function calculateMonthlyRepayment(principal, annualRate, months) {
  const monthlyRate = annualRate / 100 / 12;
  if (monthlyRate === 0) return principal / months;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
}

const loanAmount = 50000;
const loanTerm = 24;

console.log(`Loan: R${loanAmount.toLocaleString()} over ${loanTerm} months\n`);
console.log('Bank Results:');
console.log('='.repeat(80));

banks.forEach(bank => {
  const rate = (bank.rateMin + bank.rateMax) / 2;
  const monthly = calculateMonthlyRepayment(loanAmount, rate, loanTerm);
  const total = monthly * loanTerm + bank.initiationFee;
  const interest = total - loanAmount;
  
  console.log(`${bank.name}:`);
  console.log(`  Rate: ${bank.rateMin}% - ${bank.rateMax}% (using ${rate.toFixed(1)}%)`);
  console.log(`  Monthly: R${monthly.toFixed(2)}`);
  console.log(`  Total: R${total.toFixed(2)}`);
  console.log(`  Interest: R${interest.toFixed(2)}`);
  console.log(`  Init Fee: R${bank.initiationFee}`);
  console.log('');
});

const rates = banks.map(b => (b.rateMin + b.rateMax) / 2);
console.log(`Best rate: ${Math.min(...rates).toFixed(1)}% (FNB)`);
