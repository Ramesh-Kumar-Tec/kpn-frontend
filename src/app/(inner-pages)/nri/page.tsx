import AssociatePageTemplate from '@/components/templates/AssociatePageTemplate';
import InnerPageHero from '@/components/sections/InnerPageHero';
import Navbar from '@/components/layout/Navbar';
export const metadata = {
  title: 'NRI Services - KPN Promoters',
};

export default function NRIPage() {
  return (
    <>
      <div className="relative">
        <Navbar variant="hero" />
      </div>
      <InnerPageHero
        breadcrumbAtTop={true}
        tagline="GLOBAL REACH"
        title="NRI Services"
        subtitle="Seamless End-to-End Real Estate Solutions Tailored for Global Indians"
        breadcrumb="Home / Partners / NRI Services"
        description="Seamless end-to-end real estate solutions, hassle-free property management, and premium investments tailored for global Indians."
        image="/images/banners/nri_services_banner.jpg"
      />

      <AssociatePageTemplate title="NRI" />

    </>
  );
}