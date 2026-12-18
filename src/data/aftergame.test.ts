import { describe, it, expect } from 'vitest';
import {
  aftergameEmbedSrc,
  aftergameFaqs,
  aftergameFaqSchema,
  answerText,
  signupsOpenText,
  type AftergameFaqState,
} from './aftergame';

const eventUrl =
  'https://aftergame.app/events/4fe9777f-f785-4c68-908b-83daad232a72';

const live: AftergameFaqState = {
  event: {
    warhornUrl: eventUrl,
    price: { amount: '15', currency: 'AUD' },
    signupsOpen: '2026-12-23T07:00',
  },
  discordUrl: 'https://discord.gg/x',
};

const notOpen: AftergameFaqState = { ...live, event: undefined };

const find = (state: AftergameFaqState, question: string) =>
  aftergameFaqs(state).find((faq) => faq.question === question);

describe('aftergameEmbedSrc', () => {
  it("builds the event's embeddable schedule", () => {
    expect(aftergameEmbedSrc(eventUrl)).toBe(
      'https://aftergame.app/events/4fe9777f-f785-4c68-908b-83daad232a72/schedule?mode=embed'
    );
  });

  it('is undefined for a link that is not an Aftergame event', () => {
    expect(
      aftergameEmbedSrc('https://warhorn.net/events/oz-orc-adelaide-feb-2026')
    ).toBeUndefined();
  });
});

describe('signupsOpenText', () => {
  it('reads as weekday, date and time', () => {
    expect(signupsOpenText('2026-12-23T07:00')).toBe(
      'Wednesday, December 23rd, 2026 at 7:00AM'
    );
  });
});

describe('aftergameFaqs, sign-ups live', () => {
  const faqs = aftergameFaqs(live);

  it('leads with how to sign up, linking the event', () => {
    expect(faqs[0].question).toBe('How do I sign up for games?');
    expect(faqs[0].answer[0]).toContainEqual({
      text: 'Aftergame event page',
      href: eventUrl,
    });
  });

  it('says when seats open while that is set', () => {
    const signUp = answerText(faqs[0].answer);
    expect(signUp).toContain(
      'Seats open Wednesday, December 23rd, 2026 at 7:00AM'
    );
    const open = aftergameFaqs({
      ...live,
      event: { ...live.event!, signupsOpen: undefined },
    });
    expect(answerText(open[0].answer)).not.toContain('Seats open');
  });

  it('says payment is cash at the door, not on Aftergame', () => {
    const pay = find(live, 'Do I pay on Aftergame?')!;
    expect(answerText(pay.answer)).toContain(
      '$15 AUD per person, paid in cash at the door'
    );
  });
});

describe('aftergameFaqs, before sign-ups', () => {
  it('keeps only the general questions and says sign-ups open later', () => {
    const questions = aftergameFaqs(notOpen).map((faq) => faq.question);
    expect(questions).toEqual([
      'What is Aftergame?',
      'Is Aftergame free?',
      'When can I sign up?',
    ]);
  });
});

describe('aftergameFaqSchema', () => {
  it('gives each question its answer as plain text', () => {
    const schema = aftergameFaqSchema(aftergameFaqs(live));
    expect(schema.mainEntity[0].acceptedAnswer.text).toMatch(
      /^Open our Aftergame event page and create a free account/
    );
  });
});
