// 🧪 Bento面板绑定测试脚本
// 在浏览器控制台运行此脚本来验证所有元素是否正确绑定

console.log('🧪 开始测试Bento面板绑定...\n');

// 测试1: 模型选择
console.log('【测试1】模型选择框');
const modelSelect = document.getElementById('modelSelect');
console.log('  modelSelect:', modelSelect ? '✅ 存在' : '❌ 不存在');
if (modelSelect) {
    console.log('  - 当前值:', modelSelect.value);
    console.log('  - 选项数量:', modelSelect.options.length);
}

// 测试2: 参数滑块
console.log('\n【测试2】参数滑块');
const sliders = {
    'bentoTemperature': 'Temperature',
    'bentoTopP': 'Top P',
    'bentoTopK': 'Top K',
    'bentoMaxTokens': 'Max Tokens',
    'bentoRepeatPenalty': 'Repeat Penalty',
    'bentoContextLen': 'Context Length'
};

Object.entries(sliders).forEach(([id, name]) => {
    const slider = document.getElementById(id);
    const value = document.getElementById(id.replace('bento', 'bento') + 'Value');
    console.log(`  ${name}:`);
    console.log(`    - 滑块: ${slider ? '✅ 存在' : '❌ 不存在'} ${slider ? '(值: ' + slider.value + ')' : ''}`);
    console.log(`    - 数值显示: ${value ? '✅ 存在' : '❌ 不存在'} ${value ? '(显示: ' + value.textContent + ')' : ''}`);
});

// 测试3: 预设按钮
console.log('\n【测试3】预设按钮');
const presets = document.querySelectorAll('[data-preset]');
console.log('  预设按钮数量:', presets.length);
presets.forEach((btn, i) => {
    console.log(`  - 按钮${i + 1}: ${btn.dataset.preset} ${btn.textContent.trim()}`);
});

// 测试4: 快捷操作按钮
console.log('\n【测试4】快捷操作按钮');
const buttons = {
    'bentoRegenerateBtn': 'Regenerate',
    'bentoExportBtn': 'Export',
    'bentoClearBtn': 'Clear'
};

Object.entries(buttons).forEach(([id, name]) => {
    const btn = document.getElementById(id);
    console.log(`  ${name}: ${btn ? '✅ 存在' : '❌ 不存在'}`);
});

// 测试5: 统计数据
console.log('\n【测试5】统计数据');
const statMessages = document.getElementById('statMessages');
const statResponseTime = document.getElementById('statResponseTime');
console.log('  Messages:', statMessages ? '✅ 存在' : '❌ 不存在', statMessages ? `(值: ${statMessages.textContent})` : '');
console.log('  Response Time:', statResponseTime ? '✅ 存在' : '❌ 不存在', statResponseTime ? `(值: ${statResponseTime.textContent})` : '');

// 测试6: 检查重复ID
console.log('\n【测试6】检查ID冲突');
const checkDuplicates = (id) => {
    const elements = document.querySelectorAll(`#${id}`);
    return elements.length;
};

const idsToCheck = ['modelSelect', 'statMessages', 'statResponseTime'];
idsToCheck.forEach(id => {
    const count = checkDuplicates(id);
    console.log(`  ${id}: ${count === 1 ? '✅ 唯一' : `❌ 重复 (${count}个)`}`);
});

// 测试7: 滑块样式
console.log('\n【测试7】滑块样式检查');
const firstSlider = document.querySelector('.bento-slider');
if (firstSlider) {
    const computedStyle = window.getComputedStyle(firstSlider);
    console.log('  第一个滑块样式:');
    console.log(`    - height: ${computedStyle.height} ${computedStyle.height === '2px' ? '✅' : '❌ 应该是2px'}`);
    console.log(`    - background: ${computedStyle.background}`);
}

console.log('\n✅ 测试完成！\n');
console.log('💡 如果看到任何❌，说明元素绑定有问题');
console.log('💡 所有项目都应该显示✅才正常');
