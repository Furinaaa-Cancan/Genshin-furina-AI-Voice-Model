/**
 * Chat Bento Panel - Magic Glow Effects
 * Vanilla JavaScript implementation
 */

(function() {
    'use strict';
    
    const GLOW_COLOR = '132, 0, 255'; // Purple glow
    const SPOTLIGHT_RADIUS = 300;
    
    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    function init() {
        console.log('🎴 Chat Bento Panel initialized');
        
        const bentoPanel = document.querySelector('.chat-bento-panel');
        if (!bentoPanel) {
            console.warn('Bento panel not found');
            return;
        }
        
        setupGlowEffects(bentoPanel);
        setupParameterControls();
    }
    
    /**
     * Setup glow effects for all bento cards
     */
    function setupGlowEffects(panel) {
        const cards = panel.querySelectorAll('.bento-card');
        
        cards.forEach(card => {
            card.addEventListener('mousemove', handleCardMouseMove);
            card.addEventListener('mouseleave', handleCardMouseLeave);
        });
        
        // Global spotlight effect
        document.addEventListener('mousemove', handleGlobalMouseMove);
    }
    
    /**
     * Handle mouse move on individual cards
     */
    function handleCardMouseMove(e) {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        
        // Calculate mouse position relative to card
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate relative position as percentage
        const relativeX = (x / rect.width) * 100;
        const relativeY = (y / rect.height) * 100;
        
        // Update CSS variables for glow position
        card.style.setProperty('--glow-x', `${relativeX}%`);
        card.style.setProperty('--glow-y', `${relativeY}%`);
        card.style.setProperty('--glow-intensity', '1');
    }
    
    /**
     * Handle mouse leave from cards
     */
    function handleCardMouseLeave(e) {
        const card = e.currentTarget;
        card.style.setProperty('--glow-intensity', '0');
    }
    
    /**
     * Global mouse move for spotlight effect
     */
    function handleGlobalMouseMove(e) {
        const panel = document.querySelector('.chat-bento-panel');
        if (!panel) return;
        
        const cards = panel.querySelectorAll('.bento-card');
        const mouseX = e.clientX;
        const mouseY = e.clientY;
        
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            // Calculate distance from mouse to card center
            const distance = Math.hypot(mouseX - centerX, mouseY - centerY);
            
            // Calculate glow intensity based on distance
            let glowIntensity = 0;
            const proximity = SPOTLIGHT_RADIUS * 0.5;
            const fadeDistance = SPOTLIGHT_RADIUS * 0.75;
            
            if (distance <= proximity) {
                glowIntensity = 0.3;
            } else if (distance <= fadeDistance) {
                glowIntensity = ((fadeDistance - distance) / (fadeDistance - proximity)) * 0.3;
            }
            
            // Don't override hover effect
            if (!card.matches(':hover')) {
                card.style.setProperty('--glow-intensity', glowIntensity.toString());
            }
        });
    }
    
    /**
     * Setup parameter controls (sliders, buttons)
     */
    function setupParameterControls() {
        // Temperature slider
        setupSlider('bentoTemperature', 'bentoTempValue');
        
        // Top P slider
        setupSlider('bentoTopP', 'bentoTopPValue');
        
        // Top K slider
        setupSlider('bentoTopK', 'bentoTopKValue');
        
        // Max Tokens slider
        setupSlider('bentoMaxTokens', 'bentoMaxTokensValue');
        
        // Repeat Penalty slider
        setupSlider('bentoRepeatPenalty', 'bentoRepeatPenaltyValue');
        
        // Context Length slider
        setupSlider('bentoContextLen', 'bentoContextLenValue');
        
        // Preset buttons
        setupPresetButtons();
        
        // Action buttons
        setupActionButtons();
    }
    
    /**
     * Setup slider with value display
     */
    function setupSlider(sliderId, valueId) {
        const slider = document.getElementById(sliderId);
        const valueDisplay = document.getElementById(valueId);
        
        if (!slider || !valueDisplay) return;
        
        slider.addEventListener('input', () => {
            valueDisplay.textContent = slider.value;
        });
    }
    
    /**
     * Setup preset buttons
     */
    function setupPresetButtons() {
        const presetButtons = document.querySelectorAll('[data-preset]');
        
        presetButtons.forEach(button => {
            button.addEventListener('click', () => {
                const preset = button.dataset.preset;
                applyPreset(preset);
                
                // Visual feedback
                button.style.background = 'rgba(132, 0, 255, 0.3)';
                setTimeout(() => {
                    button.style.background = '';
                }, 200);
            });
        });
    }
    
    /**
     * Apply parameter preset
     */
    function applyPreset(preset) {
        const presets = {
            creative: {
                temperature: 1.2,
                topP: 0.95,
                topK: 50
            },
            balanced: {
                temperature: 0.8,
                topP: 0.9,
                topK: 40
            },
            precise: {
                temperature: 0.3,
                topP: 0.7,
                topK: 20
            }
        };
        
        const params = presets[preset];
        if (!params) return;
        
        // Update sliders
        if (params.temperature !== undefined) {
            updateSlider('bentoTemperature', 'bentoTempValue', params.temperature);
        }
        if (params.topP !== undefined) {
            updateSlider('bentoTopP', 'bentoTopPValue', params.topP);
        }
        if (params.topK !== undefined) {
            updateSlider('bentoTopK', 'bentoTopKValue', params.topK);
        }
        
        console.log(`✨ Applied preset: ${preset}`, params);
    }
    
    /**
     * Update slider value and display
     */
    function updateSlider(sliderId, valueId, value) {
        const slider = document.getElementById(sliderId);
        const valueDisplay = document.getElementById(valueId);
        
        if (slider) slider.value = value;
        if (valueDisplay) valueDisplay.textContent = value;
    }
    
    /**
     * Setup action buttons
     */
    function setupActionButtons() {
        // Regenerate button
        const regenerateBtn = document.getElementById('bentoRegenerateBtn');
        if (regenerateBtn) {
            regenerateBtn.addEventListener('click', () => {
                console.log('🔄 Regenerate clicked');
                // This would trigger regeneration logic
            });
        }
        
        // Export button
        const exportBtn = document.getElementById('bentoExportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                console.log('💾 Export clicked');
                // This would trigger export logic
            });
        }
        
        // Clear button
        const clearBtn = document.getElementById('bentoClearBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                console.log('🗑️ Clear clicked');
                // This would trigger clear logic
            });
        }
    }
    
})();
