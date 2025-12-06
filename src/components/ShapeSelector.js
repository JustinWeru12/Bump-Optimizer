export const ShapeSelector = ({ id, value, onChange }) => {
    const options = [
        { id: 'flat', label: 'Flat', icon: '<path d="M2 12h20" stroke="currentColor" stroke-width="2"/>' },
        { id: 'circular', label: 'Circular', icon: '<path d="M2 16a10 10 0 0 1 20 0" stroke="currentColor" stroke-width="2"/>' },
        { id: 'parabolic', label: 'Parabolic', icon: '<path d="M2 16q10 -12 20 0" stroke="currentColor" stroke-width="2"/>' }
    ];

    // We render raw HTML, but we need to attach events later. 
    // Since we are using innerHTML in main, we'll use a global delegate or unique IDs.
    // Let's use unique IDs and a data-attribute.
    
    return `
    <div class="mb-6">
        <label class="block text-sm font-medium text-text-secondary mb-3">Bump Shape</label>
        <div class="grid grid-cols-3 gap-3" id="${id}-container">
            ${options.map(opt => `
                <button 
                    class="shape-btn flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${value === opt.id ? 'border-brand-primary bg-brand-primarySoft text-brand-primary' : 'border-neutral-border bg-neutral-surface hover:border-brand-primarySoft text-text-secondary'}"
                    data-value="${opt.id}"
                    onclick="document.dispatchEvent(new CustomEvent('shape-change', { detail: '${opt.id}' }))"
                >
                    <svg class="w-8 h-8 mb-2" viewBox="0 0 24 24" fill="none">
                        ${opt.icon}
                    </svg>
                    <span class="text-xs font-medium">${opt.label}</span>
                </button>
            `).join('')}
        </div>
    </div>
    `;
};

