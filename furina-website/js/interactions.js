/**
 * ==========================================
 * 🎭 芙宁娜网站 - 顶级商业版交互系统
 * MASTER-LEVEL COMMERCIAL INTERACTIONS
 * 参考 Apple.com + Tesla.com 级别交互设计
 * ==========================================
 */

class FurinaInteractions {
    constructor() {
        this.isScrolling = false;
        this.lastScrollTop = 0;
        this.animationFrame = null;
        this.intersectionObserver = null;
        this.mouseMoveFrame = null;
        
        this.init();
    }

    // === 🚀 初始化系统 ===
    init() {
        this.setupScrollEffects();
        this.setupNavbarInteractions();
        this.setupMouseEffects();
        this.setupAnimationObserver();
        this.setupParticleSystem();
        this.setupSmoothScrolling();
        this.setupFormEnhancements();
        this.setupNotificationSystem();
        console.log('🎭 芙宁娜顶级交互系统已启动');
    }

    // === 📜 高端滚动效果 ===
    setupScrollEffects() {
        let ticking = false;

        const updateScrollEffects = () => {
            const scrollY = window.pageYOffset;
            const scrollProgress = scrollY / (document.documentElement.scrollHeight - window.innerHeight);
            
            // 导航栏玻璃态效果
            this.updateNavbar(scrollY);
            
            // 视差效果
            this.updateParallax(scrollY);
            
            // 滚动进度指示器
            this.updateScrollProgress(scrollProgress);
            
            // 元素淡入淡出
            this.updateElementVisibility(scrollY);
            
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollEffects);
                ticking = true;
            }
        }, { passive: true });
    }

    // === 🧭 导航栏智能交互 ===
    setupNavbarInteractions() {
        const navbar = document.getElementById('navbar');
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (!navbar) return;

        // 智能隐藏/显示导航栏
        let lastScrollTop = 0;
        
        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset;
            
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                navbar.classList.add('hidden');
            } else {
                navbar.classList.remove('hidden');
            }
            
            lastScrollTop = scrollTop;
        }, { passive: true });

        // 移动端菜单切换
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navToggle.classList.toggle('active');
                navMenu.classList.toggle('active');
                document.body.classList.toggle('nav-open');
            });
        }

        // 导航链接平滑滚动
        document.querySelectorAll('.nav-link[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // 更新活动状态
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            });
        });
    }

    // === 🐭 鼠标跟随效果 ===
    setupMouseEffects() {
        // 鼠标光标增强
        this.createCustomCursor();
        
        // 鼠标悬停磁性效果
        this.setupMagneticButtons();
        
        // 鼠标移动视差
        this.setupMouseParallax();
    }

    createCustomCursor() {
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.innerHTML = `
            <div class="cursor-inner">
                <div class="cursor-core"></div>
                <div class="cursor-glow"></div>
            </div>
            <div class="cursor-trail"></div>
        `;
        document.body.appendChild(cursor);

        // 添加游标样式
        const cursorStyle = document.createElement('style');
        cursorStyle.textContent = `
            .custom-cursor {
                position: fixed;
                top: 0;
                left: 0;
                pointer-events: none;
                z-index: 10001;
                mix-blend-mode: screen;
            }
            
            .cursor-inner {
                position: relative;
                width: 12px;
                height: 12px;
                transform: translate(-50%, -50%);
            }
            
            .cursor-core {
                width: 6px;
                height: 6px;
                background: linear-gradient(135deg, #3B82F6, #F59E0B);
                border-radius: 50%;
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);
                transition: all 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }
            
            .cursor-glow {
                width: 24px;
                height: 24px;
                background: radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(245, 158, 11, 0.2) 50%, transparent 70%);
                border-radius: 50%;
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
                opacity: 0.6;
            }
            
            .cursor-trail {
                position: absolute;
                width: 32px;
                height: 32px;
                border: 1px solid rgba(59, 130, 246, 0.3);
                border-radius: 50%;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                opacity: 0;
            }
            
            .cursor-hover .cursor-core {
                transform: translate(-50%, -50%) scale(1.5);
                background: linear-gradient(135deg, #F59E0B, #EF4444);
                box-shadow: 0 0 20px rgba(245, 158, 11, 1);
            }
            
            .cursor-hover .cursor-glow {
                transform: translate(-50%, -50%) scale(2);
                background: radial-gradient(circle, rgba(245, 158, 11, 0.4) 0%, rgba(239, 68, 68, 0.3) 50%, transparent 70%);
            }
            
            .cursor-hover .cursor-trail {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1.5);
                border-color: rgba(245, 158, 11, 0.6);
            }
            
            .cursor-click .cursor-core {
                transform: translate(-50%, -50%) scale(0.8);
                background: linear-gradient(135deg, #EF4444, #8B5CF6);
            }
            
            .cursor-text .cursor-core {
                width: 2px;
                height: 16px;
                border-radius: 1px;
                background: linear-gradient(180deg, #3B82F6, #F59E0B);
            }
            
            @media (max-width: 768px) {
                .custom-cursor { display: none; }
            }
        `;
        document.head.appendChild(cursorStyle);

        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;
        
        // 平滑跟随效果
        const updateCursor = () => {
            cursorX += (mouseX - cursorX) * 0.15;
            cursorY += (mouseY - cursorY) * 0.15;
            
            cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
            requestAnimationFrame(updateCursor);
        };
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
        
        updateCursor();

        // 悬停效果
        document.querySelectorAll('button, a, .card, .nav-link, .btn').forEach(element => {
            element.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
            element.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
        });
        
        // 点击效果
        document.addEventListener('mousedown', () => cursor.classList.add('cursor-click'));
        document.addEventListener('mouseup', () => cursor.classList.remove('cursor-click'));
        
        // 文本悬停效果
        document.querySelectorAll('input, textarea, [contenteditable]').forEach(element => {
            element.addEventListener('mouseenter', () => cursor.classList.add('cursor-text'));
            element.addEventListener('mouseleave', () => cursor.classList.remove('cursor-text'));
        });
    }

    setupMagneticButtons() {
        document.querySelectorAll('.btn, .card').forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                const moveX = x * 0.15;
                const moveY = y * 0.15;
                
                element.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });

            element.addEventListener('mouseleave', () => {
                element.style.transform = '';
            });
        });
    }

    setupMouseParallax() {
        const parallaxElements = document.querySelectorAll('.float-element, .brand-icon svg');
        
        document.addEventListener('mousemove', (e) => {
            if (this.mouseMoveFrame) return;
            
            this.mouseMoveFrame = requestAnimationFrame(() => {
                const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
                const mouseY = (e.clientY / window.innerHeight) * 2 - 1;
                
                parallaxElements.forEach((element, index) => {
                    const speed = (index + 1) * 0.02;
                    const x = mouseX * speed * 50;
                    const y = mouseY * speed * 50;
                    
                    element.style.transform += ` translate(${x}px, ${y}px)`;
                });
                
                this.mouseMoveFrame = null;
            });
        });
    }

    // === 👁️ 智能动画观察器 ===
    setupAnimationObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '-10% 0px -10% 0px'
        };

        this.intersectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    
                    // 延迟动画效果
                    const delay = entry.target.dataset.animationDelay || 0;
                    setTimeout(() => {
                        entry.target.classList.add('animation-complete');
                    }, delay);
                } else {
                    // 某些元素可以重复动画
                    if (entry.target.dataset.repeatAnimation === 'true') {
                        entry.target.classList.remove('animate-in', 'animation-complete');
                    }
                }
            });
        }, observerOptions);

        // 观察所有需要动画的元素
        document.querySelectorAll('[data-aos], .card, .feature-card, .timeline-item').forEach(element => {
            this.intersectionObserver.observe(element);
        });
    }

    // === ✨ 粒子系统 ===
    setupParticleSystem() {
        const particleContainer = document.createElement('div');
        particleContainer.className = 'particle-system';
        particleContainer.innerHTML = `
            <canvas id="particleCanvas" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1;"></canvas>
        `;
        document.body.appendChild(particleContainer);

        const canvas = document.getElementById('particleCanvas');
        const ctx = canvas.getContext('2d');
        
        let particles = [];
        
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // 粒子类
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 3 + 1;
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.speedY = (Math.random() - 0.5) * 0.5;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.life = Math.random() * 100 + 50;
                this.maxLife = this.life;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.life--;
                this.opacity = (this.life / this.maxLife) * 0.5;

                if (this.life <= 0) {
                    this.reset();
                }

                if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.life = Math.random() * 100 + 50;
                this.maxLife = this.life;
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.opacity;
                ctx.fillStyle = '#3B82F6';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        // 初始化粒子
        for (let i = 0; i < 50; i++) {
            particles.push(new Particle());
        }

        // 动画循环
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });

            requestAnimationFrame(animate);
        };

        animate();
    }

    // === 🔗 平滑滚动 ===
    setupSmoothScrolling() {
        // 使用 Lenis 风格的平滑滚动
        let isScrolling = false;
        let scrollTarget = 0;
        let currentScroll = 0;
        
        const lerp = (start, end, factor) => {
            return start * (1 - factor) + end * factor;
        };
        
        const updateScroll = () => {
            currentScroll = lerp(currentScroll, scrollTarget, 0.1);
            
            if (Math.abs(scrollTarget - currentScroll) < 0.1) {
                currentScroll = scrollTarget;
                isScrolling = false;
            } else {
                requestAnimationFrame(updateScroll);
            }
        };
        
        window.addEventListener('scroll', () => {
            scrollTarget = window.pageYOffset;
            if (!isScrolling) {
                isScrolling = true;
                updateScroll();
            }
        }, { passive: true });
    }

    // === 📝 表单增强 ===
    setupFormEnhancements() {
        // 浮动标签
        document.querySelectorAll('.form-floating .form-input').forEach(input => {
            const updateLabel = () => {
                const label = input.nextElementSibling;
                if (input.value || input === document.activeElement) {
                    label.classList.add('active');
                } else {
                    label.classList.remove('active');
                }
            };

            input.addEventListener('focus', updateLabel);
            input.addEventListener('blur', updateLabel);
            input.addEventListener('input', updateLabel);
        });

        // 实时验证
        document.querySelectorAll('input[type="email"]').forEach(input => {
            input.addEventListener('input', () => {
                const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
                input.classList.toggle('invalid', input.value && !isValid);
                input.classList.toggle('valid', isValid);
            });
        });
    }

    // === 🔔 通知系统 ===
    setupNotificationSystem() {
        this.notifications = [];
        this.notificationContainer = document.createElement('div');
        this.notificationContainer.className = 'notification-container';
        this.notificationContainer.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 2rem;
            z-index: 10000;
            pointer-events: none;
        `;
        document.body.appendChild(this.notificationContainer);
    }

    // === 📢 显示通知 ===
    showNotification(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} show`;
        notification.style.pointerEvents = 'auto';
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div class="notification-icon">
                    ${this.getNotificationIcon(type)}
                </div>
                <div class="notification-content">
                    <p style="margin: 0; font-weight: 500;">${message}</p>
                </div>
                <button class="notification-close" style="background: none; border: none; color: inherit; cursor: pointer; padding: 0.5rem;">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 4L4 12M4 4l8 8"/>
                    </svg>
                </button>
            </div>
        `;

        this.notificationContainer.appendChild(notification);

        // 关闭按钮事件
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => this.removeNotification(notification));

        // 自动移除
        setTimeout(() => {
            this.removeNotification(notification);
        }, duration);

        return notification;
    }

    getNotificationIcon(type) {
        const icons = {
            success: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 6l-8 8-4-4"/></svg>',
            error: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="8"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
            warning: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2l8.66 15H1.34L10 2z"/><line x1="10" y1="9" x2="10" y2="13"/><line x1="10" y1="17" x2="10.01" y2="17"/></svg>',
            info: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="8"/><line x1="10" y1="14" x2="10" y2="10"/><line x1="10" y1="6" x2="10.01" y2="6"/></svg>'
        };
        return icons[type] || icons.info;
    }

    removeNotification(notification) {
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    // === 工具方法 ===
    updateNavbar(scrollY) {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 50);
        }
    }

    updateParallax(scrollY) {
        const parallaxElements = document.querySelectorAll('.hero-bg-image, .float-element');
        parallaxElements.forEach((element, index) => {
            const speed = (index + 1) * 0.5;
            element.style.transform = `translateY(${scrollY * speed}px)`;
        });
    }

    updateScrollProgress(progress) {
        document.documentElement.style.setProperty('--scroll-progress', progress);
    }

    updateElementVisibility(scrollY) {
        const elements = document.querySelectorAll('.fade-on-scroll');
        elements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
            element.classList.toggle('visible', isVisible);
        });
    }
}

// === 🚀 启动系统 ===
document.addEventListener('DOMContentLoaded', () => {
    window.furinaInteractions = new FurinaInteractions();
});

// === 🌍 全局工具函数 ===
window.showNotification = (message, type, duration) => {
    if (window.furinaInteractions) {
        return window.furinaInteractions.showNotification(message, type, duration);
    }
};

// 性能监控
if (typeof performance !== 'undefined' && performance.mark) {
    performance.mark('furina-interactions-loaded');
}
