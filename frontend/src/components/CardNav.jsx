import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { GoArrowUpRight } from 'react-icons/go';
import { FiUser, FiLogOut } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const CardNav = ({
  logo,
  logoAlt = 'Logo',
  className = '',
  ease = 'power3.out',
  baseColor = '#fff',
  menuColor,
  buttonBgColor,
  buttonTextColor,
  fixed = false
}) => {

  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const handleLogout = async () => {
    setShowDropdown(false);
    await logout();
    navigate('/');
  };

  const toggleDropdown = () => {
    if (!showDropdown && avatarButtonRef.current) {
      const rect = avatarButtonRef.current.getBoundingClientRect();
      setPanelPosition({
        top: rect.top + rect.height / 2,
        left: rect.left - 100
      });
    }
    setShowDropdown((prev) => !prev);
  };

  // Configuration des liens pour la section Manage selon le rôle
  const getManageLinks = () => {
    const baseLinks = [
      { label: "Profile", ariaLabel: "Profile management", href: "/profile" },
    ];

    if (user?.role === 'founder') {
      baseLinks.push({ label: "Startup", ariaLabel: "Startup management", href: "/startup" });
    }

    if (user?.role === 'admin') {
      baseLinks.unshift({ label: "Admin Dashboard", ariaLabel: "Admin dashboard", href: "/admin" });
      baseLinks.push({ label: "Startup", ariaLabel: "Startup management", href: "/admin/startups" });
      baseLinks.push({ label: "News", ariaLabel: "News management", href: "/admin/news" });
    }

    return baseLinks;
  };

  const items = [
    {
      label: "Discover",
      bgColor: "#C174F2",
      textColor: "#fff",
      links: [
        { label: "Homepage", ariaLabel: "Homepage", href: "/" },
        { label: "Projects", ariaLabel: "Projects catalog", href: "/projects-catalog" },
        { label: "News", ariaLabel: "News catalog", href: "/news-catalog" },
        { label: "Events", ariaLabel: "Events calendar", href: "/events-calendar" },
      ]
    },
    {
      label: "Manage",
      bgColor: "#CB90F1",
      textColor: "#fff",
      links: getManageLinks()
    },
    {
      label: "Contact",
      bgColor: "#D5A8F2",
      textColor: "#fff",
      links: [
        { label: "My Messages", ariaLabel: "My Messages", href: "/messages" },
        { label: "About", ariaLabel: "About", href:"/about" },
        { label: "Email", ariaLabel: "Email us" },
        { label: "GitHub", ariaLabel: "GitHub", href: "https://github.com/EpitechPGE3-2025/G-SVR-500-LYN-5-1-survivor-8" },
        /* { label: "LinkedIn", ariaLabel: "LinkedIn" } */
      ]
    }
  ];
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const navRef = useRef(null);
  const cardsRef = useRef([]);
  const tlRef = useRef(null);
  const dropdownRef = useRef(null);
  const avatarButtonRef = useRef(null);
  const profilePanelRef = useRef(null);

  // Animate slide-out panel when shown (right-to-left)
  useEffect(() => {
    if (!showDropdown || !profilePanelRef.current) return;

    const panelEl = profilePanelRef.current;
    const items = panelEl.querySelectorAll('[data-menu-item]');

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelEl,
        { opacity: 0, x: 16 },
        { opacity: 1, x: 0, duration: 0.22, ease: 'power2.out' }
      );

      gsap.fromTo(
        items,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out', stagger: 0.06, delay: 0.02 }
      );
    }, panelEl);

    return () => ctx.revert();
  }, [showDropdown]);

  const calculateHeight = () => {
    const navEl = navRef.current;
    if (!navEl) return 260;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile) {
      const contentEl = navEl.querySelector('.card-nav-content');
      if (contentEl) {
        const wasVisible = contentEl.style.visibility;
        const wasPointerEvents = contentEl.style.pointerEvents;
        const wasPosition = contentEl.style.position;
        const wasHeight = contentEl.style.height;

        contentEl.style.visibility = 'visible';
        contentEl.style.pointerEvents = 'auto';
        contentEl.style.position = 'static';
        contentEl.style.height = 'auto';

        contentEl.offsetHeight;

        const topBar = 60;
        const padding = 16;
        const contentHeight = contentEl.scrollHeight;

        contentEl.style.visibility = wasVisible;
        contentEl.style.pointerEvents = wasPointerEvents;
        contentEl.style.position = wasPosition;
        contentEl.style.height = wasHeight;

        return topBar + contentHeight + padding;
      }
    }
    return 260;
  };

  const createTimeline = () => {
    const navEl = navRef.current;
    if (!navEl) return null;

    gsap.set(navEl, { height: 60, overflow: 'hidden' });
    gsap.set(cardsRef.current, { y: 50, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    tl.to(navEl, {
      height: calculateHeight,
      duration: 0.4,
      ease
    });

    tl.to(cardsRef.current, { y: 0, opacity: 1, duration: 0.4, ease, stagger: 0.08 }, '-=0.1');

    return tl;
  };

  useLayoutEffect(() => {
    const tl = createTimeline();
    tlRef.current = tl;

    return () => {
      tl?.kill();
      tlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ease]);

  useLayoutEffect(() => {
    const handleResize = () => {
      if (!tlRef.current) return;

      if (isExpanded) {
        const newHeight = calculateHeight();
        gsap.set(navRef.current, { height: newHeight });

        tlRef.current.kill();
        const newTl = createTimeline();
        if (newTl) {
          newTl.progress(1);
          tlRef.current = newTl;
        }
      } else {
        tlRef.current.kill();
        const newTl = createTimeline();
        if (newTl) {
          tlRef.current = newTl;
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpanded]);

  const toggleMenu = () => {
    const tl = tlRef.current;
    if (!tl) return;
    if (!isExpanded) {
      setIsHamburgerOpen(true);
      setIsExpanded(true);
      tl.play(0);
    } else {
      setIsHamburgerOpen(false);
      tl.eventCallback('onReverseComplete', () => setIsExpanded(false));
      tl.reverse();
    }
  };

  const setCardRef = (index) => (element) => {
    if (element) {
      cardsRef.current[index] = element;
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown &&
          avatarButtonRef.current &&
          !avatarButtonRef.current.contains(event.target) &&
          !(profilePanelRef.current && profilePanelRef.current.contains(event.target))) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  return (
    <div
      className={`card-nav-container ${fixed ? 'fixed top-0 left-0 right-0 z-50 w-full' : 'absolute left-1/2 -translate-x-1/2 w-[90%] max-w-[800px] z-[99] top-[1.2em] md:top-[2em]'} ${className}`}
    >
      <nav
        ref={navRef}
        className={`card-nav ${isExpanded ? 'open' : ''} block h-[60px] p-0 rounded-xl shadow-lg drop-shadow-lg relative overflow-hidden will-change-[height] ${fixed ? 'w-[90%] max-w-[800px] mx-auto mt-[1.2em] md:mt-[2em]' : ''}`}
        style={{
          backgroundColor: baseColor,
          boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05), 0 0 0 1px rgba(0, 0, 0, 0.05)'
        }}
      >
        <div className="card-nav-top absolute inset-x-0 top-0 h-[60px] flex items-center justify-between p-2 pl-[1.1rem] z-[2]">
          <div
            className={`hamburger-menu ${isHamburgerOpen ? 'open' : ''} group h-full flex flex-col items-center justify-center cursor-pointer gap-[6px] order-2 md:order-none`}
            onClick={toggleMenu}
            role="button"
            aria-label={isExpanded ? 'Close menu' : 'Open menu'}
            tabIndex={0}
            style={{ color: menuColor || '#000' }}
          >
            <div
              className={`hamburger-line w-[30px] h-[2px] bg-current transition-[transform,opacity,margin] duration-300 ease-linear [transform-origin:50%_50%] ${
                isHamburgerOpen ? 'translate-y-[4px] rotate-45' : ''
              } group-hover:opacity-75`}
            />
            <div
              className={`hamburger-line w-[30px] h-[2px] bg-current transition-[transform,opacity,margin] duration-300 ease-linear [transform-origin:50%_50%] ${
                isHamburgerOpen ? '-translate-y-[4px] -rotate-45' : ''
              } group-hover:opacity-75`}
            />
          </div>

          <div className="logo-container flex items-center md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 order-1 md:order-none">
            <a className='text-xl font-semibold' href='/'>JEB <span className='pl-1 text-lg font-medium'>Incubator</span></a>
          </div>

          {isAuthenticated ? (
            <div className="relative flex items-center justify-center" ref={dropdownRef}>
              <button
                ref={avatarButtonRef}
                onClick={toggleDropdown}
                className="card-nav-avatar inline-flex items-center justify-center w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full text-white font-bold text-lg hover:shadow-lg transition-all duration-300 overflow-hidden"
                aria-label="User menu"
              >
                {user?.image_url ? (
                  <img
                    src={user.image_url}
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  '🤖'
                )}
              </button>

              {showDropdown && createPortal(
                <div
                  ref={profilePanelRef}
                  className="fixed flex items-center gap-2 px-2 py-1 rounded-lg drop-shadow-lg z-[9999]"
                  style={{
                    top: `${panelPosition.top}px`,
                    left: `${panelPosition.left}px`,
                    transform: 'translateY(-50%)',
                    backgroundColor: baseColor,
                    color: menuColor || '#000',
                    boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                  }}
                >
                  <button
                    type="button"
                    aria-label="Profile"
                    data-menu-item
                    onClick={() => { setShowDropdown(false); navigate('/profile'); }}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-gray-100/60 transition-colors"
                  >
                    <FiUser className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Sign out"
                    data-menu-item
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-red-50 text-red-600 transition-colors"
                  >
                    <FiLogOut className="w-5 h-5" />
                  </button>
                </div>,
                document.body
              )}
            </div>
          ) : (
            <Link
              type="button"
              to="/login"
              className="card-nav-cta-button hidden md:inline-flex border-0 rounded-[calc(0.75rem-0.2rem)] px-4 h-full font-medium cursor-pointer transition-colors duration-300 items-center justify-center"
              style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
            >
              Sign in
            </Link>
          )}
        </div>

        <div
          className={`card-nav-content absolute left-0 right-0 top-[60px] bottom-0 p-2 flex flex-col items-stretch gap-2 justify-start z-[1] ${
            isExpanded ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
          } md:flex-row md:items-end md:gap-[12px]`}
          aria-hidden={!isExpanded}
        >
          {(items || []).slice(0, 3).map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className="nav-card select-none relative flex flex-col gap-2 p-[12px_16px] rounded-[calc(0.75rem-0.2rem)] min-w-0 flex-[1_1_auto] h-auto min-h-[60px] md:h-full md:min-h-0 md:flex-[1_1_0%]"
              ref={setCardRef(idx)}
              style={{ backgroundColor: item.bgColor, color: item.textColor }}
            >
              <div className="nav-card-label font-normal tracking-[-0.5px] text-[18px] md:text-[22px]">
                {item.label}
              </div>
              <div className="nav-card-links mt-auto flex flex-col gap-[2px]">
                {item.links?.map((lnk, i) => {
                  if (lnk.href && lnk.href.startsWith('/')) {
                    return (
                      <Link
                        key={`${lnk.label}-${i}`}
                        to={lnk.href}
                        className="nav-card-link inline-flex items-center gap-[6px] no-underline cursor-pointer transition-opacity duration-300 hover:opacity-75 text-[15px] md:text-[16px]"
                        aria-label={lnk.ariaLabel}
                      >
                        <GoArrowUpRight className="nav-card-link-icon shrink-0" aria-hidden="true" />
                        {lnk.label}
                      </Link>
                    );
                  }

                  return (
                    <a
                      key={`${lnk.label}-${i}`}
                      className="nav-card-link inline-flex items-center gap-[6px] no-underline cursor-pointer transition-opacity duration-300 hover:opacity-75 text-[15px] md:text-[16px]"
                      href={lnk.href}
                      aria-label={lnk.ariaLabel}
                      target={lnk.href && !lnk.href.startsWith('/') ? '_blank' : undefined}
                      rel={lnk.href && !lnk.href.startsWith('/') ? 'noopener noreferrer' : undefined}
                    >
                      <GoArrowUpRight className="nav-card-link-icon shrink-0" aria-hidden="true" />
                      {lnk.label}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Spacer to prevent content clipping - only when not fixed */}
      {!fixed && <div className="h-20 md:h-24"></div>}
    </div>
  );
};

export default CardNav;
