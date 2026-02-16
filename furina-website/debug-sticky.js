// 调试脚本：检查sticky定位是否生效
// 在浏览器控制台中运行：在页面打开后，按F12，粘贴此代码并回车

console.log('===== 🔍 层叠滚动调试 =====');

const sections = ['#chat', '#voice', '#about', '#features', '#gallery', '#story'];

sections.forEach(selector => {
    const el = document.querySelector(selector);
    if (!el) {
        console.log(`❌ ${selector} - 元素不存在`);
        return;
    }
    
    const computed = window.getComputedStyle(el);
    const position = computed.position;
    const zIndex = computed.zIndex;
    const minHeight = computed.minHeight;
    const top = computed.top;
    
    const isSticky = position === 'sticky';
    const icon = isSticky ? '✅' : '❌';
    
    console.log(`${icon} ${selector}:`);
    console.log(`   position: ${position} ${isSticky ? '' : '(应该是sticky)'}`);
    console.log(`   z-index: ${zIndex}`);
    console.log(`   min-height: ${minHeight}`);
    console.log(`   top: ${top}`);
    console.log('---');
});

console.log('\n💡 如果position不是sticky，说明被其他CSS覆盖了');
console.log('💡 尝试强制刷新：Cmd+Shift+R');
console.log('===========================');
