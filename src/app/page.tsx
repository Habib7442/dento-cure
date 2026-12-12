import {
  About,
  BeforeAfter,
  Booking,
  Doctors,
  FAQ,
  Footer,
  Hero,
  Navbar,
  Process,
  Services,
  Testimonials,
  TrustBar,
} from "@/components/sections";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <About />
        <Services />
        <BeforeAfter />
        <Doctors />
        <Process />
        <Testimonials />
        <FAQ />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
