// Membership plans, using the master's offer fields. `label` is the billing line shown
// under the price. `variant` picks the card style: 'ivory', 'lime' or 'dark'.
// Prices are fictional demonstration values.
export const offers = [
  {
    id: 'essential', title: 'Essential',
    description: 'Full gym floor access during opening hours, a movement assessment on your first visit and a four-week starter program.',
    label: 'per month · gym floor', price: 45, currency: 'USD',
    active: true, variant: 'ivory', file: 'plan-essential.webp', alt: 'Woman training with a dumbbell in a bright gym',
    inquiry: 'Hello PULSE, I’d like to join on the Essential plan.',
  },
  {
    id: 'unlimited', title: 'Unlimited',
    description: 'Everything in Essential, plus every group class on the timetable and a monthly check-in with a coach to update your plan.',
    label: 'per month · gym and all classes', price: 65, currency: 'USD',
    active: true, variant: 'lime', file: 'plan-unlimited.webp', alt: 'Two members passing a medicine ball during a partner workout',
    inquiry: 'Hello PULSE, I’d like to join on the Unlimited plan.',
  },
  {
    id: 'coached', title: 'Coached',
    description: 'Unlimited access plus two personal training sessions a week, with a program your coach rewrites every month.',
    label: 'per month · with a personal coach', price: 160, currency: 'USD',
    active: true, variant: 'dark', file: 'plan-coached.webp', alt: 'Coach guiding a member through a sled push',
    inquiry: 'Hello PULSE, I’d like to ask about the Coached plan and personal training.',
  },
];
