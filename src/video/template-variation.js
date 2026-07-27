import fs from 'fs/promises';
import path from 'path';

/**
 * Template Variation System
 * Provides variation in video templates to avoid spam detection
 */
class TemplateVariation {
    constructor() {
        this.configFile = path.join(process.cwd(), 'config', 'content-policy.json');
    }

    /**
     * Get random text position
     * @returns {string} Position (top, center, bottom)
     */
    getRandomTextPosition() {
        const positions = ['top', 'center', 'bottom'];
        return positions[Math.floor(Math.random() * positions.length)];
    }

    /**
     * Get random text animation
     * @returns {string} Animation type
     */
    getRandomTextAnimation() {
        const animations = ['fade', 'slide', 'none'];
        return animations[Math.floor(Math.random() * animations.length)];
    }

    /**
     * Get random background style
     * @returns {string} Background style
     */
    getRandomBackgroundStyle() {
        const styles = ['static', 'slow_zoom', 'pan'];
        return styles[Math.floor(Math.random() * styles.length)];
    }

    /**
     * Get random font size variation
     * @param {number} baseSize - Base font size
     * @returns {number} Varied font size
     */
    getRandomFontSize(baseSize = 48) {
        const variation = [-4, -2, 0, 2, 4];
        const randomVariation = variation[Math.floor(Math.random() * variation.length)];
        return baseSize + randomVariation;
    }

    /**
     * Get random color scheme for category
     * @param {string} category - Content category
     * @returns {Object} Color scheme
     */
    getColorScheme(category) {
        const schemes = {
            space_facts: [
                { bg: '#0a0e27', text: '#ffffff', accent: '#4a90e2' },
                { bg: '#1a1a3e', text: '#e0e0e0', accent: '#7b68ee' },
                { bg: '#0d1b2a', text: '#f0f0f0', accent: '#00d4ff' }
            ],
            brain_facts: [
                { bg: '#1a1a2e', text: '#ffffff', accent: '#ff6b6b' },
                { bg: '#2d2d44', text: '#f5f5f5', accent: '#ff8c42' },
                { bg: '#16213e', text: '#eeeeee', accent: '#e94560' }
            ],
            psychology: [
                { bg: '#16213e', text: '#ffffff', accent: '#0f3460' },
                { bg: '#1e3a5f', text: '#f0f0f0', accent: '#4a90e2' },
                { bg: '#2c3e50', text: '#ecf0f1', accent: '#3498db' }
            ],
            history: [
                { bg: '#2c2416', text: '#f5e6d3', accent: '#d4af37' },
                { bg: '#3d2f1f', text: '#f0e5d8', accent: '#b8860b' },
                { bg: '#4a3728', text: '#ede0d4', accent: '#cd853f' }
            ],
            animals: [
                { bg: '#1e3a1e', text: '#ffffff', accent: '#4caf50' },
                { bg: '#2d4a2d', text: '#f0f0f0', accent: '#66bb6a' },
                { bg: '#1a3a1a', text: '#e8f5e9', accent: '#43a047' }
            ]
        };

        const categorySchemes = schemes[category] || schemes.space_facts;
        return categorySchemes[Math.floor(Math.random() * categorySchemes.length)];
    }

    /**
     * Get complete template variation
     * @param {string} category - Content category
     * @returns {Object} Complete template configuration
     */
    getTemplateVariation(category) {
        const colorScheme = this.getColorScheme(category);

        return {
            textPosition: this.getRandomTextPosition(),
            textAnimation: this.getRandomTextAnimation(),
            backgroundStyle: this.getRandomBackgroundStyle(),
            fontSize: this.getRandomFontSize(),
            colorScheme,

            // Additional variations
            textAlignment: Math.random() > 0.5 ? 'center' : 'left',
            lineSpacing: 1.2 + (Math.random() * 0.4), // 1.2 to 1.6
            padding: 20 + Math.floor(Math.random() * 20), // 20-40px

            // Timing variations
            fadeInDuration: 0.5 + (Math.random() * 0.5), // 0.5-1.0s
            fadeOutDuration: 0.5 + (Math.random() * 0.5),
            textDisplayDuration: 3 + (Math.random() * 2) // 3-5s per fact
        };
    }

    /**
     * Generate FFmpeg filter string from template
     * @param {Object} template - Template configuration
     * @param {string} text - Text to display
     * @param {number} duration - Video duration
     * @returns {string} FFmpeg filter string
     */
    generateFFmpegFilter(template, text, duration) {
        const { colorScheme, fontSize, textPosition, textAlignment } = template;

        // Calculate Y position based on textPosition
        let yPosition;
        switch (textPosition) {
            case 'top':
                yPosition = 'h*0.2';
                break;
            case 'bottom':
                yPosition = 'h*0.8';
                break;
            default: // center
                yPosition = '(h-text_h)/2';
        }

        // Calculate X position based on alignment
        const xPosition = textAlignment === 'center'
            ? '(w-text_w)/2'
            : 'w*0.1';

        // Escape text for FFmpeg
        const escapedText = text
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/:/g, '\\:');

        // Build filter
        const filter = `drawtext=text='${escapedText}':fontcolor=${colorScheme.text}:fontsize=${fontSize}:box=1:boxcolor=${colorScheme.bg}@0.7:boxborderw=10:x=${xPosition}:y=${yPosition}:fontfile=/Windows/Fonts/arial.ttf`;

        // Add fade effects
        const fadeIn = `fade=in:0:30`;
        const fadeOut = `fade=out:st=${duration - 1}:d=1`;

        return `${filter},${fadeIn},${fadeOut}`;
    }

    /**
     * Log template usage for tracking
     * @param {Object} template - Used template
     * @param {string} videoId - Video identifier
     */
    async logTemplateUsage(template, videoId) {
        try {
            const logDir = path.join(process.cwd(), 'data', 'template-logs');
            await fs.mkdir(logDir, { recursive: true });

            const logEntry = {
                videoId,
                template,
                timestamp: new Date().toISOString()
            };

            const logFile = path.join(logDir, `template_${Date.now()}.json`);
            await fs.writeFile(logFile, JSON.stringify(logEntry, null, 2));
        } catch (error) {
            console.warn('Failed to log template usage:', error.message);
        }
    }
}

export default TemplateVariation;
