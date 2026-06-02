const defaultScenarios = [
  {
    id: 'scenario_1',
    name: '首付 35 万',
    loanCalculator: {
      housePrice: 1950000,
      downPaymentPercent: 18,
      downPaymentAmount: 350000,
      loanAmount: 1600000,
      loanTermYears: 30,
      interestRate: 3.1,
      repaymentType: 'equal_principal',
      autoSync: true
    },
    assets: [
      { id: 'a1', name: '现金', amount: 400000, note: '' },
      { id: 'a2', name: '公积金余额', amount: 360000, note: '' },
      { id: 'a3', name: '应收', amount: 0, note: '黄仪创 34000' },
      { id: 'a4', name: '应收', amount: 0, note: '黄炳富 43000' },
      { id: 'a5', name: '拆迁款', amount: 0, note: '200000' }
    ],
    oneTimeExpenses: [
      { id: 'o1', name: '首付', amount: 350000, note: '房贷160 万' },
      { id: 'o2', name: '契税', amount: 40000, note: '' },
      { id: 'o3', name: '中介费', amount: 20000, note: '' },
      { id: 'o4', name: '封窗', amount: 50000, note: '' },
      { id: 'o5', name: '灯具+马桶圈+纱窗+腻子+窗帘', amount: 11000, note: '' },
      { id: 'o6', name: '沙发', amount: 10000, note: '' },
      { id: 'o7', name: '车贷-剩余 6 期', amount: 12000, note: '' }
    ],
    monthlyIncomes: [
      { id: 'mi1', name: '月工资 1', amount: 5800, note: '' },
      { id: 'mi2', name: '月工资 2', amount: 6500, note: '' },
      { id: 'mi3', name: '公积金 1', amount: 2702, note: '' },
      { id: 'mi4', name: '公积金 2', amount: 2720, note: '' },
      { id: 'mi5', name: '餐补', amount: 900, note: '' }
    ],
    monthlyExpenses: [
      { id: 'me1', name: '月供', amount: 6745, note: '月供利息：4000，利息递减' },
      { id: 'me2', name: '停车费', amount: 600, note: '' },
      { id: 'me3', name: '物业费', amount: 300, note: '' },
      { id: 'me4', name: '生活费', amount: 6000, note: '' },
      { id: 'me5', name: '教育支出', amount: 2100, note: '幼儿园+寒暑假托班' }
    ]
  },
  {
    id: 'scenario_2',
    name: '首付 60 万',
    loanCalculator: {
      housePrice: 2200000,
      downPaymentPercent: 27,
      downPaymentAmount: 600000,
      loanAmount: 1600000,
      loanTermYears: 30,
      interestRate: 3.1,
      repaymentType: 'equal_principal',
      autoSync: true
    },
    assets: [
      { id: 'a1', name: '现金', amount: 400000, note: '' },
      { id: 'a2', name: '公积金余额', amount: 360000, note: '' },
      { id: 'a3', name: '应收', amount: 0, note: '黄仪创 34000' },
      { id: 'a4', name: '应收', amount: 0, note: '黄炳富 43000' },
      { id: 'a5', name: '拆迁款', amount: 0, note: '200000' }
    ],
    oneTimeExpenses: [
      { id: 'o1', name: '首付', amount: 600000, note: '需要先把公积金余额借出' },
      { id: 'o2', name: '契税', amount: 40000, note: '' },
      { id: 'o3', name: '中介费', amount: 20000, note: '' },
      { id: 'o4', name: '封窗', amount: 50000, note: '' },
      { id: 'o5', name: '灯具+马桶圈+纱窗+腻子+窗帘', amount: 11000, note: '' },
      { id: 'o6', name: '沙发', amount: 10000, note: '' },
      { id: 'o7', name: '车贷-剩余 6 期', amount: 12000, note: '' }
    ],
    monthlyIncomes: [
      { id: 'mi1', name: '月工资 1', amount: 5800, note: '' },
      { id: 'mi2', name: '月工资 2', amount: 6500, note: '' },
      { id: 'mi3', name: '公积金 1', amount: 2702, note: '' },
      { id: 'mi4', name: '公积金 2', amount: 2720, note: '' },
      { id: 'mi5', name: '餐补', amount: 900, note: '' }
    ],
    monthlyExpenses: [
      { id: 'me1', name: '月供', amount: 5691, note: '月供利息：3375，利息递减' },
      { id: 'me2', name: '停车费', amount: 600, note: '' },
      { id: 'me3', name: '物业费', amount: 300, note: '' },
      { id: 'me4', name: '生活费', amount: 6000, note: '' },
      { id: 'me5', name: '教育支出', amount: 2100, note: '幼儿园+寒暑假托班' }
    ]
  }
];

