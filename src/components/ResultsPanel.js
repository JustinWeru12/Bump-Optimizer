export const ResultsPanel = () => {
  return `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
       <!-- Time Penalty Card (Hero) -->
       <div class="bg-white rounded-card shadow-card p-6 flex flex-col justify-between relative overflow-hidden">
          <div class="z-10">
             <h4 class="text-sm font-medium text-text-secondary mb-1">Time Penalty</h4>
             <div class="flex items-baseline gap-2">
               <span id="res-penalty" class="text-display font-bold text-text-primary">0.00</span>
               <span class="text-body text-text-tertiary">seconds</span>
             </div>
             <p class="text-caption text-text-tertiary mt-2">Lost due to slowing down</p>
          </div>
          <div class="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-brand-primarySoft to-transparent opacity-50"></div>
       </div>

       <!-- Max Safe Speed Card -->
       <div class="bg-white rounded-card shadow-card p-6 flex flex-col justify-between relative overflow-hidden">
          <div class="z-10">
             <h4 class="text-sm font-medium text-text-secondary mb-1">Max Safe Speed</h4>
             <div class="flex items-baseline gap-2">
               <span id="res-safespeed" class="text-display font-bold text-text-primary">--</span>
               <span class="text-body text-text-tertiary">km/h</span>
             </div>
             <div id="res-safestatus" class="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-caption font-medium bg-neutral-surfaceMuted text-text-tertiary">
               <span class="w-2 h-2 rounded-full bg-neutral-border"></span>
               Checking...
             </div>
          </div>
       </div>
    </div>

    <!-- Detailed Stats Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
       <div class="bg-white p-4 rounded-2xl shadow-sm border border-neutral-border">
          <div class="text-caption text-text-tertiary mb-1">Total Distance</div>
          <div id="res-totaldist" class="text-h3 font-semibold text-text-primary">0 m</div>
       </div>
       <div class="bg-white p-4 rounded-2xl shadow-sm border border-neutral-border">
          <div class="text-caption text-text-tertiary mb-1">Braking Dist</div>
          <div id="res-brakedist" class="text-h3 font-semibold text-text-primary">0 m</div>
       </div>
       <div class="bg-white p-4 rounded-2xl shadow-sm border border-neutral-border">
          <div class="text-caption text-text-tertiary mb-1">Actual Time</div>
          <div id="res-actualtime" class="text-h3 font-semibold text-text-primary">0 s</div>
       </div>
       <div class="bg-white p-4 rounded-2xl shadow-sm border border-neutral-border">
          <div class="text-caption text-text-tertiary mb-1">Ideal Time</div>
          <div id="res-idealtime" class="text-h3 font-semibold text-text-primary">0 s</div>
       </div>
    </div>
  `;
};

