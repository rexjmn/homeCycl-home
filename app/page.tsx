import Navbar from '@/components/layout/Navbar'
import HomeExperience from '@/components/sections/HomeExperience'
import HowItWorksSection from '@/components/sections/HowItWorksSection'

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HomeExperience />
        <HowItWorksSection />
      </main>
    </>
  )
}
