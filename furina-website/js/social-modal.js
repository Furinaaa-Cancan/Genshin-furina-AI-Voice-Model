/**
 * 社交链接弹窗交互
 * Social Links Modal Interactions
 */

(function() {
    'use strict';

    // 等待DOM加载完成
    document.addEventListener('DOMContentLoaded', initSocialModal);

    function initSocialModal() {
        const modal = document.getElementById('socialModal');
        const overlay = modal.querySelector('.social-modal-overlay');
        const closeBtn = modal.querySelector('.social-modal-close');
        const socialIcons = document.querySelectorAll('.social-icon[data-social]');

        // 绑定社交图标点击事件
        socialIcons.forEach(icon => {
            icon.addEventListener('click', function(e) {
                e.preventDefault();
                openModal();
            });
        });

        // 绑定关闭按钮
        closeBtn.addEventListener('click', closeModal);

        // 点击遮罩层关闭
        overlay.addEventListener('click', closeModal);

        // ESC键关闭
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });

        // 打开弹窗
        function openModal() {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        // 关闭弹窗
        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }

        console.log('✓ 社交链接弹窗已初始化');
    }
})();