const { createApp, ref, computed, watch, onMounted, onUnmounted } = Vue;

// 房贷计算及兼容性补丁方法
const ensureLoanCalculator = (data) => {
  if (!data.loanCalculator) {
    const downPaymentItem = data.oneTimeExpenses.find(item => item.name.includes('首付'));
    const monthlyExpenseItem = data.monthlyExpenses.find(item => item.name.includes('月供'));

    const dpAmount = downPaymentItem ? Number(downPaymentItem.amount) || 400000 : 400000;

    let loanAmount = 1600000;
    if (downPaymentItem && downPaymentItem.note) {
      const match = downPaymentItem.note.match(/房贷\s*(\d+)\s*万/);
      if (match) loanAmount = Number(match[1]) * 10000;
    }

    let isEqualPrincipal = false;
    if (monthlyExpenseItem && monthlyExpenseItem.note && monthlyExpenseItem.note.includes('递减')) {
      isEqualPrincipal = true;
    }

    data.loanCalculator = {
      housePrice: dpAmount + loanAmount,
      downPaymentPercent: Math.max(15, Number(((dpAmount / (dpAmount + loanAmount)) * 100).toFixed(1))) || 30,
      downPaymentAmount: dpAmount,
      loanAmount: loanAmount,
      loanTermYears: 30,
      interestRate: 3.1,
      repaymentType: isEqualPrincipal ? 'equal_principal' : 'equal_interest',
      autoSync: true
    };
  }
};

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

const DataTable = {
  props: {
    title: String,
    items: Array,
    theme: {
      type: Object,
      default: () => ({
        headerBg: 'bg-slate-50',
        border: 'border-slate-200',
        text: 'text-slate-800',
        badgeBg: 'bg-slate-200',
        focus: 'focus:border-indigo-500 focus:ring-indigo-500',
        addBtn: 'hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50'
      })
    }
  },
  emits: ['add', 'remove'],
  setup(props) {
    const total = computed(() => {
      return props.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    });

    const formatMoney = (val) => {
      return Number(val).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
    };

    return { total, formatMoney };
  },
  template: `
    <div :class="['bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col h-full', theme.border]">
      <div :class="[theme.headerBg, 'border-b px-5 py-4 flex justify-between items-center', theme.border]">
        <h2 :class="['text-lg font-bold', theme.text]">{{ title }}</h2>
        <span :class="['text-sm font-semibold px-3 py-1 rounded-full', theme.badgeBg, theme.text]">合计: ¥{{ formatMoney(total) }}</span>
      </div>
      <div class="p-5 flex-1 flex flex-col">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[400px]">
            <thead>
              <tr class="text-sm text-slate-500 border-b border-slate-200">
                <th class="pb-3 font-medium w-1/3">项目名称</th>
                <th class="pb-3 font-medium w-1/4">金额 (¥)</th>
                <th class="pb-3 font-medium w-1/3">备注</th>
                <th class="pb-3 font-medium text-right w-12">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in items" :key="item.id" class="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors group">
                <td class="py-3 pr-2"><input v-model="item.name" :class="['w-full bg-transparent border border-transparent hover:border-slate-200 px-2 py-1 text-sm rounded transition-all focus:ring-1 outline-none', theme.focus]" placeholder="名称" /></td>
                <td class="py-3 pr-2"><input v-model.number="item.amount" type="number" :class="['w-full bg-transparent border border-transparent hover:border-slate-200 px-2 py-1 text-sm rounded transition-all focus:ring-1 outline-none', theme.focus]" placeholder="0" /></td>
                <td class="py-3 pr-2"><input v-model="item.note" :class="['w-full bg-transparent border border-transparent hover:border-slate-200 px-2 py-1 text-sm text-slate-500 rounded transition-all focus:ring-1 outline-none', theme.focus]" placeholder="备注" /></td>
                <td class="py-3 text-right">
                  <button @click="$emit('remove', item.id)" class="text-slate-300 hover:text-red-500 text-sm p-1 rounded opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 outline-none">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <button @click="$emit('add')" :class="['mt-auto pt-4 w-full py-3 border-2 border-dashed border-slate-200 text-slate-500 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 outline-none', theme.addBtn]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
          添加新项目
        </button>
      </div>
    </div>
  `
};

