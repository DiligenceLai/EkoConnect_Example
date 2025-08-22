// DOM 元素
const tsToDateBtn = document.getElementById('tsToDateBtn');
const dateToTsBtn = document.getElementById('dateToTsBtn');
const tsToDateForm = document.getElementById('tsToDateForm');
const dateToTsForm = document.getElementById('dateToTsForm');
const convertToDateBtn = document.getElementById('convertToDateBtn');
const convertToTsBtn = document.getElementById('convertToTsBtn');
const timestampInput = document.getElementById('timestamp');
const dateInput = document.getElementById('date');
const timeInput = document.getElementById('time');
const timezoneSelect = document.getElementById('timezone');
const resultContainer = document.getElementById('resultContainer');
const resultContent = document.getElementById('resultContent');
const copyBtn = document.getElementById('copyBtn');
const copyNotification = document.getElementById('copyNotification');
const nowBtn = document.getElementById('nowBtn');
const clearBtn = document.getElementById('clearBtn');
const navbar = document.getElementById('navbar');
const themeToggle = document.getElementById('themeToggle');

// 设置当前日期和时间到输入框
function setCurrentDateTime() {
  const now = new Date();
  
  // 设置日期输入
  const dateStr = now.toISOString().split('T')[0];
  dateInput.value = dateStr;
  
  // 设置时间输入（带秒）
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  timeInput.value = `${hours}:${minutes}:${seconds}`;
  
  // 设置当前时间戳（毫秒）
  timestampInput.value = now.getTime().toString();
}

// 初始化页面
window.addEventListener('DOMContentLoaded', () => {
  setCurrentDateTime();
  
  // 滚动时改变导航栏样式
  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      navbar.classList.add('py-2', 'shadow');
      navbar.classList.remove('py-4');
    } else {
      navbar.classList.add('py-4');
      navbar.classList.remove('py-2', 'shadow');
    }
  });
});

// 切换转换方向
tsToDateBtn.addEventListener('click', () => {
  tsToDateForm.classList.remove('hidden');
  dateToTsForm.classList.add('hidden');
  tsToDateBtn.classList.add('text-primary', 'border-b-2', 'border-primary');
  tsToDateBtn.classList.remove('text-gray-500');
  dateToTsBtn.classList.remove('text-primary', 'border-b-2', 'border-primary');
  dateToTsBtn.classList.add('text-gray-500');
  resultContainer.classList.add('hidden');
});

dateToTsBtn.addEventListener('click', () => {
  dateToTsForm.classList.remove('hidden');
  tsToDateForm.classList.add('hidden');
  dateToTsBtn.classList.add('text-primary', 'border-b-2', 'border-primary');
  dateToTsBtn.classList.remove('text-gray-500');
  tsToDateBtn.classList.remove('text-primary', 'border-b-2', 'border-primary');
  tsToDateBtn.classList.add('text-gray-500');
  resultContainer.classList.add('hidden');
});

// 时间戳转日期
convertToDateBtn.addEventListener('click', () => {
  const ts = timestampInput.value.trim();
  
  if (!ts) {
    showResult('请输入时间戳', 'error');
    return;
  }
  
  // 验证时间戳格式
  if (!/^\d+$/.test(ts)) {
    showResult('请输入有效的数字时间戳', 'error');
    return;
  }
  
  let milliseconds;
  // 判断是秒还是毫秒
  if (ts.length === 10) {
    milliseconds = parseInt(ts) * 1000;
  } else if (ts.length === 13) {
    milliseconds = parseInt(ts);
  } else {
    showResult('时间戳应为10位(秒)或13位(毫秒)', 'error');
    return;
  }
  
  const date = new Date(milliseconds);
  
  // 检查日期是否有效
  if (isNaN(date.getTime())) {
    showResult('无效的时间戳', 'error');
    return;
  }
  
  // 获取选中的日期格式
  let format;
  document.querySelectorAll('input[name="dateFormat"]').forEach(radio => {
    if (radio.checked) {
      format = radio.value;
    }
  });
  
  let result;
  switch (format) {
    case 'full':
      result = formatFullDate(date);
      break;
    case 'dateOnly':
      result = formatDateOnly(date);
      break;
    case 'timeOnly':
      result = formatTimeOnly(date);
      break;
    case 'iso':
      result = date.toISOString();
      break;
    default:
      result = formatFullDate(date);
  }
  
  // 附加时区信息
  result += `\n\n时区: UTC${getUTCOffsetString(date)}`;
  
  showResult(result);
});

