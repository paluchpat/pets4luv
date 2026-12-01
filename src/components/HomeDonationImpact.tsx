import Link from 'next/link'
import { Gift, House, Soup, Stethoscope } from 'lucide-react'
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
    icon: Gift,
    title: 'Gift cards',
    description: 'Gift cards from pet supply stores and other retailers help us buy supplies as needed.',
  },
]

export function HomeDonationImpact() {
  return (
    <section className={styles.section} aria-labelledby="donation-impact-title">
      <h2 id="donation-impact-title" className={styles.title}>How your donation helps</h2>
      <p className={styles.intro}>
        Help us care for the cats at Pets4Luv with a monetary donation, supplies, or gift cards.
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
