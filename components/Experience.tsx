import React from 'react';

const Experience = () => {
  return (
    <section className="py-xl px-sm md:px-xl reveal" id="experience">
      <div className="max-w-container-max mx-auto">
        <div className="flex flex-col items-start mb-xl">
          <h2 className="font-headline-md text-headline-md text-primary">Previous Experience</h2>
          <p className="text-on-surface-variant mt-xs">My contributions to the community and academia.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          {/* Exp 1 */}
          <div className="p-lg bg-white/70 backdrop-blur-sm rounded-xl border border-outline-variant shadow-sm hover:border-primary hover:shadow-[0_20px_50px_rgba(0,0,0,0.10)] hover:-translate-y-2 active:scale-95 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-md">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors duration-300">Academic & Career Development Staff</h3>
                <p className="text-primary font-semibold">BEM FMIPA Universitas Padjadjaran</p>
              </div>
              <span className="text-label-caps font-label-caps text-on-surface-variant bg-surface-container px-sm py-1 rounded-full whitespace-nowrap">May 2025 – Jan 2026</span>
            </div>
            <ul className="space-y-sm">
              <li className="flex gap-sm">
                <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform duration-300">check_circle</span>
                <p className="text-body-base text-on-surface-variant">Contributed to academic initiatives and career development programs designed to support students within the Faculty of Mathematics and Natural Sciences.</p>
              </li>
              <li className="flex gap-sm">
                <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform duration-300">check_circle</span>
                <p className="text-body-base text-on-surface-variant">Collaborated with cross-functional teams to organize workshops, seminars, and professional development activities aimed at enhancing students' technical competencies, career readiness, and employability.</p>
              </li>
            </ul>
          </div>
          {/* Exp 2 */}
          <div className="p-lg bg-white/70 backdrop-blur-sm rounded-xl border border-outline-variant shadow-sm hover:border-primary hover:shadow-[0_20px_50px_rgba(0,0,0,0.10)] hover:-translate-y-2 active:scale-95 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-md">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors duration-300">Scientific Affairs Department</h3>
                <p className="text-primary font-semibold">Himpunan Mahasiswa Teknik Informatika (HIMATIF)</p>
              </div>
              <span className="text-label-caps font-label-caps text-on-surface-variant bg-surface-container px-sm py-1 rounded-full whitespace-nowrap">Feb 2026 – Present</span>
            </div>
            <ul className="space-y-sm">
              <li className="flex gap-sm">
                <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform duration-300">check_circle</span>
                <p className="text-body-base text-on-surface-variant">Assisted in coordinating academic events, knowledge-sharing sessions, and educational programs that fostered intellectual growth and strengthened the academic community among fellow students.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
