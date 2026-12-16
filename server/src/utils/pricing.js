// Instant estimate shown to the customer. An admin reviews it and issues
// the final quote, which may differ.
export function estimate(service, { rooms, boxes, pickupState, destinationState, specialItems = [] }) {
  const lines = [
    { label: `${service.name} base`, amount: service.basePrice },
    { label: `${rooms} room${rooms === 1 ? '' : 's'}`, amount: rooms * service.pricePerRoom },
    { label: `${boxes} box${boxes === 1 ? '' : 'es'}`, amount: boxes * service.pricePerBox }
  ];
  if (pickupState !== destinationState) lines.push({ label: 'Interstate move', amount: service.interstateFee });
  if (specialItems.length) lines.push({ label: `Special items (${specialItems.length})`, amount: specialItems.length * 150 });
  const total = Math.round(lines.reduce((s, l) => s + l.amount, 0) * 100) / 100;
  return { lineItems: lines.filter((l) => l.amount > 0), total };
}
