/**
 * ✨ 全屏滚动增强 - REF Digital Style
 * 为除了Hero和Tech-stack外的所有section添加平滑滚动效果
 */

(function() {
    'use strict';

    // 配置
    const config = {
        sections: ['#chat', '#voice', '#about', '#features', '#gallery', '#story'],
        scrollThreshold: 50, // 滚动阈值（像素）
        debounceDelay: 100   // 防抖延迟（毫秒）
    };

    // 当前活动section
    let currentSection = null;
    let isScrolling = false;
    let scrollTimeout = null;

    /**
     * 初始化滚动增强
     */
    function init() {
        // 添加滚动指示器
        addScrollIndicators();
        
        // 监听滚动事件
        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // 监听键盘导航
        document.addEventListener('keydown', handleKeydown);
        
        // 初始化section观察器
        initSectionObserver();
        
        console.log('✅ 全屏滚动增强已启用');
    }

    /**
     * 添加滚动指示器
     */
    function addScrollIndicators() {
        config.sections.forEach(selector => {
            const section = document.querySelector(selector);
            if (!section) return;

            // 添加视觉指示器
            const indicator = document.createElement('div');
            indicator.className = 'scroll-snap-indicator';
            indicator.innerHTML = `
                <div class="indicator-dot"></div>
                <span class="indicator-label">${section.id}</span>
            `;
            
            // 点击指示器滚动到对应section
            indicator.addEventListener('click', () => {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    /**
     * 处理滚动事件
     */
    function handleScroll() {
        if (isScrolling) return;

        // 清除之前的定时器
        clearTimeout(scrollTimeout);

        // 设置新的定时器
        scrollTimeout = setTimeout(() => {
            updateActiveSection();
        }, config.debounceDelay);
    }

    /**
     * 更新当前活动section
     */
    function updateActiveSection() {
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const middle = scrollY + windowHeight / 2;

        config.sections.forEach(selector => {
            const section = document.querySelector(selector);
            if (!section) return;

            const rect = section.getBoundingClientRect();
            const sectionTop = rect.top + scrollY;
            const sectionBottom = sectionTop + rect.height;

            // 检查section是否在视口中间
            if (middle >= sectionTop && middle < sectionBottom) {
                if (currentSection !== section.id) {
                    currentSection = section.id;
                    section.classList.add('is-active-section');
                    
                    // 移除其他section的active类
                    config.sections.forEach(s => {
                        const el = document.querySelector(s);
                        if (el && el.id !== section.id) {
                            el.classList.remove('is-active-section');
                        }
                    });
                }
            }
        });
    }

    /**
     * 处理键盘导航
     */
    function handleKeydown(e) {
        // 忽略输入框中的按键
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        const currentIndex = config.sections.indexOf(`#${currentSection}`);
        
        // 向下箭头 - 下一个section
        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            e.preventDefault();
            if (currentIndex < config.sections.length - 1) {
                scrollToSection(config.sections[currentIndex + 1]);
            }
        }
        
        // 向上箭头 - 上一个section
        if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            if (currentIndex > 0) {
                scrollToSection(config.sections[currentIndex - 1]);
            }
        }
    }

    /**
     * 滚动到指定section
     */
    function scrollToSection(selector) {
        const section = document.querySelector(selector);
        if (!section) return;

        isScrolling = true;
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // 滚动完成后重置标志
        setTimeout(() => {
            isScrolling = false;
        }, 1000);
    }

    /**
     * 初始化section观察器
     */
    function initSectionObserver() {
        const options = {
            root: null,
            rootMargin: '0px',
            threshold: [0.3, 0.5, 0.7]
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    entry.target.classList.add('is-visible-section');
                } else {
                    entry.target.classList.remove('is-visible-section');
                }
            });
        }, options);

        // 观察所有需要snap的section
        config.sections.forEach(selector => {
            const section = document.querySelector(selector);
            if (section) {
                observer.observe(section);
            }
        });
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
