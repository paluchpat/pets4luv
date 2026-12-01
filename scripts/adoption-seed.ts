import type { Payload } from 'payload'
import { adoptionApplicationUrls } from '../src/lib/site-links'
import { body, heading, link, orderedList, paragraph } from './rich-text-seeds'
import { seedMissingPage } from './page-seeds'

const published = { _status: 'published' } as const

const speciesSections = [
  {
    slug: 'cat-adoption',
    title: 'Cat adoption',
    paragraphs: [
      paragraph('Cats adopted through Pets4Luv live indoors as companions. Declawing and devocalization are permitted only when medically necessary.'),
      paragraph('Cat adoption includes rabies and FVRCP vaccinations, testing for FIV, FeLV, and heartworm, deworming, spay or neuter surgery, and a microchip.'),
    ],
  },
  {
    slug: 'dog-adoption',
    title: 'Dog adoption',
    paragraphs: [
      paragraph('Dogs adopted through Pets4Luv live indoors as companions. Devocalization, ear cropping, and tail docking are permitted only when medically necessary. Pets4Luv encourages obedience training and advises against shock or prong collars.'),
      paragraph('Pools and other water features must have safeguards that keep dogs out of the water. Pets4Luv generally requires an enclosed area with a physical fence. It does not accept electronic fences and considers homes without fencing individually.'),
      paragraph('Dog adoption includes age-appropriate vaccinations, heartworm and fecal testing, deworming, spay or neuter surgery, and a microchip.'),
    ],
  },
]

const adoption = {
  ...published,
  slug: 'adoption',
  title: 'How adoption works',
  body: body(
    paragraph(
      'Adoption usually takes 3 to 7 days after Pets4Luv receives your signed application. Complete the ',
      link('cat adoption application', adoptionApplicationUrls.cat), ' or ',
      link('dog adoption application', adoptionApplicationUrls.dog), ' online. If you have questions, email ',
      link('{{emailAddress}}', '{{emailHref}}'), ' or call ', link('{{phone}}', '{{phoneHref}}'), '.',
    ),
    orderedList([
      'Complete the application. Include any required addenda, three personal references who aren’t relatives, and one veterinary reference.',
      'Prepare for a home check. Pets must be allowed at your address. If you rent, provide your landlord’s contact information. Pets4Luv checks that the home is safe for the animal.',
      'Meet the animal. All household members meet the animal, and any pets already at home have at least one introduction. Existing pets must be spayed or neutered and up to date on vaccines.',
    ]),
    paragraph('Pets4Luv generally spays or neuters animals before adoption. If surgery must be delayed for medical reasons, sign a spay or neuter agreement and arrange an appointment with the veterinarian Pets4Luv designates.'),
    paragraph('Pets4Luv may follow up by phone or with a home visit. Contact the rescue for the current payment, medical support, and refund terms in the Adoption Agreement.'),
    ...speciesSections.flatMap(section => [heading(section.title), ...section.paragraphs]),
  ),
}

export async function seedAdoption(payload: Payload) {
  return { adoption: await seedMissingPage(payload, adoption) }
}
