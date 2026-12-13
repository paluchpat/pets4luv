import { pageMetadata } from '@/lib/seo'
import { getWebsiteSettings } from '@/lib/content'
import { phoneHref as contactPhoneHref } from '@/lib/website-settings'

export const metadata = pageMetadata({
  title: 'Forms and applications',
  description: 'Find Pets4Luv forms for adopting and volunteering.',
  path: '/applications',
})
export const dynamic = 'force-dynamic'

type Application = { title: string; url: string }
type ApplicationGroup = { id: string; title: string; forms: Application[] }

export default async function ApplicationsPage() {
  const settings = await getWebsiteSettings()
  const groups: ApplicationGroup[] = [
    {
      id: 'adopt', title: 'Adopt',
      forms: [
        { title: 'Cat adoption', url: settings.catAdoptionApplicationUrl },
        { title: 'Dog adoption', url: settings.dogAdoptionApplicationUrl },
      ],
    },
    {
      id: 'volunteer', title: 'Volunteer',
      forms: [
        { title: 'General volunteering', url: settings.volunteerApplicationUrl },
        { title: 'Community service', url: settings.communityServiceApplicationUrl },
      ],
    },
  ]
  const visibleGroups = groups.map(group => ({
    ...group, forms: group.forms.filter(form => form.url),
  })).filter(group => group.forms.length)
  const email = settings.emailAddress
  const phone = settings.phone
  const phoneHref = contactPhoneHref(phone)
  return <main id="main" className="page-shell information-page applications-page">
    <div className="page-intro">
      <h1>Applications</h1>
      <p>Apply online to adopt or volunteer. If you have questions, call <a href={phoneHref}>{phone}</a> or email <a href={`mailto:${email}`}>{email}</a>.</p>
    </div>
    <nav className="application-jump-links" aria-label="Application categories">
      {visibleGroups.map(({ id, title }) => <a key={id} className="button secondary" href={`#${id}`}>{title}</a>)}
    </nav>
    {visibleGroups.map(({ id, title, forms }) => <section key={id} id={id} className="application-group" tabIndex={-1} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <ul className="application-list" role="list">
        {forms.map(({ title, url }) => <li key={title}>
          <h3>{title}</h3>
          <div className="application-actions">
            <a className="button secondary" href={url} aria-label={`Apply online for ${title}`}>Apply online</a>
          </div>
        </li>)}
      </ul>
    </section>)}
  </main>
}
