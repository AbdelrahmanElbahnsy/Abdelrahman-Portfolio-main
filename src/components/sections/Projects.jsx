import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Keyboard, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import ProjectModal from '../ui/ProjectModal';
import ProjectCard from '../ui/ProjectCard';
import { projects as localProjects, projectArabicByRepo } from '../../data/portfolioData';
import { normalizeProjectTechnologies } from '../../utils/projectTechnologies';
import { useFirestoreCrud } from '../../cms/hooks/useFirestoreCrud';
import { useLanguage } from '../../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

const getProjectRepo = (project) => {
  if (typeof project?.repo === 'string' && project.repo.trim().length > 0) return project.repo.trim();
  if (typeof project?.github === 'string' && project.github.trim().length > 0) return project.github.trim();
  return '';
};

const getProjectKey = (project, index) => project.id ?? getProjectRepo(project) ?? `project-${index}`;

// Firestore orderBy('order') silently excludes documents that lack the
// 'order' field, and the admin project form does not set one — so fetch
// unordered and sort here: explicit order first, then oldest first.
const getCreatedAtMillis = (project) => {
  const value = project?.createdAt;
  if (!value) return Number.MAX_SAFE_INTEGER;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

const sortProjects = (list) => [...list].sort((a, b) => {
  const orderA = Number.isFinite(a?.order) ? a.order : Number.MAX_SAFE_INTEGER;
  const orderB = Number.isFinite(b?.order) ? b.order : Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) return orderA - orderB;
  return getCreatedAtMillis(a) - getCreatedAtMillis(b);
});

// Firestore project documents carry no Arabic fields yet, so fill
// titleAr/descAr from local data (original four) and the Arabic map
// (newer six), matched by repository URL.
const arabicByRepo = {
  ...Object.fromEntries(localProjects.map((p) => [p.repo, { titleAr: p.titleAr, descAr: p.descAr }])),
  ...projectArabicByRepo,
};

const normalizeProject = (project, index, t) => ({
  ...project,
  titleAr: project.titleAr || arabicByRepo[getProjectRepo(project)]?.titleAr,
  descAr: project.descAr || project.descriptionAr || arabicByRepo[getProjectRepo(project)]?.descAr,
  id: getProjectKey(project, index),
  title: project.title || (t ? t('Untitled Project') : 'Untitled Project'),
  description: project.description || project.desc || (t ? t('No description available.') : 'No description available.'),
  // Empty string = no image; card/modal render a generated cover instead.
  image: typeof project.image === 'string' ? project.image.trim() : '',
  repo: getProjectRepo(project),
  technologies: normalizeProjectTechnologies(project),
});