const app = createApp({
  components: {
    DataTable
  },
  setup() {
    // 状态管理
    const scenarios = ref(JSON.parse(JSON.stringify(defaultScenarios)));
    const currentScenarioId = ref(scenarios.value[0].id);
    const currentData = ref(JSON.parse(JSON.stringify(scenarios.value[0])));

    // 补丁升级，确保所有方案均拥有 loanCalculator 属性
    scenarios.value.forEach(s => ensureLoanCalculator(s));
    ensureLoanCalculator(currentData.value);

    // 明细展开折叠状态
    const showSchedule = ref(false);

    let charts = {};

    // 格式化金额
    const formatMoney = (val) => {
      return Number(val).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
    };

    // 计算属性
    const totalAssets = computed(() => {
      return currentData.value.assets.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    });

    const totalOneTimeExpenses = computed(() => {
      return currentData.value.oneTimeExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    });

    const totalBalance = computed(() => totalAssets.value - totalOneTimeExpenses.value);

    const totalMonthlyIncomes = computed(() => {
      return currentData.value.monthlyIncomes.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    });

    const totalMonthlyExpenses = computed(() => {
      return currentData.value.monthlyExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    });

    const monthlyBalance = computed(() => totalMonthlyIncomes.value - totalMonthlyExpenses.value);

    // 房贷核心计算结果
    const loanResults = computed(() => {
      return computeLoanDetails(currentData.value.loanCalculator);
    });

    // 房贷三要素（总价、首付金额、首付比例）的级联联动
    watch(() => {
      if (!currentData.value || !currentData.value.loanCalculator) return null;
      const calc = currentData.value.loanCalculator;
      return {
        price: calc.housePrice,
        percent: calc.downPaymentPercent,
        amount: calc.downPaymentAmount
      };
    }, (newVal, oldVal) => {
      if (!newVal || !oldVal) return;
      const calc = currentData.value.loanCalculator;

      // 1. 若房屋总价发生改变
      if (newVal.price !== oldVal.price) {
        const pct = Math.max(15, Number(calc.downPaymentPercent) || 15);
        calc.downPaymentAmount = Math.round(newVal.price * (pct / 100));
        calc.loanAmount = newVal.price - calc.downPaymentAmount;
      }
      // 2. 若首付比例发生改变
      else if (newVal.percent !== oldVal.percent) {
        if (newVal.percent !== undefined && newVal.percent !== '') {
          const pct = Math.max(15, Number(newVal.percent) || 15);
          calc.downPaymentAmount = Math.round(calc.housePrice * (pct / 100));
          calc.loanAmount = calc.housePrice - calc.downPaymentAmount;
        }
      }
      // 3. 若首付金额发生改变
      else if (newVal.amount !== oldVal.amount) {
        if (calc.housePrice > 0) {
          let pct = (newVal.amount / calc.housePrice) * 100;
          if (pct < 15) pct = 15;
          calc.downPaymentPercent = Number(pct.toFixed(1));
          calc.downPaymentAmount = Math.round(calc.housePrice * (calc.downPaymentPercent / 100));
          calc.loanAmount = calc.housePrice - calc.downPaymentAmount;
        }
      }
    }, { deep: true });

    // 自动将贷款计算器的核心结果映射同步到一次性支出（首付）和月度支出（月供）项
    watch(() => {
      if (!currentData.value || !currentData.value.loanCalculator) return null;
      const calc = currentData.value.loanCalculator;
      return [
        calc.housePrice,
        calc.downPaymentPercent,
        calc.downPaymentAmount,
        calc.loanAmount,
        calc.loanTermYears,
        calc.interestRate,
        calc.repaymentType,
        calc.autoSync
      ];
    }, (newVals) => {
      if (!newVals || !currentData.value || !currentData.value.loanCalculator) return;
      const calc = currentData.value.loanCalculator;

      if (calc.autoSync) {
        const results = loanResults.value;

        // 1. 自动同步首付金额到 oneTimeExpenses
        const downPaymentItem = currentData.value.oneTimeExpenses.find(item => item.name.includes('首付'));
        const dpNote = `房贷 ${Math.round(calc.loanAmount / 10000)} 万 (房贷计算器同步)`;
        if (downPaymentItem) {
          downPaymentItem.amount = Math.round(calc.downPaymentAmount);
          downPaymentItem.note = dpNote;
        } else {
          currentData.value.oneTimeExpenses.unshift({
            id: 'o_downpayment_' + generateId(),
            name: '首付',
            amount: Math.round(calc.downPaymentAmount),
            note: dpNote
          });
        }

        // 2. 自动同步月度还款到 monthlyExpenses
        const monthlyExpenseItem = currentData.value.monthlyExpenses.find(item => item.name.includes('月供'));
        const syncAmount = Math.round(results.monthlyPayment);
        const noteText = calc.repaymentType === 'equal_interest'
          ? `等额本息, 利率 ${calc.interestRate}%, 月均利息: ¥${Math.round(results.averageMonthlyInterest)}`
          : `等额本金首月, 利率 ${calc.interestRate}%, 首月利息: ¥${Math.round(results.firstMonthInterest)}, 每月递减: ¥${Math.round(results.monthlyDecrease)}`;

        if (monthlyExpenseItem) {
          monthlyExpenseItem.amount = syncAmount;
          monthlyExpenseItem.note = noteText;
        } else {
          currentData.value.monthlyExpenses.unshift({
            id: 'm_payment_' + generateId(),
            name: '月供',
            amount: syncAmount,
            note: noteText
          });
        }
      }
    }, { deep: true });

    // 方法
    const generateId = () => Math.random().toString(36).substr(2, 9);

    const addItem = (listName) => {
      currentData.value[listName].push({
        id: generateId(),
        name: '',
        amount: 0,
        note: ''
      });
    };

    const removeItem = (listName, id) => {
      const index = currentData.value[listName].findIndex(item => item.id === id);
      if (index !== -1) {
        currentData.value[listName].splice(index, 1);
      }
    };

    const loadScenario = () => {
      const scen = scenarios.value.find(s => s.id === currentScenarioId.value);
      if (scen) {
        currentData.value = JSON.parse(JSON.stringify(scen));
        ensureLoanCalculator(currentData.value);
      }
    };

    const resetToDefault = () => {
      if(confirm('确定要重置为初始预设数据吗？这会丢失你当前的修改。')) {
        scenarios.value = JSON.parse(JSON.stringify(defaultScenarios));
        scenarios.value.forEach(s => ensureLoanCalculator(s));
        currentScenarioId.value = scenarios.value[0].id;
        loadScenario();
      }
    };

    // 方案记录管理方法
    const selectScenario = (id) => {
      currentScenarioId.value = id;
      loadScenario();
    };

    const saveAsNewScenario = () => {
      const dpAmountTenThousand = Math.round(currentData.value.loanCalculator.downPaymentAmount / 10000);
      const defaultName = `方案首付${dpAmountTenThousand}万`;
      const name = prompt('请输入新方案名称：', defaultName);

      if (name === null) return;
      const finalName = name.trim() || defaultName;

      const newId = 'scenario_' + generateId();
      const newScenario = JSON.parse(JSON.stringify(currentData.value));
      newScenario.id = newId;
      newScenario.name = finalName;

      scenarios.value.push(newScenario);
      selectScenario(newId);
    };

    const renameScenario = (scen) => {
      const name = prompt('请输入新的方案名称：', scen.name);
      if (name === null) return;
      const finalName = name.trim();
      if (!finalName) return;

      const item = scenarios.value.find(s => s.id === scen.id);
      if (item) {
        item.name = finalName;
      }

      if (currentScenarioId.value === scen.id) {
        currentData.value.name = finalName;
      }
    };

    const deleteScenario = (id) => {
      if (scenarios.value.length <= 1) {
        alert('必须保留至少一个方案！');
        return;
      }
      if (!confirm('确定要删除这个方案吗？该操作不可撤销。')) {
        return;
      }

      const index = scenarios.value.findIndex(s => s.id === id);
      if (index !== -1) {
        scenarios.value.splice(index, 1);

        if (currentScenarioId.value === id) {
          currentScenarioId.value = scenarios.value[0].id;
          loadScenario();
        }
      }
    };

    // 图表更新逻辑
    const updateCharts = () => {
      if (!charts.balance) return;

      const gridConfig = { left: '2%', right: '2%', bottom: '5%', top: '18%', containLabel: true };

      // 1. 资产与一次性支出对比图
      charts.balance.setOption({
        title: { text: '购房资金池对比', left: 'center', textStyle: { fontSize: 15, fontWeight: 'bold', color: '#44403c' } },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: function(params) {
            let res = '<span style="color:#78716c;font-size:12px;">' + params[0].name + '</span><br/>';
            params.forEach(p => {
              res += p.marker + '<span style="color:#44403c;">金额:</span> <b style="color:#1c1917;font-family:monospace;">¥' + Number(p.value).toLocaleString('zh-CN') + '</b><br/>';
            });
            return res;
          }
        },
        grid: gridConfig,
        xAxis: { type: 'category', data: ['总资产', '一次性支出', '购房总结余'] },
        yAxis: { type: 'value', name: '金额 (元)' },
        series: [
          {
            name: '金额',
            type: 'bar',
            barWidth: '40%',
            data: [
              {
                value: totalAssets.value,
                itemStyle: {
                  borderRadius: [6, 6, 0, 0],
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#f59e0b' },
                    { offset: 1, color: '#d97706' }
                  ])
                }
              },
              {
                value: totalOneTimeExpenses.value,
                itemStyle: {
                  borderRadius: [6, 6, 0, 0],
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#a8a29e' },
                    { offset: 1, color: '#78716c' }
                  ])
                }
              },
              {
                value: totalBalance.value,
                itemStyle: {
                  borderRadius: [6, 6, 0, 0],
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: totalBalance.value >= 0 ? '#d97706' : '#57534e' },
                    { offset: 1, color: totalBalance.value >= 0 ? '#b45309' : '#292524' }
                  ])
                }
              }
            ]
          }
        ]
      });

      // 2. 月度现金流对比图
      charts.monthly.setOption({
        title: { text: '月度现金流对比', left: 'center', textStyle: { fontSize: 15, fontWeight: 'bold', color: '#44403c' } },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: function(params) {
            let res = '<span style="color:#78716c;font-size:12px;">' + params[0].name + '</span><br/>';
            params.forEach(p => {
              res += p.marker + '<span style="color:#44403c;">金额:</span> <b style="color:#1c1917;font-family:monospace;">¥' + Number(p.value).toLocaleString('zh-CN') + '</b><br/>';
            });
            return res;
          }
        },
        grid: gridConfig,
        xAxis: { type: 'category', data: ['月度总收入', '月度总支出', '月度结余'] },
        yAxis: { type: 'value', name: '金额 (元)' },
        series: [
          {
            name: '金额',
            type: 'bar',
            barWidth: '40%',
            data: [
              {
                value: totalMonthlyIncomes.value,
                itemStyle: {
                  borderRadius: [6, 6, 0, 0],
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#f59e0b' },
                    { offset: 1, color: '#d97706' }
                  ])
                }
              },
              {
                value: totalMonthlyExpenses.value,
                itemStyle: {
                  borderRadius: [6, 6, 0, 0],
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#a8a29e' },
                    { offset: 1, color: '#78716c' }
                  ])
                }
              },
              {
                value: monthlyBalance.value,
                itemStyle: {
                  borderRadius: [6, 6, 0, 0],
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: monthlyBalance.value >= 0 ? '#d97706' : '#57534e' },
                    { offset: 1, color: monthlyBalance.value >= 0 ? '#b45309' : '#292524' }
                  ])
                }
              }
            ]
          }
        ]
      });

      // 3. 资产构成图 (高端 Donut 环状图)
      const validAssets = currentData.value.assets.filter(a => a.amount > 0);
      charts.assetsPie.setOption({
        title: { text: '资产构成', left: 'center', textStyle: { fontSize: 15, fontWeight: 'bold', color: '#44403c' } },
        tooltip: {
          trigger: 'item',
          formatter: function(params) {
            return '<span style="color:#78716c;font-size:12px;">' + params.seriesName + '</span><br/>' +
                   params.marker + params.name + ': <b style="font-family:monospace;color:#1c1917;">¥' + Number(params.value).toLocaleString('zh-CN') + '</b> (' + params.percent + '%)';
          }
        },
        legend: { orient: 'horizontal', bottom: '0', type: 'scroll', textStyle: { color: '#78716c', fontSize: 11 } },
        color: ['#c5a880', '#dcd1c4', '#a8a29e', '#78716c', '#e7e3dd', '#8c857b'],
        graphic: [{
          type: 'text',
          left: 'center',
          top: '41%',
          style: {
            text: '资产总计',
            textAlign: 'center',
            fill: '#8c857b',
            fontSize: 11,
            fontWeight: 'normal'
          }
        }, {
          type: 'text',
          left: 'center',
          top: '48%',
          style: {
            text: '¥' + (totalAssets.value / 10000).toFixed(1) + '万',
            textAlign: 'center',
            fill: '#1c1917',
            fontSize: 15,
            fontWeight: 'bold',
            fontFamily: 'monospace'
          }
        }],
        series: [
          {
            name: '资产项',
            type: 'pie',
            radius: ['45%', '65%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
            label: { show: true, position: 'outside', formatter: '{b}\n¥{c}', color: '#78716c', fontSize: 10 },
            emphasis: { label: { show: true, fontSize: '12', fontWeight: 'bold', color: '#1c1917' } },
            data: validAssets.length ? validAssets.map(a => ({ value: a.amount, name: a.name })) : [{value: 0, name: '无数据'}]
          }
        ]
      });

      // 4. 一次性支出构成图 (高端 Donut 环状图)
      const validExpenses = currentData.value.oneTimeExpenses.filter(e => e.amount > 0);
      charts.expensesPie.setOption({
        title: { text: '一次性支出构成', left: 'center', textStyle: { fontSize: 15, fontWeight: 'bold', color: '#44403c' } },
        tooltip: {
          trigger: 'item',
          formatter: function(params) {
            return '<span style="color:#78716c;font-size:12px;">' + params.seriesName + '</span><br/>' +
                   params.marker + params.name + ': <b style="font-family:monospace;color:#1c1917;">¥' + Number(params.value).toLocaleString('zh-CN') + '</b> (' + params.percent + '%)';
          }
        },
        legend: { orient: 'horizontal', bottom: '0', type: 'scroll', textStyle: { color: '#78716c', fontSize: 11 } },
        color: ['#c5a880', '#dcd1c4', '#a8a29e', '#78716c', '#e7e3dd', '#8c857b'],
        graphic: [{
          type: 'text',
          left: 'center',
          top: '41%',
          style: {
            text: '支出总计',
            textAlign: 'center',
            fill: '#8c857b',
            fontSize: 11,
            fontWeight: 'normal'
          }
        }, {
          type: 'text',
          left: 'center',
          top: '48%',
          style: {
            text: '¥' + (totalOneTimeExpenses.value / 10000).toFixed(1) + '万',
            textAlign: 'center',
            fill: '#1c1917',
            fontSize: 15,
            fontWeight: 'bold',
            fontFamily: 'monospace'
          }
        }],
        series: [
          {
            name: '支出项',
            type: 'pie',
            radius: ['45%', '65%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
            label: { show: true, position: 'outside', formatter: '{b}\n¥{c}', color: '#78716c', fontSize: 10 },
            emphasis: { label: { show: true, fontSize: '12', fontWeight: 'bold', color: '#1c1917' } },
            data: validExpenses.length ? validExpenses.map(e => ({ value: e.amount, name: e.name })) : [{value: 0, name: '无数据'}]
          }
        ]
      });

      Object.values(charts).forEach(chart => chart.resize());
    };

    // 自动持久化到 localStorage
    watch(currentData, (newVal) => {
      // 保存当前正在编辑的数据到对应的scenario
      const scenIndex = scenarios.value.findIndex(s => s.id === currentScenarioId.value);
      if (scenIndex !== -1) {
        scenarios.value[scenIndex] = JSON.parse(JSON.stringify(newVal));
      }
      localStorage.setItem('house-calc-scenarios', JSON.stringify(scenarios.value));
      localStorage.setItem('house-calc-current-id', currentScenarioId.value);

      // 更新图表
      updateCharts();
    }, { deep: true });

    watch(currentScenarioId, (newId) => {
      localStorage.setItem('house-calc-current-id', newId);
    });

    onMounted(() => {
      // 尝试从 localStorage 加载数据
      const savedScenarios = localStorage.getItem('house-calc-scenarios');
      const savedCurrentId = localStorage.getItem('house-calc-current-id');

      if (savedScenarios) {
        try {
          scenarios.value = JSON.parse(savedScenarios);
          scenarios.value.forEach(s => ensureLoanCalculator(s));
          if (savedCurrentId && scenarios.value.find(s => s.id === savedCurrentId)) {
            currentScenarioId.value = savedCurrentId;
          }
          loadScenario();
        } catch(e) {
          console.error("加载本地数据失败", e);
        }
      }

      // 初始化 ECharts
      charts.balance = echarts.init(document.getElementById('chart-balance'));
      charts.monthly = echarts.init(document.getElementById('chart-monthly'));
      charts.assetsPie = echarts.init(document.getElementById('chart-assets-pie'));
      charts.expensesPie = echarts.init(document.getElementById('chart-expenses-pie'));

      // 首次绘制
      updateCharts();

      // 监听窗口大小变化以重绘图表
      window.addEventListener('resize', () => {
        Object.values(charts).forEach(chart => chart.resize());
      });
    });

    onUnmounted(() => {
      window.removeEventListener('resize');
      Object.values(charts).forEach(chart => chart.dispose());
    });

    return {
      scenarios,
      currentScenarioId,
      currentData,
      totalAssets,
      totalOneTimeExpenses,
      totalBalance,
      totalMonthlyIncomes,
      totalMonthlyExpenses,
      monthlyBalance,
      loanResults,
      showSchedule,
      formatMoney,
      addItem,
      removeItem,
      loadScenario,
      resetToDefault,
      selectScenario,
      saveAsNewScenario,
      renameScenario,
      deleteScenario
    };
  }
});

app.mount('#app');