// 日期转时间戳
convertToTsBtn.addEventListener('click', () => {
  const dateStr = dateInput.value;
  const timeStr = timeInput.value;
  const timezone = timezoneSelect.value;
  
  if (!dateStr || !timeStr) {
    showResult('请选择日期和时间', 'error');
    return;
  }
  
  let date;
  
  if (timezone === 'utc') {
    // 处理UTC时间
    date = new Date(`${dateStr}T${timeStr}Z`);
  } else if (timezone === 'local') {
    // 处理本地时间
    date = new Date(`${dateStr}T${timeStr}`);
  } else {
    // 处理特定时区
    date = new Date(`${dateStr}T${timeStr}${timezone}`);
  }
  
  // 检查日期是否有效
  if (isNaN(date.getTime())) {
    showResult('无效的日期或时间', 'error');
    return;
  }
  
  // 计算秒级和毫秒级时间戳
  const seconds = Math.floor(date.getTime() / 1000);
  const milliseconds = date.getTime();
  
  let result = `秒级时间戳: ${seconds}\n`;
  result += `毫秒级时间戳: ${milliseconds}`;
  
  showResult(result);
});

// 显示结果
function showResult(text, type = 'success') {
  resultContent.textContent = text;
  
  // 设置结果样式
  if (type === 'error') {
    resultContent.classList.add('text-red-600');
    resultContent.classList.remove('text-gray-800');
  } else {
    resultContent.classList.add('text-gray-800');
    resultContent.classList.remove('text-red-600');
  }
  
  // 显示结果区域并添加动画
  resultContainer.classList.remove('hidden');
  resultContainer.classList.add('animate-fadeIn');
  
  // 平滑滚动到结果区域
  resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 复制结果到剪贴板
copyBtn.addEventListener('click', () => {
  const text = resultContent.textContent;
  navigator.clipboard.writeText(text).then(() => {
    // 显示复制成功提示
    copyNotification.classList.remove('hidden');
    setTimeout(() => {
      copyNotification.classList.add('hidden');
    }, 2000);
  }).catch(err => {
    console.error('无法复制文本: ', err);
  });
});

// 当前时间按钮
nowBtn.addEventListener('click', () => {
  const now = new Date();
  timestampInput.value = now.getTime().toString();
  setCurrentDateTime();
  
  // 如果当前显示的是时间戳转日期表单，则自动转换
  if (!tsToDateForm.classList.contains('hidden')) {
    convertToDateBtn.click();
  } else {
    convertToTsBtn.click();
  }
  
  // 添加按钮点击效果
  nowBtn.classList.add('scale-95');
  setTimeout(() => {
    nowBtn.classList.remove('scale-95');
  }, 150);
});

// 清空按钮
clearBtn.addEventListener('click', () => {
  timestampInput.value = '';
  dateInput.value = '';
  timeInput.value = '';
  resultContainer.classList.add('hidden');
  
  // 添加按钮点击效果
  clearBtn.classList.add('scale-95');
  setTimeout(() => {
    clearBtn.classList.remove('scale-95');
  }, 150);
});

// 格式化日期 - 完整格式
function formatFullDate(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 格式化日期 - 仅日期
function formatDateOnly(date) {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

// 格式化日期 - 仅时间
function formatTimeOnly(date) {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  
  return `${hours}:${minutes}:${seconds}`;
}

// 获取UTC偏移量字符串
function getUTCOffsetString(date) {
  const offset = date.getTimezoneOffset();
  const hours = Math.abs(Math.floor(offset / 60)).toString().padStart(2, '0');
  const minutes = Math.abs(offset % 60).toString().padStart(2, '0');
  const sign = offset < 0 ? '+' : '-';
  
  return `${sign}${hours}:${minutes}`;
}

// 输入框实时转换（输入完成后）
timestampInput.addEventListener('blur', () => {
  if (timestampInput.value.trim() && !tsToDateForm.classList.contains('hidden')) {
    convertToDateBtn.click();
  }
});

dateInput.addEventListener('change', () => {
  if (dateInput.value && timeInput.value && !dateToTsForm.classList.contains('hidden')) {
    convertToTsBtn.click();
  }
});

timeInput.addEventListener('change', () => {
  if (dateInput.value && timeInput.value && !dateToTsForm.classList.contains('hidden')) {
    convertToTsBtn.click();
  }
});

timezoneSelect.addEventListener('change', () => {
  if (dateInput.value && timeInput.value && !dateToTsForm.classList.contains('hidden')) {
    convertToTsBtn.click();
  }
});