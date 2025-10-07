import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import Hero from '../Components/Hero';
import Introduction from '../Components/Introduction';
import Features from '../Components/Features';
import Testimonials from '../Components/Testimonials';

function HomePage() {
  return (
    <div>
      <Hero/>
      <Introduction/>
      <Features/>
      <Testimonials/>
    </div>
  );
}

export default HomePage;
