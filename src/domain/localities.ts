/** Checked OSM polygon map anchors, not administrative centers or sensor locations. */
export const localities = [
  {
    id: 'bandra-west',
    name: 'Bandra West',
    latitude: 19.0594624,
    longitude: 72.8213636,
    source: 'https://www.openstreetmap.org/way/31144254',
  },
  {
    id: 'andheri-west',
    name: 'Andheri West',
    latitude: 19.145163,
    longitude: 72.8269168,
    source: 'https://www.openstreetmap.org/way/249860511',
  },
  {
    id: 'dadar',
    name: 'Dadar',
    latitude: 19.0272817,
    longitude: 72.838188,
    source: 'https://www.openstreetmap.org/way/113711205',
  },
  {
    id: 'colaba',
    name: 'Colaba',
    latitude: 18.9257208,
    longitude: 72.8288833,
    source: 'https://www.openstreetmap.org/way/207318952',
  },
] as const;
