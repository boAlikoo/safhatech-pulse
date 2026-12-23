// Opening hours and group classes. Index 0 is Sunday. The gym floor is open all day;
// `sessions` are the coached classes in the studio, so they must not overlap.
const conditioning = { id: 'morning-conditioning', name: 'Morning Conditioning', start: '07:00', end: '07:45', description: 'Intervals on bikes, rowers and the turf lane. Every level welcome.' };
const strengthClub = { id: 'strength-club', name: 'Strength Club', start: '18:00', end: '19:00', description: 'Coached squats, presses and pulls in small groups, with weights matched to you.' };
const mobility = { id: 'mobility-flow', name: 'Mobility Flow', start: '19:15', end: '20:00', description: 'Slow, guided mobility work for hips, shoulders and backs that sit all day.' };

const mondayWednesday = {
  opens: '06:00', closes: '22:00',
  sessions: [
    conditioning,
    { id: 'lunch-strength', name: 'Lunch Express', start: '12:30', end: '13:15', description: 'Forty-five minutes of full-body strength that fits into a lunch break.' },
    strengthClub,
    mobility,
  ],
};

const tuesdayThursday = {
  opens: '06:00', closes: '22:00',
  sessions: [
    { id: 'kettlebell-basics', name: 'Kettlebell Basics', start: '07:00', end: '07:45', description: 'Learn the swing, the clean and the goblet squat with plenty of coaching.' },
    { id: 'functional-circuit', name: 'Functional Circuit', start: '12:30', end: '13:15', description: 'Sleds, carries and ropes in short stations. Work at your own pace.' },
    { id: 'womens-strength', name: 'Women’s Strength', start: '18:00', end: '19:00', description: 'A women-only strength class led by a female coach. New lifters welcome.' },
    { id: 'engine', name: 'Engine', start: '19:15', end: '20:00', description: 'Conditioning that builds your engine without wrecking your legs for tomorrow.' },
  ],
};

const friday = {
  opens: '06:00', closes: '21:00',
  sessions: [
    conditioning,
    { id: 'partner-workout', name: 'Partner Workout', start: '17:30', end: '18:30', description: 'Train in pairs and share the reps. Bring a friend or meet one here.' },
  ],
};

const saturday = {
  opens: '08:00', closes: '20:00',
  sessions: [
    { ...strengthClub, start: '09:00', end: '10:00' },
    { id: 'saturday-functional', name: 'Saturday Functional', start: '10:30', end: '11:30', description: 'A longer functional session with sleds, kettlebells and partner work.' },
  ],
};

const sunday = {
  opens: '09:00', closes: '14:00',
  sessions: [
    { id: 'sunday-mobility', name: 'Sunday Mobility', start: '10:00', end: '11:00', description: 'An easy hour of mobility and breathing to reset for the week ahead.' },
  ],
};

export const schedule = [sunday, mondayWednesday, tuesdayThursday, mondayWednesday, tuesdayThursday, friday, saturday];
