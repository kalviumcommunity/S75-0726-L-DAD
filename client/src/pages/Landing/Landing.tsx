import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth/AuthContext';
import Navbar from '../../components/landing/Navbar';
import Hero from '../../components/landing/Hero';
import ValueStrip from '../../components/landing/ValueStrip';
import ProblemSection from '../../components/landing/ProblemSection';
import SolutionSection from '../../components/landing/SolutionSection';
import FeatureSection from '../../components/landing/FeatureSection';
import DashboardPreview from '../../components/landing/DashboardPreview';
import HowItWorks from '../../components/landing/HowItWorks';
import UserRoles from '../../components/landing/UserRoles';
import CTASection from '../../components/landing/CTASection';
import LandingFooter from '../../components/landing/LandingFooter';
import './landing.css';

const Landing = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Scroll to top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleViewDashboard = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] font-sans antialiased text-slate-800 dark:text-slate-100 flex flex-col">
      {/* Navigation */}
      <Navbar isAuthenticated={isAuthenticated} onViewDashboard={handleViewDashboard} />

      {/* Main Content Sections */}
      <main className="flex-grow">
        {/* Hero Section */}
        <Hero isAuthenticated={isAuthenticated} onViewDashboard={handleViewDashboard} />

        {/* Value/Trust Strip */}
        <ValueStrip />

        {/* Problem Section */}
        <ProblemSection />

        {/* Solution Section */}
        <SolutionSection />

        {/* Features Section */}
        <FeatureSection />

        {/* Dashboard Preview Section */}
        <DashboardPreview />

        {/* How It Works Section */}
        <HowItWorks />

        {/* User Roles Section */}
        <UserRoles />

        {/* Call to Action Section */}
        <CTASection isAuthenticated={isAuthenticated} onViewDashboard={handleViewDashboard} />
      </main>

      {/* Footer */}
      <LandingFooter isAuthenticated={isAuthenticated} onViewDashboard={handleViewDashboard} />
    </div>
  );
};

export default Landing;
