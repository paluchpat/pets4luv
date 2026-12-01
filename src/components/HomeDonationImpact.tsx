import Link from 'next/link'
import { Gift, HandHeart, House, Soup, SprayCan, Stethoscope } from 'lucide-react'
import styles from './HomeDonationImpact.module.css'

const donationUses = [
  {
    icon: Stethoscope,
    title: 'Veterinary care',
    description: 'Monetary donations help cover veterinary costs for the cats in our care.',
  },
  {
    icon: House,
    title: 'Housing',
    description: 'Help us provide quarantine space for pregnant mamas and newborn kittens.',
  },
  {
    icon: Soup,
    title: 'Cat food',
    description: 'We prefer Purina One Select and welcome any unopened wet or dry cat food.',
  },
  {
    icon: SprayCan,
    title: 'Litter and cleaning supplies',
    description: 'Cat litter, trash bags, paper towels, and sponges help keep the cats’ spaces clean.',
  },
  {
    icon: Gift,
    title: 'Gift cards',
    description: 'Gift cards from pet supply stores and other retailers help us buy supplies as needed.',
  },
  {
    icon: HandHeart,
    title: 'Give your time',
    description: <>You can <Link href="/info/volunteering">volunteer</Link> to help care for the cats and keep the rescue running.</>,
  },
]

export function HomeDonationImpact() {
  return (
    <section className={styles.section} aria-labelledby="donation-impact-title">
      <h2 id="donation-impact-title" className={styles.title}>How your donation helps</h2>
      <p className={styles.intro}>
        Help us care for the cats at Pets4Luv by giving money, supplies, gift cards, or your time.
      </p>
      <ul className={styles.uses} role="list">
        {donationUses.map(({ icon: Icon, title, description }) => (
          <li key={title} className={styles.use}>
            <Icon aria-hidden="true" strokeWidth={1.6} />
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <Link className="button donate-button" href="/donate">Donate</Link>
        <Link className="text-link" href="/donate#supplies-needed">See supplies needed</Link>
      </div>
    </section>
  )
}
