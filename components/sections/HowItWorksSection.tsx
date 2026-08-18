import {
  MapPin,
  Bike,
  Wrench,
  CalendarClock,
  Camera,
  ShoppingBag,
  UserPlus,
  ClipboardCheck,
  CreditCard,
  Settings2,
  Users,
} from 'lucide-react'

const CLIENT_STEPS = [
  {
    icon: MapPin,
    title: 'Adresse & connexion',
    description:
      'Entrez votre adresse ou connectez-vous : votre adresse enregistrée vous est suggérée automatiquement. Sinon, validation via un service cartographique fiable.',
  },
  {
    icon: Bike,
    title: 'Votre vélo',
    description:
      'Indiquez le modèle, l\'année et le type de cycle (classique, VAE…) pour préparer l\'intervention.',
  },
  {
    icon: Wrench,
    title: 'Opération de maintenance',
    description:
      'Sélectionnez l\'intervention souhaitée parmi les opérations disponibles.',
  },
  {
    icon: CalendarClock,
    title: 'Forfait & créneau',
    description:
      'Choisissez un forfait d\'entretien, puis un créneau horaire adapté à sa durée, disponible dans votre zone géographique.',
  },
  {
    icon: Camera,
    title: 'Photos depuis votre smartphone',
    description:
      'Ajoutez des photos pour décrire précisément l\'état de votre vélo et faciliter le diagnostic.',
  },
  {
    icon: ShoppingBag,
    title: 'Articles complémentaires',
    description:
      'Ajoutez des produits ou pièces si besoin, directement depuis l\'application.',
  },
  {
    icon: UserPlus,
    title: 'Validation & compte',
    description:
      'Confirmez votre rendez-vous. Si vous n\'avez pas encore de compte, créez-le en quelques secondes.',
  },
]

const TECH_FEATURES = [
  {
    icon: Camera,
    title: 'Photos de l\'intervention',
    description:
      'À la fin de chaque intervention, capturez une ou plusieurs photos du travail réalisé.',
  },
  {
    icon: ClipboardCheck,
    title: 'Dossier client à jour',
    description:
      'Apportez des modifications au dossier client pour un suivi complet et traçable.',
  },
  {
    icon: CreditCard,
    title: 'Paiement sur place',
    description:
      'Procédez au règlement directement depuis l\'application, en toute simplicité.',
  },
]

const ADMIN_FEATURES = [
  {
    icon: Settings2,
    title: 'Disponibilités par zone',
    description:
      'Définissez les créneaux d\'intervention par zone géographique. La durée de chaque créneau suit le forfait choisi.',
  },
  {
    icon: Users,
    title: 'Attribution intelligente',
    description:
      'Les rendez-vous sont automatiquement assignés aux techniciens selon leur secteur d\'intervention.',
  },
]

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#0a0a0a] border-t border-white/5"
    >
      {/* Background accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[64px_64px] mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[#22c55e]/6 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-32">
        {/* Problem / Solution intro */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#22c55e]/25 bg-[#22c55e]/10 px-4 py-2 text-xs font-medium tracking-widest text-[#22c55e] uppercase">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            La solution HomeCycl&apos;Home
          </span>
          <h2 className="font-heading mt-8 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Entretien vélo à domicile,{' '}
            <span className="bg-linear-to-br from-[#22c55e] via-[#4ade80] to-[#22c55e] bg-clip-text text-transparent">
              simplifié
            </span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-white/55 sm:text-xl">
            Fini les allers-retours en atelier et les créneaux imprévisibles. Notre application
            planifie vos rendez-vous de maintenance, les attribue aux techniciens de votre zone
            et adapte chaque créneau à la durée réelle de l&apos;intervention — selon le forfait
            choisi.
          </p>
        </div>

        {/* Client journey */}
        <div className="mt-24">
          <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#22c55e] uppercase">
                Parcours client
              </p>
              <h3 className="font-heading mt-2 text-3xl font-bold text-white sm:text-4xl">
                Réservez en quelques minutes
              </h3>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-white/45">
              De l&apos;adresse à la confirmation du rendez-vous, tout se fait en ligne, depuis
              votre smartphone ou ordinateur.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {CLIENT_STEPS.map((step, index) => (
              <article
                key={step.title}
                className="group relative rounded-2xl border border-white/8 bg-white/2 p-6 transition-colors duration-300 hover:border-[#22c55e]/25 hover:bg-[#22c55e]/4"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#22c55e]/20 bg-[#22c55e]/10 text-[#22c55e] transition-transform duration-300 group-hover:scale-105">
                    <step.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-white/20">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h4 className="font-heading text-lg font-semibold text-white">{step.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-white/50">{step.description}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Technician + Admin split */}
        <div className="mt-24 grid gap-8 lg:grid-cols-2">
          {/* Technicians */}
          <div className="rounded-3xl border border-white/8 bg-linear-to-br from-white/3 to-transparent p-8 sm:p-10">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#22c55e] uppercase">
              Côté technicien
            </p>
            <h3 className="font-heading mt-2 text-2xl font-bold text-white sm:text-3xl">
              Intervention clôturée en toute confiance
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/45">
              À la fin de chaque rendez-vous, le technicien documente son travail et finalise
              l&apos;intervention directement sur le terrain.
            </p>
            <ul className="mt-8 flex flex-col gap-5">
              {TECH_FEATURES.map((feature) => (
                <li key={feature.title} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#22c55e]/20 bg-[#22c55e]/10 text-[#22c55e]">
                    <feature.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium text-white">{feature.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/45">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Admins */}
          <div className="rounded-3xl border border-[#22c55e]/15 bg-[#22c55e]/5 p-8 sm:p-10">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#22c55e] uppercase">
              Côté administrateur
            </p>
            <h3 className="font-heading mt-2 text-2xl font-bold text-white sm:text-3xl">
              Pilotage par zone géographique
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/45">
              Les administrateurs configurent les disponibilités et laissent l&apos;application
              orchestrer l&apos;attribution des techniciens.
            </p>
            <ul className="mt-8 flex flex-col gap-5">
              {ADMIN_FEATURES.map((feature) => (
                <li key={feature.title} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#22c55e]/30 bg-[#22c55e]/15 text-[#22c55e]">
                    <feature.icon className="h-5 w-5" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium text-white">{feature.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/45">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* CTA */}
        <div
          id="contact"
          className="mt-24 rounded-3xl border border-white/8 bg-white/2 px-8 py-12 text-center sm:px-12 sm:py-16"
        >
          <h3 className="font-heading text-3xl font-bold text-white sm:text-4xl">
            Prêt à entretenir votre vélo chez vous ?
          </h3>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/50">
            Réservez votre créneau en quelques clics. Un technicien qualifié interviendra à
            l&apos;adresse indiquée, dans votre zone, au moment qui vous convient.
          </p>
          <a
            href="#contact"
            className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#22c55e] px-8 py-4 text-base font-semibold text-black shadow-lg shadow-[#22c55e]/25 transition-all duration-200 hover:scale-105 hover:bg-[#16a34a] active:scale-95"
          >
            Prendre rendez-vous
          </a>
        </div>
      </div>
    </section>
  )
}
