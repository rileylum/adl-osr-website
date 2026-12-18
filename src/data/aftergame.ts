// Aftergame help — the single source for the /signup/ page's questions and
// their FAQPage JSON-LD. Adapted from the Relics and Renegades site's
// Aftergame FAQ, the organisers' own wording, reworked for OZ ORC: Aftergame
// only holds seats here, and the ticket is paid in cash at the door.

import type { Event } from './events';
import type { Inline } from './faq';
import { friendly, longDate } from '../lib/format';

/** Aftergame's own site, for "what is it" rather than the event. */
export const aftergameUrl = 'https://www.aftergame.co/';

/** Aftergame's embeddable schedule view for an event page URL
 *  (`https://aftergame.app/events/<id>`). `mode=embed` drops the app chrome.
 *  `undefined` for a URL that isn't an Aftergame event, e.g. an old Warhorn
 *  link, so the page can leave the embed out. */
export function aftergameEmbedSrc(eventUrl: string): string | undefined {
  const match = eventUrl.match(
    /^https:\/\/aftergame\.app\/events\/([0-9a-f-]{36})\/?$/
  );
  return match
    ? `https://aftergame.app/events/${match[1]}/schedule?mode=embed`
    : undefined;
}

export interface AftergameFaq {
  question: string;
  /** One entry per paragraph, each a run of text and links. */
  answer: Inline[][];
}

/** What the answers depend on. Passed in rather than imported so tests can
 *  check each state against fixtures. */
export interface AftergameFaqState {
  /** The current event, or `undefined` off-season. */
  event: Pick<Event, 'warhornUrl' | 'price' | 'signupsOpen'> | undefined;
  discordUrl: string;
}

/** When seats open, as "Wednesday, December 23rd, 2026 at 7:00AM". */
export function signupsOpenText(signupsOpen: string): string {
  const [date, time] = signupsOpen.split('T');
  const [year, month, day] = date.split('-').map(Number);
  // UTC, so the build machine's timezone can't move the weekday.
  const weekday = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
    'en-AU',
    { weekday: 'long', timeZone: 'UTC' }
  );
  return `${weekday}, ${longDate(date)} at ${friendly(time)}`;
}

export function aftergameFaqs({
  event,
  discordUrl,
}: AftergameFaqState): AftergameFaq[] {
  const eventUrl = event?.warhornUrl;
  const price = event && `$${event.price.amount} ${event.price.currency}`;

  const always: AftergameFaq[] = [
    {
      question: 'What is Aftergame?',
      answer: [
        [
          "Aftergame is the app we use to run the game schedule. It's a purpose-built social tabletop gaming app: you can browse every game on offer, claim a seat at a table, and connect with other players. The developers are gamers based in New Zealand, so you're supporting indie software built with your privacy and the hobby in mind.",
        ],
        [
          'It also helps you track your game collection and plays, organise games with friends, and find games and events near you. More at ',
          { text: 'aftergame.co', href: aftergameUrl },
          '.',
        ],
      ],
    },
    {
      question: 'Is Aftergame free?',
      answer: [
        [
          "Yes. Creating an account, browsing the schedule and claiming seats doesn't cost anything. There's an optional Aftergame+ subscription with extra features, but you don't need it for OZ ORC.",
        ],
      ],
    },
  ];

  if (!eventUrl) {
    return [
      ...always,
      {
        question: 'When can I sign up?',
        answer: [
          [
            "Sign-ups open closer to the event. Join the mailing list or our Discord and we'll let you know as soon as games are up — ",
            { text: 'join our Discord', href: discordUrl },
            '.',
          ],
        ],
      },
    ];
  }

  // Live: how to sign up comes first, then what Aftergame is for anyone who
  // needs it, then the rest.
  const [whatIs, isFree] = always;
  return [
    {
      question: 'How do I sign up for games?',
      answer: [
        [
          'Open our ',
          { text: 'Aftergame event page', href: eventUrl },
          " and create a free account (or log in). Then open the event's Full schedule, pick a game with space, and tap Claim seat.",
        ],
        ...(event?.signupsOpen
          ? [
              [
                `Seats open ${signupsOpenText(event.signupsOpen)}. Until then you can browse the games and mark the ones you're interested in.`,
              ],
            ]
          : []),
        [
          "Don't worry about double-booking yourself: Aftergame warns you about clashes. You can also filter the schedule to narrow things down.",
        ],
      ],
    },
    {
      question: 'Do I pay on Aftergame?',
      answer: [
        [
          `No. Aftergame only holds your seats. Entry is ${price} per person, paid in cash at the door on the day.`,
        ],
      ],
    },
    whatIs,
    isFree,
    {
      question: 'What if a game is full?',
      answer: [
        [
          "Join its waitlist, and you'll be in line if someone gives up their seat.",
        ],
      ],
    },
    {
      question: "Where can I see the games I've signed up for?",
      answer: [
        [
          "Check My schedule in Aftergame. It's laid out like the full schedule but shows only the games you've claimed seats in. You can also add them to your own calendar from there.",
        ],
      ],
    },
    {
      question: "What if I can't make it any more?",
      answer: [
        [
          'Give up your seat in Aftergame as soon as you know, so someone on the waitlist can take it.',
        ],
      ],
    },
    {
      question: 'Do I need an Aftergame account to attend?',
      answer: [
        [
          "No, but it's how you claim a seat before the day, and popular games fill up. Without an account you can still see what's on right here on our site, and if you're feeling lucky, turn up on the day and see what has space.",
        ],
      ],
    },
    {
      question: 'Can I invite my friends?',
      answer: [
        [
          'Yes: share the event link. In Aftergame, tap the share icon at the top right of the event page to copy the link or show a QR code for a friend to scan. Or just send them to this page.',
        ],
      ],
    },
  ];
}

/** An answer's paragraphs as the plain text a reader sees. */
export function answerText(answer: Inline[][]): string {
  return answer
    .map((para) =>
      para.map((part) => (typeof part === 'string' ? part : part.text)).join('')
    )
    .join(' ');
}

/** schema.org FAQPage for the given questions. */
export function aftergameFaqSchema(faqs: AftergameFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: answerText(faq.answer) },
    })),
  };
}
