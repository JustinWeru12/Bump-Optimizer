export const SliderControl = ({ id, label, min, max, step, value, unit }) => {
  return `
    <div class="mb-4 slider-control" data-id="${id}">
      <div class="flex justify-between items-center mb-2">
        <label for="${id}-slider" class="text-sm font-medium text-text-secondary">${label}</label>
        <span class="text-caption font-bold text-brand-primary bg-brand-primarySoft px-2 py-0.5 rounded-full">${value} ${unit}</span>
      </div>
      <div class="flex items-center gap-4">
        <input 
          type="range" 
          id="${id}-slider" 
          min="${min}" 
          max="${max}" 
          step="${step}" 
          value="${value}"
          class="w-full h-2 bg-neutral-border rounded-lg appearance-none cursor-pointer"
        >
      </div>
    </div>
  `;
};

