// 房贷核心计算逻辑的独立单元测试

// 1. 从 js/app.js 中复现的纯数学公式
const computeLoanDetails = (calc) => {
  if (!calc) return null;
  const P = Number(calc.loanAmount) || 0;
  const R = (Number(calc.interestRate) || 0) / 100 / 12; // 月利率
  const N = (Number(calc.loanTermYears) || 30) * 12;    // 总还款期数 (月)

  if (P <= 0 || R <= 0 || N <= 0) {
    return {
      monthlyPayment: 0,
      firstMonthInterest: 0,
      totalInterest: 0,
      totalRepayment: 0,
      averageMonthlyInterest: 0,
      monthlyDecrease: 0,
      yearlySchedule: []
    };
  }

  const schedule = [];

  if (calc.repaymentType === 'equal_interest') {
    // 等额本息
    const pow = Math.pow(1 + R, N);
    const monthlyPayment = P * R * pow / (pow - 1);

    let remainingBalance = P;
    let totalInterest = 0;

    for (let m = 1; m <= N; m++) {
      const interest = remainingBalance * R;
      const principal = monthlyPayment - interest;
      remainingBalance = Math.max(0, remainingBalance - principal);
      totalInterest += interest;

      schedule.push({
        month: m,
        payment: monthlyPayment,
        principal: principal,
        interest: interest,
        remainingBalance: remainingBalance
      });
    }

    const totalRepayment = monthlyPayment * N;
    const averageMonthlyInterest = totalInterest / N;

    return {
      monthlyPayment: monthlyPayment,
      firstMonthInterest: P * R,
      totalInterest: totalInterest,
      totalRepayment: totalRepayment,
      averageMonthlyInterest: averageMonthlyInterest,
      monthlyDecrease: 0,
      yearlySchedule: getYearlyAmortization(schedule)
    };
  } else {
    // 等额本金
    const monthlyPrincipal = P / N;
    let remainingBalance = P;
    let totalInterest = 0;

    const firstMonthPayment = monthlyPrincipal + P * R;
    const firstMonthInterest = P * R;
    const monthlyDecrease = monthlyPrincipal * R;

    for (let m = 1; m <= N; m++) {
      const interest = remainingBalance * R;
      const payment = monthlyPrincipal + interest;
      remainingBalance = Math.max(0, remainingBalance - monthlyPrincipal);
      totalInterest += interest;

      schedule.push({
        month: m,
        payment: payment,
        principal: monthlyPrincipal,
        interest: interest,
        remainingBalance: remainingBalance
      });
    }

    const totalRepayment = P + totalInterest;
    const averageMonthlyInterest = totalInterest / N;

    return {
      monthlyPayment: firstMonthPayment, // 展现最高月供压力
      firstMonthInterest: firstMonthInterest,
      totalInterest: totalInterest,
      totalRepayment: totalRepayment,
      averageMonthlyInterest: averageMonthlyInterest,
      monthlyDecrease: monthlyDecrease,
      yearlySchedule: getYearlyAmortization(schedule)
    };
  }
};

const getYearlyAmortization = (schedule) => {
  const yearly = [];
  let currentYear = 1;
  let yearPayment = 0;
  let yearPrincipal = 0;
  let yearInterest = 0;

  schedule.forEach((m) => {
    yearPayment += m.payment;
    yearPrincipal += m.principal;
    yearInterest += m.interest;

    if (m.month % 12 === 0 || m.month === schedule.length) {
      yearly.push({
        year: currentYear,
        payment: yearPayment,
        principal: yearPrincipal,
        interest: yearInterest,
        remainingBalance: Math.round(m.remainingBalance)
      });
      currentYear++;
      yearPayment = 0;
      yearPrincipal = 0;
      yearInterest = 0;
    }
  });

  return yearly;
};

// 2. 测试运行程序
function runTests() {
  console.log("=========================================");
  console.log("运行房贷核心数学计算单元测试...");
  console.log("=========================================");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  // --- 测试案例 1：等额本息 (100万，30年，年利率 3.0%) ---
  const calc1 = {
    loanAmount: 1000000,
    loanTermYears: 30,
    interestRate: 3.0,
    repaymentType: 'equal_interest'
  };
  const res1 = computeLoanDetails(calc1);

  // 100万，30年，利率3%的等额本息月供应为 4216.04 元左右
  assert(Math.round(res1.monthlyPayment) === 4216, `等额本息月供应为 4216 元，计算结果: ${Math.round(res1.monthlyPayment)}`);
  // 累计利息应为约 517,776 元
  assert(Math.abs(Math.round(res1.totalInterest) - 517776) <= 2, `等额本息总利息应为 517776 元，计算结果: ${Math.round(res1.totalInterest)}`);
  // 总还款应为 1517776 元左右
  assert(Math.abs(Math.round(res1.totalRepayment) - 1517776) <= 2, `等额本息总还款应为 1517776 元，计算结果: ${Math.round(res1.totalRepayment)}`);
  // 年摊销明细应恰好有 30 个自然年
  assert(res1.yearlySchedule.length === 30, `年度摊销明细长度应为 30 年，实际长度: ${res1.yearlySchedule.length}`);
  // 最后一年的剩余本金应该为 0
  assert(res1.yearlySchedule[29].remainingBalance === 0, `最后一年的剩余本金应该为 0，实际结果: ${res1.yearlySchedule[29].remainingBalance}`);

  // --- 测试案例 2：等额本金 (100万，30年，年利率 3.0%) ---
  const calc2 = {
    loanAmount: 1000000,
    loanTermYears: 30,
    interestRate: 3.0,
    repaymentType: 'equal_principal'
  };
  const res2 = computeLoanDetails(calc2);

  // 等额本金首月月供 (最高月供)：本金 2777.78 + 首月利息 2500 = 5277.78 元
  assert(Math.round(res2.monthlyPayment) === 5278, `等额本金首月月供应为 5278 元，计算结果: ${Math.round(res2.monthlyPayment)}`);
  // 每月递减金额：每月本金 2777.78 * 月利率 (3.0% / 12) = 6.94 元
  assert(res2.monthlyDecrease.toFixed(2) === "6.94", `等额本金每月递减金额应为 6.94 元，计算结果: ${res2.monthlyDecrease.toFixed(2)}`);
  // 等额本金累计总利息：P * R * (N + 1) / 2 = 1,000,000 * 0.0025 * 361 / 2 = 451,250 元
  assert(Math.round(res2.totalInterest) === 451250, `等额本金总利息应为 451250 元，计算结果: ${Math.round(res2.totalInterest)}`);
  // 最后一年的剩余本金应该为 0
  assert(res2.yearlySchedule[29].remainingBalance === 0, `等额本金最后一年的剩余本金应该为 0，实际结果: ${res2.yearlySchedule[29].remainingBalance}`);

  console.log("=========================================");
  console.log(`测试完成。成功: ${passed} | 失败: ${failed}`);
  console.log("=========================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
