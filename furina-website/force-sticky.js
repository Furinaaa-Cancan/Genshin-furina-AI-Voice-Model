/**
 * 强制应用sticky样式 - 在页面加载完成后执行
 */
(function() {
    'use strict';
    
    // 等待DOM加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applySticky);
    } else {
        applySticky();
    }
    
    function applySticky() {
        console.log('🔧 强制应用Sticky样式...');
        
        const sections = [
            { id: '#chat', zIndex: 100 }
        ];
        
        let successCount = 0;
        
        sections.forEach(({ id, zIndex }) => {
            const el = document.querySelector(id);
            if (!el) {
                console.warn(`⚠️  ${id} 元素不存在`);
                return;
            }
            
            // 强制应用样式
            el.style.setProperty('position', 'sticky', 'important');
            el.style.setProperty('top', '0px', 'important');
            el.style.setProperty('min-height', '100vh', 'important');
            el.style.setProperty('z-index', zIndex.toString(), 'important');
            
            // 验证是否生效
            const computed = window.getComputedStyle(el);
            const actualPosition = computed.position;
            const actualZIndex = computed.zIndex;
            
            if (actualPosition === 'sticky') {
                console.log(`✅ ${id}: position=${actualPosition}, z-index=${actualZIndex}`);
                successCount++;
            } else {
                console.error(`❌ ${id}: position=${actualPosition} (应该是sticky)`);
            }
        });
        
        console.log(`\n📊 结果: ${successCount}/${sections.length} 个section成功应用sticky`);
        
        if (successCount === sections.length) {
            console.log('🎉 所有section都已正确应用sticky定位！');
            console.log('💡 现在向下滚动应该能看到层叠效果');
        } else {
            console.error('❌ 部分section未能应用sticky，可能存在父级overflow问题');
        }
    }
    
    // 监听滚动，实时显示当前section
    let lastScrollY = 0;
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (Math.abs(scrollY - lastScrollY) > 100) {
            lastScrollY = scrollY;
            const sections = document.querySelectorAll('#chat');
            sections.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top === 0 && rect.height >= window.innerHeight * 0.8) {
                    console.log(`👁️  当前显示: ${el.id}`);
                }
            });
        }
    });
    
})();
