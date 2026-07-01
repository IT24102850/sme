export const BUSINESS_PRESETS = {
  generic: {
    label: 'General small business',
    description: 'Neutral labels for any small business that just needs simple record keeping.',
    customer: 'Customer', customers: 'Customers', booking: 'Booking', bookings: 'Bookings', item: 'Item', items: 'Inventory',
    inventoryEnabled: false,
  },
  tuition: {
    label: 'Tuition / classes',
    description: 'For private classes, tutoring centres, and small education businesses.',
    customer: 'Student', customers: 'Students', booking: 'Class', bookings: 'Classes', item: 'Material', items: 'Materials',
    inventoryEnabled: false,
  },
  salon: {
    label: 'Salon / beauty',
    description: 'For salons, spas, and beauty services that book appointments and track product use.',
    customer: 'Client', customers: 'Clients', booking: 'Appointment', bookings: 'Appointments', item: 'Product', items: 'Products',
    inventoryEnabled: true,
  },
  gym: {
    label: 'Gym / fitness',
    description: 'For gyms, boutique fitness studios, and personal training sessions.',
    customer: 'Member', customers: 'Members', booking: 'Session', bookings: 'Sessions', item: 'Product', items: 'Products',
    inventoryEnabled: true,
  },
  shop: {
    label: 'Retail shop',
    description: 'For grocery shops, boutiques, and general stores that need stock tracking.',
    customer: 'Customer', customers: 'Customers', booking: 'Order', bookings: 'Orders', item: 'Product', items: 'Products',
    inventoryEnabled: true,
  },
};

export function getBusinessTypes() {
  return Object.entries(BUSINESS_PRESETS).map(([value, preset]) => ({ value, ...preset }));
}

export function getBusinessPreset(type) {
  return BUSINESS_PRESETS[type] || BUSINESS_PRESETS.generic;
}
