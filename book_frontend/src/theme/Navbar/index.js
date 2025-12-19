import React, { useState, useEffect } from 'react';
import Navbar from '@theme-original/Navbar';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useLocation } from '@docusaurus/router';
import clsx from 'clsx';

import styles from './styles.module.css';

function EnhancedNavbar(props) {
  const { siteConfig } = useDocusaurusContext();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(location.pathname);

  useEffect(() => {
    setCurrentPath(location.pathname);
  }, [location.pathname]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Determine active nav item based on current path
  const getActiveNavItem = (path) => {
    if (path.includes('/docs/module-1')) return 'module-1';
    if (path.includes('/docs/module-2')) return 'module-2';
    if (path.includes('/docs/module-3')) return 'module-3';
    if (path.includes('/docs/module-4')) return 'module-4';
    if (path === '/docs/' || path === '/docs') return 'home';
    return 'other';
  };

  const activeNavItem = getActiveNavItem(currentPath);

  return (
    <Navbar {...props}>
      <div className={styles.navbarEnhancements}>
        {/* Breadcrumbs for content hierarchy */}
        {currentPath.includes('/docs/') && (
          <nav className={styles.breadcrumbs} aria-label="breadcrumb">
            <Link to="/" className={styles.breadcrumbLink}>
              Home
            </Link>
            <span className={styles.breadcrumbSeparator}>/</span>
            {currentPath.includes('/module-1') && (
              <>
                <Link to="/docs/module-1-ros2-basics" className={styles.breadcrumbLink}>
                  Module 1
                </Link>
                <span className={styles.breadcrumbSeparator}>/</span>
              </>
            )}
            {currentPath.includes('/module-2') && (
              <>
                <Link to="/docs/module-2-digital-twin" className={styles.breadcrumbLink}>
                  Module 2
                </Link>
                <span className={styles.breadcrumbSeparator}>/</span>
              </>
            )}
            {currentPath.includes('/module-3') && (
              <>
                <Link to="/docs/module-3-isaac-ai-brain" className={styles.breadcrumbLink}>
                  Module 3
                </Link>
                <span className={styles.breadcrumbSeparator}>/</span>
              </>
            )}
            {currentPath.includes('/module-4') && (
              <>
                <Link to="/docs/module-4-vla-integration" className={styles.breadcrumbLink}>
                  Module 4
                </Link>
                <span className={styles.breadcrumbSeparator}>/</span>
              </>
            )}
          </nav>
        )}

        {/* Visual indicators for current location */}
        <div className={styles.locationIndicator}>
          <div className={clsx(
            styles.navItemIndicator,
            activeNavItem === 'module-1' && styles.active
          )}>
            <Link
              to="/docs/module-1-ros2-basics"
              className={clsx(
                styles.navItemLink,
                activeNavItem === 'module-1' && styles.active
              )}
            >
              Module 1
            </Link>
          </div>
          <div className={clsx(
            styles.navItemIndicator,
            activeNavItem === 'module-2' && styles.active
          )}>
            <Link
              to="/docs/module-2-digital-twin"
              className={clsx(
                styles.navItemLink,
                activeNavItem === 'module-2' && styles.active
              )}
            >
              Module 2
            </Link>
          </div>
          <div className={clsx(
            styles.navItemIndicator,
            activeNavItem === 'module-3' && styles.active
          )}>
            <Link
              to="/docs/module-3-isaac-ai-brain"
              className={clsx(
                styles.navItemLink,
                activeNavItem === 'module-3' && styles.active
              )}
            >
              Module 3
            </Link>
          </div>
          <div className={clsx(
            styles.navItemIndicator,
            activeNavItem === 'module-4' && styles.active
          )}>
            <Link
              to="/docs/module-4-vla-integration"
              className={clsx(
                styles.navItemLink,
                activeNavItem === 'module-4' && styles.active
              )}
            >
              Module 4
            </Link>
          </div>
        </div>
      </div>
    </Navbar>
  );
}

export default EnhancedNavbar;