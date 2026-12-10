import SEO from '../components/SEO';
const guides = [
  ['Things to Check Before Renting a Car in Sri Lanka', 'Confirm the owner’s contact details, rental dates, pickup location, fuel policy, insurance arrangements, and the condition of the vehicle before you agree.'],
  ['Car Rental Checklist for First-Time Renters', 'Bring the documents the owner requests, photograph the vehicle at handover, save contact details, and confirm return time and fuel expectations in writing.'],
  ['What to Check Before Renting a Vehicle', 'Check tyres, lights, brakes, visible damage, mileage, fuel level, and emergency equipment. Ask the owner about operating features you do not know.'],
  ['Car vs Van Rental for a Family Trip', 'Choose a car for smaller groups and easier parking. A van can be better when you need more seats or luggage space; compare comfort, route, and running costs.'],
  ['How to Choose a Rental Vehicle for a Long-Distance Trip', 'Match the vehicle to passenger count, luggage, road conditions, fuel use, and the distance you plan to travel. Build time for breaks and handover checks.'],
  ['Questions to Ask a Vehicle Owner Before Renting', 'Ask about availability, pickup, fuel, mileage limits, damage handling, required documents, driver options, and what happens if plans change.'],
  ['Things to Check Before Buying a Used Vehicle', 'Inspect service history, registration details, tyres, brakes, engine condition, bodywork, and mileage. Consider an independent inspection before completing a purchase.'],
  ['How to Create a Good Vehicle Sale Listing', 'Use clear photos, an accurate title, honest condition notes, key specifications, location, asking price, and a contact method you check regularly.'],
  ['Questions to Ask Before Buying a Used Vehicle', 'Ask about ownership history, maintenance, accident repairs, current faults, documents, reason for selling, and whether you can inspect or test the vehicle.'],
];
export default function Guides() { return <main className="container" style={{ padding: '3rem 1rem' }}><SEO title="Vehicle Rental and Buying Guides" description="Original guides for renting, buying, and selling vehicles in Sri Lanka." canonical="/guides" /><h1>Vehicle Guides</h1><p>Practical guidance for renters, owners, buyers, and sellers.</p><div style={{ display: 'grid', gap: 16, marginTop: 28 }}>{guides.map(([title, text]) => <article className="card" key={title} style={{ padding: 20 }}><h2>{title}</h2><p>{text}</p></article>)}</div></main>; }
