import { missionStatement, cleaningSupplies, preferredCatFood } from '../src/lib/outreach-copy'
import { bold, body, paragraph, heading, link, bulletedList } from './rich-text-seeds'
import type { Payload } from 'payload'
import type { Page } from '../src/payload-types'

const contact = {
  slug: 'contact',
  title: 'Contact Pets4Luv',
  body: body(
    paragraph('We are glad you are here. Whether you are hoping to meet an animal or find a way to help, you can start by exploring our adoption and volunteering information.'),
  ),
}

export const donateCatFood = `If you'd like to send food we need wet/dry cat food, we prefer ${preferredCatFood} but will accept any unopened food.`

export const aboutIntroduction = [
  paragraph(bold(missionStatement)),
  paragraph(bold('Pets4Luv Foundation is a registered 501(c)(3) nonprofit animal rescue. We have no paid board members and most of our staff are volunteers. We receive no government funding; all of our funding comes from private donations.')),
  paragraph('Our primary focus is the rescue, rehabilitation and rehoming of animals that are injured, ill, disabled or senior. Together, our team has extensive experience socializing feral or previously outdoor cats and helping them become loving companions.'),
  paragraph('Our staff will get to know you and work tirelessly to find your perfect match. You may start out interested in a kitten and find that you’ve fallen in love with one of our seniors. There’s nothing more rewarding than giving an animal that’s been surrendered by their family a soft, loving place to land. You will find that they are the most loving and grateful companions. It is our honor to find you a furbaby to share your life with. And yes, even seniors are furbabies!'),
  paragraph(
    'Ready to meet your match? ', link('Adopt a Pets4Luv animal', '/animals'),
    ', or ', link('make a donation', '/donate'),
    ' to help us keep rescuing, rehabilitating and rehoming animals in need. Because we run on private donations alone, every gift makes a difference.',
  ),
  paragraph(bold('Our rescue is located at {{address}}.')),
]

export const initialPages = [
  {
    slug: 'donate', title: 'Donate to Pets4Luv',
    body: body(
      heading('How your donation helps'),
      paragraph('Any donation, whether it’s money or supplies, helps us care for the cats and dogs at Pets4Luv. Your gifts help cover veterinary costs and provide food, litter, cleaning supplies, and toys. They also help us provide separate housing for cats and quarantine space for dogs.'),
      heading('Supplies needed'),
      paragraph('We accept material and monetary donations.'),
      paragraph('We can use gift cards as well for: Staples, Office Max, Pet Supplies Plus, Petsmart, Animal Pantry, PetValu, Amazon.com, Wal-Mart, BJ’s, or Costco.'),
      paragraph('We are always in need of monetary donations to help cover veterinary costs for our Pets4Luv animals.'),
      paragraph(donateCatFood),
      paragraph('It can be shipped or dropped off to: ', bold('{{address}}')),
      { ...heading('Cleaning supplies'), tag: 'h3' },
      bulletedList(cleaningSupplies),
      paragraph('Most of all we need kind, caring people to ', link('volunteer', '/info/volunteering'), ' with us. If you have the desire to help we have a place for you.'),
      paragraph('Receipts for your tax deductible donation are available upon request.'),
    ),
  },
  contact,
  {
    slug: 'about', title: 'About Pets4Luv',
    body: body(
      ...aboutIntroduction,
      heading('Contact us'),
      paragraph('If you have questions about Pets4Luv, call ', link('{{phone}}', '{{phoneHref}}'), ' or email ', link('{{emailAddress}}', '{{emailHref}}'), '.'),
      paragraph('Looking for your next companion? ', link('Meet our adoptable animals', '/animals'), '.'),
    ),
  },
  {
    slug: 'medical', title: 'Medical Assistance',
    body: body(
      paragraph('If cost is a barrier to necessary, non-routine veterinary care for your pet, please ask us about medical assistance.'),
      paragraph('To ask about an application, call ', link('{{phone}}', '{{phoneHref}}'), ' or email ', link('{{emailAddress}}', '{{emailHref}}'), '. You can also find the request on our ', link('Applications page', '/applications#get-help'), '.'),
    ),
  },
] as const

/** Create only missing starter pages. Published edits and pending drafts always win. */
export async function seedMissingPage(payload: Payload, page: Pick<Page, 'title' | 'slug' | 'body'>): Promise<'created' | 'preserved'> {
  for (const draft of [false, true]) {
    const { totalDocs } = await payload.find({ collection: 'pages', draft, depth: 0, select: {}, limit: 1, where: { slug: { equals: page.slug } } })
    if (totalDocs) return 'preserved'
  }
  await payload.create({ collection: 'pages', data: { ...page, _status: 'published' } })
  return 'created'
}

export async function seedPages(payload: Payload): Promise<{ created: string[] }> {
  const created: string[] = []
  for (const page of initialPages) if (await seedMissingPage(payload, page) === 'created') created.push(page.slug)
  return { created }
}
