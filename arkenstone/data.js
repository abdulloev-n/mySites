/* The four houses, shared by the catalogue and the house page. */
window.HOUSES = {
  olive: {
    name: 'The Olive House', place: 'The Cove', img: 'house-olive', film: { video: 'olive', still: 'house-olive-wide' }, sleeps: 4, beds: 2, price: 240, min: 3, booked: [10, 18], pin: [19.5, 45],
    alt: 'A low limestone house among olive trees',
    story: 'A low house behind a very old olive tree. Mornings start on the terrace, and the long pool keeps the afternoon quiet.',
    notes: ['A long pool', 'Beach 15 minutes on foot, uphill back', 'Parking by the gate'],
    rooms: [['Living room', 'Stone arch, linen sofa, doors to the terrace'], ['Kitchen', 'Gas hob, oven, the good knives'], ['Two bedrooms', 'A double and two singles'], ['Bathroom', 'Carved stone basin, walk-in shower']],
    gallery: [['room-pool', 'The pool'], ['room-kitchen', 'Kitchen'], ['room-bath', 'Bathroom'], ['room-living', 'Living room'], ['room-bed', 'Bedroom']],
  },
  cliff: {
    name: 'The Cliff House', place: 'The Cape', img: 'house-cliff', sleeps: 2, beds: 1, price: 190, min: 2, booked: [3, 10], pin: [82, 69],
    alt: 'A stone house on a rock above the water',
    story: 'One room for living, one for sleeping, and the sea under both windows. Made for two people and very little luggage.',
    notes: ['Own steps to the water', 'Forty of them, and steep', 'Parking 200 metres away'],
    rooms: [['Living room', 'Arched window over the water'], ['Kitchen', 'Small, with everything for two'], ['Bedroom', 'A double facing east'], ['Bathroom', 'Stone basin and shower']],
    gallery: [['cliff-living', 'Living room with the arched window'], ['cliff-kitchen', 'Kitchen'], ['cliff-bath', 'Shower room'], ['cliff-bed', 'Bedroom'], ['cliff-steps', 'The steps to the water', '50% 12%']],
  },
  tower: {
    name: 'The Tower', place: 'The Hills', img: 'house-tower', sleeps: 6, beds: 3, price: 310, min: 4, booked: [20, 34], pin: [33, 28],
    alt: 'A square stone tower with a roof terrace',
    story: 'Four floors, one room wide, and a roof that sees the whole coast. Supper tastes better up there.',
    notes: ['Roof terrace', 'Narrow stairs, not for small children', 'The sea is a 10 minute drive'],
    rooms: [['Living room', 'Ground floor, thick walls, cool in August'], ['Kitchen', 'Long table for six'], ['Three bedrooms', 'One on each floor above'], ['Bathrooms', 'Two, both with showers']],
    gallery: [['tower-roof', 'The roof terrace'], ['tower-stair', 'Stair and bedroom'], ['tower-bath', 'Shower room'], ['tower-living', 'Ground floor'], ['tower-bed', 'Top bedroom']],
  },
  farm: {
    name: 'The Long Farm', place: 'The Hills', img: 'house-farm', sleeps: 8, beds: 4, price: 420, min: 5, booked: [40, 55], pin: [66, 33],
    alt: 'Stone farm buildings around a courtyard',
    story: 'Farm buildings around a courtyard, with room for two families to meet at lunch and disappear after it.',
    notes: ['Courtyard and pool', 'You will need a car', 'The last kilometre is gravel'],
    rooms: [['Living room', 'Vaulted, with a wood stove'], ['Kitchen', 'Two ovens and a table for ten'], ['Four bedrooms', 'Around the courtyard'], ['Bathrooms', 'Three, one with a bath']],
    gallery: [['farm-pool', 'Courtyard and pool'], ['farm-kitchen', 'Kitchen'], ['farm-bath', 'Bathroom'], ['farm-living', 'Living room'], ['farm-bed', 'Bedroom']],
  },
};