const Projects = () => {
  const { t, language } = useLanguage();
  const [selectedProject, setSelectedProject] = useState(null);
  const { data: firestoreProjects, loading, error, subscribe } = useFirestoreCrud('projects');

  const sectionRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribe();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [subscribe]);

  const projects = useMemo(() => {
    const dataToUse = sortProjects((firestoreProjects && firestoreProjects.length > 0) ? firestoreProjects : localProjects);
    
    return dataToUse.map(proj => {
      return {
        ...proj,
        github: proj.github || '#',
        demo: proj.demo || '#',
        image: proj.image || null,
        tags: proj.tags || []
      };
    }).map((proj, idx) => normalizeProject(proj, idx, t));
  }, [firestoreProjects, t]);

  const handleOpenProject = useCallback((project) => setSelectedProject(project), []);
  const handleCloseProject = useCallback(() => setSelectedProject(null), []);

  const activeProject = useMemo(() => {
    if (!selectedProject) return null;
    return projects.find((p) => p.id === selectedProject.id) ?? normalizeProject(selectedProject, 0, t);
  }, [selectedProject, projects, t]);

  useGSAP(
    () => {
      const subtitleEl = headerRef.current?.querySelector('.section-subtitle');
      const titleEl = headerRef.current?.querySelector('.section-title');
      const swiperContainer = sectionRef.current?.querySelector('.projects-swiper-container');

      gsap.set([subtitleEl, titleEl].filter(Boolean), { opacity: 0, y: 30 });
      if (swiperContainer) gsap.set(swiperContainer, { opacity: 0, y: 50 });

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', toggleActions: 'play none none none' },
      });

      tl.to(subtitleEl, { opacity: 1, y: 0, duration: 0.4 })
        .to(titleEl, { opacity: 1, y: 0, duration: 0.5 }, '-=0.15');
        
      if (swiperContainer) {
        tl.to(swiperContainer, { opacity: 1, y: 0, duration: 0.8 }, '-=0.2');
      }
    },
    { scope: sectionRef }
  );

  return (
    <>
      <section
        id="projects"
        ref={sectionRef}
        className="relative bg-transparent text-[var(--theme-text)] py-7 md:py-8 lg:py-10 overflow-hidden w-full"
      >
        {/* Header */}
        <div ref={headerRef} className="section-header text-center px-8 mb-16 flex-shrink-0 z-10 relative">
          <span className="section-subtitle mb-2 block font-mono text-sm font-bold tracking-widest text-[var(--theme-accent)]">
            [ {t('Projects Architecture')} ]
          </span>
          <h2 className="section-title text-4xl font-black tracking-tight text-[var(--theme-text)] drop-shadow-md md:text-5xl">
            {t('Featured Systems')}
          </h2>
        </div>

        {/* Standard Swiper Container or States */}
        <div className="container mx-auto px-4 md:px-8 w-full max-w-[1400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center text-[var(--theme-accent)] min-h-[400px]">
              <i className="fas fa-spinner fa-spin text-4xl mb-4"></i>
              <p>{t('Loading projects...')}</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center text-red-500 bg-red-500/10 p-6 rounded-2xl border border-red-500/20 min-h-[400px]">
              <i className="fas fa-exclamation-triangle text-3xl mb-3"></i>
              <p>{t('Failed to load projects')}</p>
              <p className="text-sm opacity-80 mt-2">{error}</p>
            </div>
          ) : (
            <div className="relative group/projects-slider projects-swiper-container pt-4 px-2 md:px-16">
              
              {/* Custom Navigation Arrows */}
              <button 
                  className="projects-swiper-prev absolute left-0 md:-left-4 lg:-left-8 rtl:left-auto rtl:right-0 rtl:md:-right-4 rtl:lg:-right-8 top-1/2 -translate-y-1/2 z-10 w-12 h-12 md:w-14 md:h-14 rounded-full border-[1.5px] border-[var(--theme-border-gold)] bg-[var(--theme-surface-elevated)] text-[var(--theme-accent)] hover:text-[var(--theme-bg)] hover:bg-[var(--theme-accent)] flex items-center justify-center transition-all duration-[250ms] ease-out hover:scale-110 hover:border-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent-soft)] hover:shadow-[0_0_20px_var(--theme-accent-soft)] focus:outline-none cursor-pointer hidden md:flex"
                  aria-label="Previous project"
              >
                  <i className="fas fa-chevron-left text-xl md:text-2xl drop-shadow-[0_0_3px_var(--theme-accent-soft)] rtl:rotate-180"></i>
              </button>
              <button 
                  className="projects-swiper-next absolute right-0 md:-right-4 lg:-right-8 rtl:right-auto rtl:left-0 rtl:md:-left-4 rtl:lg:-left-8 top-1/2 -translate-y-1/2 z-10 w-12 h-12 md:w-14 md:h-14 rounded-full border-[1.5px] border-[var(--theme-border-gold)] bg-[var(--theme-surface-elevated)] text-[var(--theme-accent)] hover:text-[var(--theme-bg)] hover:bg-[var(--theme-accent)] flex items-center justify-center transition-all duration-[250ms] ease-out hover:scale-110 hover:border-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent-soft)] hover:shadow-[0_0_20px_var(--theme-accent-soft)] focus:outline-none cursor-pointer hidden md:flex"
                  aria-label="Next project"
              >
                  <i className="fas fa-chevron-right text-xl md:text-2xl drop-shadow-[0_0_3px_var(--theme-accent-soft)] rtl:rotate-180"></i>
              </button>

              <Swiper
                  dir={language === 'ar' ? 'rtl' : 'ltr'}
                  key={language}
                  modules={[Navigation, Pagination, Keyboard, Autoplay]}
                  spaceBetween={30}
                  slidesPerView={1}
                  loop={true}
                  autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                  keyboard={{ enabled: true }}
                  pagination={{ clickable: true, el: '.projects-pagination' }}
                  navigation={{
                      nextEl: '.projects-swiper-next',
                      prevEl: '.projects-swiper-prev',
                  }}
                  breakpoints={{
                      640: {
                          slidesPerView: 1,
                          spaceBetween: 20,
                      },
                      768: {
                          slidesPerView: 2,
                          spaceBetween: 30,
                      },
                      1024: {
                          slidesPerView: 3,
                          spaceBetween: 40,
                      }
                  }}
                  className="projects-swiper overflow-hidden py-8 px-4 md:px-0"
              >
                  {projects.map((project) => (
                      <SwiperSlide key={project.id} className="h-auto">
                          <ProjectCard project={project} onClickDetails={handleOpenProject} />
                      </SwiperSlide>
                  ))}
              </Swiper>
              
              <div className="projects-pagination mt-8 flex justify-center"></div>
            </div>
          )}
        </div>
      </section>

      <ProjectModal project={activeProject} onClose={handleCloseProject} />

      <style dangerouslySetInnerHTML={{ __html: `
          .projects-pagination .swiper-pagination-bullet {
              background: var(--theme-text-muted);
              opacity: 0.3;
              transition: all 0.3s ease;
          }
          .projects-pagination .swiper-pagination-bullet-active {
              background: var(--theme-accent);
              opacity: 1;
              width: 25px;
              border-radius: 5px;
          }
      ` }} />
    </>
  );
};

export default Projects;
