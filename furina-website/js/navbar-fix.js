/**
 * 导航栏透明效果修复脚本
 * 确保顶部透明，滚动后实体化
 */

document.addEventListener('DOMContentLoaded', function() {
    const navbar = document.getElementById('navbar');
    
    if (!navbar) return;
    
    // 滚动监听
    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }
    
    // 初始化
    handleScroll();
    
    // 监听滚动
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    console.log('🧭 导航栏透明效果已启用');
});
