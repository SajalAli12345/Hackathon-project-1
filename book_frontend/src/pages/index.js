import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

import Heading from '@theme/Heading';
import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/intro">
            Get Started - 5min ⏱️
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`Hello from ${siteConfig.title}`}
      description="Description will go into a meta tag in <head />">
      <HomepageHeader />
      <main>
        <HomepageFeatures />

        {/* Featured Content Section */}
        <section className={styles.featuresSection}>
          <div className="container">
            <div className="row">
              <div className="col col--4">
                <div className={styles.featureCard}>
                  <h3>Module 1: ROS 2 Basics</h3>
                  <p>Learn the fundamentals of Robot Operating System 2, including nodes, topics, and services.</p>
                  <Link to="/docs/module-1-ros2-basics">Explore →</Link>
                </div>
              </div>
              <div className="col col--4">
                <div className={styles.featureCard}>
                  <h3>Module 2: Digital Twin</h3>
                  <p>Understand physics simulation with Gazebo and high-fidelity interaction with Unity.</p>
                  <Link to="/docs/module-2-digital-twin">Explore →</Link>
                </div>
              </div>
              <div className="col col--4">
                <div className={styles.featureCard}>
                  <h3>Module 3: AI Brain</h3>
                  <p>Implement NVIDIA Isaac for perception, VSLAM, and navigation in humanoid robotics.</p>
                  <Link to="/docs/module-3-isaac-ai-brain">Explore →</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Start Guide Section */}
        <section className={styles.quickStartSection}>
          <div className="container padding-horiz--md">
            <h2>Quick Start Guide</h2>
            <div className="row">
              <div className="col col--4">
                <h3>1. Set Up Environment</h3>
                <p>Install ROS 2 Humble Hawksbill and required dependencies.</p>
              </div>
              <div className="col col--4">
                <h3>2. Choose Your Module</h3>
                <p>Start with Module 1 if you're new to robotics, or jump to advanced topics.</p>
              </div>
              <div className="col col--4">
                <h3>3. Practice & Build</h3>
                <p>Work through hands-on exercises and build your own humanoid robot projects.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
