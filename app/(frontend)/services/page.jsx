import Breadcrumbs from '@/components/Breadcrumbs'
import React from 'react'
import WhyChooseUs from './WhyChooseUs';
import hero1 from "@/public/homepage/hero1.jpg"
import Contact from '@/homepage/Contact';
import GeneralConstruction from './GeneralConstruction';
import WindTurbineSection from './WindTurbineSection';
import AllServicesSlider from './AllServicesSlider';

export default function page() {
  return (
    <div>
      <Breadcrumbs
        breadcrumbImage={hero1}
        title="Services"
        breadcrumbLabel="Services"
        parentPages={[
          { label: "Home", href: "/" },
        ]}
      />
      <GeneralConstruction />
      <AllServicesSlider />
      <WindTurbineSection />
      <WhyChooseUs />
      <Contact />
    </div>
  )
}
