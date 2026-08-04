import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { personalInfo, socialLinks } from '../../data/portfolioData';
import { useFirestoreSingleDoc } from '../../cms/hooks/useFirestoreSingleDoc';
import { useFirestoreCrud } from '../../cms/hooks/useFirestoreCrud';

const Navbar = ({ splashDone = true }) => {
    const { data: profileData, subscribe: subscribeProfile } = useFirestoreSingleDoc('profile', 'main');
    const { data: navbarItemsData, subscribe: subscribeNavbar } = useFirestoreCrud('navbarItems', { orderByField: 'order', orderDirection: 'asc' });

    useEffect(() => {
        const unsubscribeProfile = subscribeProfile();
        const unsubscribeNavbar = subscribeNavbar();
        return () => {
            if (unsubscribeProfile) unsubscribeProfile();
            if (unsubscribeNavbar) unsubscribeNavbar();
        };
    }, [subscribeProfile, subscribeNavbar]);

    const fallbackFirstName = personalInfo.firstName || 'Abdelrahman';
    const fallbackLastName = personalInfo.lastName || 'El-bahnsy';

    let firstName = fallbackFirstName;
    let lastName = fallbackLastName;
    
    if (profileData?.fullName) {
        const nameParts = profileData.fullName.split(' ');
        firstName = nameParts[0] || fallbackFirstName;
        lastName = nameParts.slice(1).join(' ') || fallbackLastName;
    }
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('hero');

    const headerRef = useRef(null);
    const navRef = useRef(null);
    const menuOverlayRef = useRef(null);
    const menuItemsRef = useRef(null);

    const defaultNavLinks = [
        { name: 'Home', href: '#hero', id: 'hero', icon: 'fas fa-home' },
        { name: 'About', href: '#about', id: 'about', icon: 'fas fa-user' },
        { name: 'Skills', href: '#skills', id: 'skills', icon: 'fas fa-tools' },
        { name: 'Journey', href: '#journey', id: 'journey', icon: 'fas fa-route' },
        { name: 'Projects', href: '#projects', id: 'projects', icon: 'fas fa-project-diagram' },
        { name: 'Certifications', href: '#certifications', id: 'certifications', icon: 'fas fa-certificate' },
    ];

    const navLinks = React.useMemo(() => {
        if (!navbarItemsData || navbarItemsData.length === 0) return defaultNavLinks.filter(l => l.id !== 'journey');
        
        return navbarItemsData
            .filter(item => item.href !== '#contact') // Rendered natively
            .map(item => {
                const fallbackLink = defaultNavLinks.find(link => link.href === item.href) || {};
                return {
                    name: item.label || item.name || fallbackLink.name || 'Untitled',
                    href: item.href || fallbackLink.href || '#',
                    id: (item.href ? item.href.replace('#', '') : '') || fallbackLink.id || '',
                    icon: item.icon || fallbackLink.icon || 'fas fa-circle'
                };
            });
    }, [navbarItemsData]);

    const handleNavClick = (id) => {
        setActiveSection(id);
        if (isMenuOpen) toggleMenu();
    };

    // GSAP entrance animation
    useGSAP(
        () => {
            if (!headerRef.current) return;

            // Immediately set initial state to prevent flash
            gsap.set(headerRef.current, { y: -80, opacity: 0 });

            if (!splashDone) return;

            gsap.to(headerRef.current, {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power4.out',
                delay: 0.1,
            });
        },
        { scope: headerRef, dependencies: [splashDone] },
    );

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY % 2 === 0) { // Throttled check
                setIsScrolled(window.scrollY > 50);

                // Fallback for Home if scrolled to Top
                if (window.scrollY < 100) {
                    setActiveSection('hero');
                }
            }
        };

        const observerOptions = {
            threshold: [0.3], // Single threshold for better performance
            rootMargin: '-15% 0px -65% 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        }, observerOptions);

        const sections = document.querySelectorAll('section[id]');
        sections.forEach(section => observer.observe(section));

        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            observer.disconnect();
        };
    }, []);

    // Animate mobile menu open/close
    useEffect(() => {
        if (!menuOverlayRef.current || !menuItemsRef.current) return;

        if (isMenuOpen) {
            gsap.to(menuOverlayRef.current, {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: 'power4.out',
                onStart: () => {
                    menuOverlayRef.current.style.pointerEvents = 'auto';
                },
            });

            const items = menuItemsRef.current.querySelectorAll('.mobile-nav-item');
            gsap.from(items, {
                opacity: 0,
                y: 30,
                duration: 0.5,
                stagger: 0.08,
                ease: 'power4.out',
                delay: 0.2,
            });
        } else {
            gsap.to(menuOverlayRef.current, {
                opacity: 0,
                y: '-100%',
                duration: 0.4,
                ease: 'power3.in',
                onComplete: () => {
                    if (menuOverlayRef.current) {
                        menuOverlayRef.current.style.pointerEvents = 'none';
                    }
                },
            });
        }
    }, [isMenuOpen]);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
        if (!isMenuOpen) {
            document.body.classList.add('menu-open');
            document.body.style.overflow = 'hidden';
        } else {
            document.body.classList.remove('menu-open');
            document.body.style.overflow = 'auto';
        }
    };

    return (
        <>
            <header ref={headerRef} className={`fixed top-0 left-0 w-full z-[1000] transition-all duration-700 ${isScrolled ? 'pt-4' : 'pt-8'}`}>
                <div className={`mx-auto transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isScrolled ? 'max-w-[1240px] px-8' : 'page-container px-4'}`}>
                    <nav ref={navRef} className={`flex items-center justify-between px-6 py-2.5 rounded-full border transition-all duration-700 ${isScrolled ? 'bg-[rgba(10,14,23,0.98)] border-[rgba(200,162,110,0.35)] shadow-[0_15px_50px_rgba(0,0,0,0.7)]' : 'bg-transparent border-transparent'}`}>
                        {/* Logo */}
                        <a href="#" className="logo flex items-center gap-2 group shrink-0" onClick={() => handleNavClick('hero')}>
                            <span className={`font-black tracking-tighter text-white transition-all duration-500 ${isScrolled ? 'text-xl' : 'text-2xl'}`}>
                                <span className="text-[var(--clr-accent)]">&lt;</span>{firstName.charAt(0)}<span className="hidden md:inline">{firstName.slice(1).toUpperCase()}</span><span className="text-[var(--clr-accent)]">/</span>{lastName.charAt(0)}<span className="hidden md:inline">{lastName.slice(1).toUpperCase()}</span><span className="text-[var(--clr-accent)]">&gt;</span>
                            </span>
                        </a>

                        {/* Navigation Links */}
                        <ul className="hidden lg:flex items-center gap-1 xl:gap-2">
                            {navLinks.map((link, idx) => (
                                <li key={idx}>
                                    <a
                                        href={link.href}
                                        onClick={() => handleNavClick(link.id)}
                                        className={`flex items-center gap-2.5 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.12em] transition-all duration-300 ${activeSection === link.id ? 'bg-[var(--clr-accent)] text-black shadow-[0_0_20px_rgba(200,162,110,0.5)]' : 'text-[var(--clr-text-dim)] hover:text-white hover:bg-[rgba(255,255,255,0.08)]'}`}
                                    >
                                        <i className={`${link.icon} ${activeSection === link.id ? 'opacity-100 scale-110' : 'opacity-70'}`}></i>
                                        <span>{link.name}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 shrink-0">
                            <button
                                onClick={toggleMenu}
                                className="lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 focus:outline-none z-[1001] bg-[rgba(255,255,255,0.05)] rounded-full hover:bg-[rgba(255,255,255,0.12)] transition-all"
                                aria-label="Toggle Menu"
                            >
                                <span className={`w-5 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                                <span className={`w-5 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
                                <span className={`w-5 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                            </button>

                            <a
                                href="#contact"
                                onClick={() => handleNavClick('contact')}
                                className={`hidden md:flex items-center gap-2.5 px-4 md:px-6 py-2.5 text-[11px] font-black uppercase tracking-widest rounded-full transition-all duration-500 ${activeSection === 'contact' ? 'bg-white text-black ring-2 ring-white' : 'bg-[var(--clr-accent)] text-black'}`}
                            >
                                <i className="fas fa-paper-plane text-xs"></i>
                                <span className="hidden md:inline">Contact</span>
                            </a>
                        </div>
                    </nav>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <div
                ref={menuOverlayRef}
                className="fixed inset-0 z-[999] bg-[#0a0c10]/98 backdrop-blur-2xl lg:hidden"
                style={{ opacity: 0, transform: 'translateY(-100%)', pointerEvents: 'none' }}
            >
                <div ref={menuItemsRef} className="mobile-menu-content h-full flex flex-col justify-between p-12 py-32 relative z-10">
                    <ul className="flex flex-col gap-5 md:gap-6">
                        {[...navLinks, { name: 'Contact', href: '#contact', id: 'contact', icon: 'fas fa-paper-plane' }].map((link, idx) => (
                            <li key={idx} className="mobile-nav-item">
                                <a
                                    href={link.href}
                                    onClick={() => handleNavClick(link.id)}
                                    className={`flex items-center gap-3.5 md:gap-5 text-[26px] md:text-3xl font-black uppercase tracking-tighter transition-all duration-500 ${activeSection === link.id ? 'text-[var(--clr-accent)]' : 'text-white'}`}
                                >
                                    <i className={`${link.icon} text-[22px] md:text-2xl opacity-70`}></i>
                                    {link.name}
                                </a>
                            </li>
                        ))}
                    </ul>

                    <div className="mobile-menu-footer border-t border-[rgba(255,255,255,0.1)] pt-12">
                        <p className="text-[var(--clr-text-dim)] uppercase text-[10px] font-black tracking-[0.2em] mb-6">Let's Connect</p>
                        <div className="flex gap-8">
                            {socialLinks.navbarMobile.map((social, idx) => (
                                <a key={idx} href={social.link} target="_blank" rel="noopener noreferrer" className="text-[35px] md:text-3xl text-white hover:text-[var(--clr-accent)] transition-all relative z-50">
                                    <i className={social.icon}></i>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
