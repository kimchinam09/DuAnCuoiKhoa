import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { unsplashUrl } from '../../utils/image'
import { ArrowRightIcon } from '../Icons'

const AUTH_IMAGE = unsplashUrl('photo-1518780664697-55e3ad937233', 1200)

interface AuthCardProps {
  title: string
  children: ReactNode
  switchTo: string
  switchLabel: string
}

const AuthCard = ({ title, children, switchTo, switchLabel }: AuthCardProps) => (
  <div className="grid bg-soft lg:min-h-[640px] lg:grid-cols-2">
    <div className="relative hidden lg:block">
      <img src={AUTH_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
    </div>
    <div className="flex items-center justify-center px-4 py-10 sm:py-16">
      <section className="w-full max-w-md animate-fade-in rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold">{title}</h1>
        {children}
        <Link to={switchTo} className="btn-outline mt-4 w-full" aria-label={switchLabel}>
          {switchLabel}
          <ArrowRightIcon />
        </Link>
      </section>
    </div>
  </div>
)

export default AuthCard
