import React from 'react';
import HeroSection from '../components/HeroSection';
import Categories from '../components/Categories';
import FeaturedInternships from '../components/FeaturedInternships';
import HowItWorks from '../components/HowItWorks';
import AboutUs from '../components/AboutUs';
import WhyChooseUs from '../components/WhyChooseUs';
import Testimonials from '../components/Testimonials';
import Faqs from '../components/Faqs';
import CTA from '../components/CTA';

const Home = () => {
  return (
    <>
      <HeroSection />
      <FeaturedInternships />
      <HowItWorks />
      <AboutUs />
      <WhyChooseUs />
      <Categories />
      <Testimonials />
      <Faqs />
      <CTA />
    </>
  );
};

export default Home;
