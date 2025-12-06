export const Card = ({ title, children, className = "" }) => {
  return `
    <div class="bg-white rounded-card shadow-card p-6 ${className}">
      ${title ? `<h3 class="text-h3 font-semibold text-text-primary mb-4">${title}</h3>` : ''}
      ${children}
    </div>
  `;
};

