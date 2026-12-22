import { unsplashUrl } from '../../utils/image'
import SearchBar from '../SearchBar'

const HERO_IMAGE = unsplashUrl('photo-1449158743715-0a90ebb6d2d8', 1800)

const Hero = () => (
  <section className="bg-black pb-12 pt-4 md:pt-6">
    <div className="container-page">
      <div className="relative z-10 mx-auto max-w-4xl lg:-mb-8">
        <SearchBar variant="hero" />
      </div>
      <img src={HERO_IMAGE} fetchPriority="high" alt="Ngôi nhà gỗ giữa rừng" className="mt-4 h-72 w-full rounded-2xl object-cover md:h-[500px] lg:mt-0" />
      <p className="mt-8 text-center text-2xl font-light text-white md:text-3xl">Nhờ có AirBnb, mọi điều đều có thể</p>
    </div>
  </section>
)

export default Hero
