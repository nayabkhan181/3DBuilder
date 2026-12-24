(() => {
  const App = (window.App3D = window.App3D || {});
  const ICONS = App.ICONS;

  const COMPONENT_CATALOG = (App.COMPONENT_CATALOG = []);

  const CATEGORY_DESCRIPTIONS = (App.CATEGORY_DESCRIPTIONS = {
  'Basic Solids': 'Fundamental geometric primitives for blockouts, bases, and structural massing.',
  'Curved & Organic': 'Smooth radial and rounded primitives for organic forms, pillars, and rings.',
  'Surfaces & Architectural': 'Flat surface planes for floors, platforms, walls, and ground layouts.',
  'Mechanical Parts': 'Precision hardware including gears, fasteners, bearings, and hydraulic actuators.',
  'Vehicles & Transportation': 'Passenger cars, cargo trucks, wheels, and traffic safety equipment.',
  'Electronics & Electrical Components': 'Circuit board components including ICs, capacitors, resistors, and LEDs.',
  'Kitchen Equipment': 'Essential kitchen appliances, cooking ranges, microwaves, and sink fixtures.',
  'Bathroom Fixtures': 'Sanitary and bathing fixtures including tubs, toilets, vanities, and showers.',
  'Nature & Landscaping': 'Trees, boulders, and garden shrubs for outdoor environments and scenes.',
  'Sports Equipment': 'Athletic gear and court equipment for fitness and recreational scenes.',
  'Office Equipment': 'Workspace desks, ergonomic chairs, displays, and shelving units.',
  'Lighting & Fixtures': 'Indoor and outdoor luminaires from desk lamps to street lamps and chandeliers.',
  'Industrial Machinery': 'Factory automation equipment including conveyors, robotic arms, presses, and silos.',
  'Human Body Parts & Mannequins': 'Anatomical references, mannequins, busts, and articulated forms.',
  'Toys & Creative Objects': 'Playful building blocks, robots, spinning tops, and stacking rings.',
  'Plumbing Components': 'Modular pipes, elbow fittings, T-junctions, valves, and flanges.',
  'Construction Tools': 'Workshop hand tools and power tools for building and maintenance scenes.',
  'Roads & Infrastructure': 'Pavement segments, street barriers, traffic signals, and arch bridges.',
  'Aircraft & Aviation': 'Commercial jets, helicopters, propellers, and radar dishes.',
  'Marine & Ships': 'Maritime vessels, sailboats, anchors, and navigation buoys.',
  'Musical Instruments': 'Acoustic guitars, grand pianos, drum kits, and microphone stands.',
  'Medical Equipment': 'Clinical care assets including hospital beds, IV stands, and diagnostic tools.',
  'Architecture Decorations': 'Classical columns, stone archways, balustrades, and tiered fountains.',
  'Doors, Windows & Frames': 'Modular entryways, sliding doors, double windows, and frames.',
  'Storage & Containers': 'Logistics crates, steel barrels, storage bins, and cargo pallets.',
  'Food & Kitchen Objects': 'Tableware, coffee mugs, bottles, plates, and layered cakes.',
  'Jewelry & Accessories': 'Rings, wristwatches, pendant necklaces, and royal crowns.',
  'Science & Laboratory Equipment': 'Laboratory glassware, microscopes, test tube racks, and beakers.'
});

/** Register a single component (or extend the catalog dynamically). */
function registerComponent(def) {
  COMPONENT_CATALOG.push(def);
}

/** Register multiple components under a shared category. */
function registerCategory(category, items) {
  items.forEach(item => registerComponent({ ...item, category }));
}

function getCatalogItem(type) {
  return COMPONENT_CATALOG.find(c => c.type === type) || COMPONENT_CATALOG[0];
}

App.registerComponent = registerComponent;
App.registerCategory = registerCategory;
App.getCatalogItem = getCatalogItem;

// --- Existing Basic Categories ---
registerCategory('Basic Solids', [
  { type: 'cube', name: 'Cube', subcategory: 'Primitives', defaultColor: '#3b82f6', icon: ICONS.cube, parts: [{ geo: 'box', args: [1, 1, 1], pos: [0, 0.5, 0] }] },
  { type: 'pyramid', name: 'Pyramid', subcategory: 'Primitives', defaultColor: '#f59e0b', icon: ICONS.cone, parts: [{ geo: 'cone', args: [0.65, 1.2, 4], pos: [0, 0.6, 0] }] },
  { type: 'cone', name: 'Cone', subcategory: 'Primitives', defaultColor: '#ef4444', icon: ICONS.cone, parts: [{ geo: 'cone', args: [0.5, 1.4, 32], pos: [0, 0.7, 0] }] }
]);

registerCategory('Curved & Organic', [
  { type: 'sphere', name: 'Sphere', subcategory: 'Primitives', defaultColor: '#10b981', icon: ICONS.sphere, parts: [{ geo: 'sphere', args: [0.5, 32, 24], pos: [0, 0.5, 0] }] },
  { type: 'cylinder', name: 'Cylinder', subcategory: 'Primitives', defaultColor: '#8b5cf6', icon: ICONS.cylinder, parts: [{ geo: 'cylinder', args: [0.5, 0.5, 1.4, 32], pos: [0, 0.7, 0] }] },
  { type: 'torus', name: 'Torus', subcategory: 'Primitives', defaultColor: '#ec4899', icon: ICONS.torus, parts: [{ geo: 'torus', args: [0.5, 0.2, 20, 48], pos: [0, 0.7, 0] }] },
  { type: 'capsule', name: 'Capsule', subcategory: 'Primitives', defaultColor: '#06b6d4', icon: ICONS.cylinder, parts: [{ geo: 'capsule', args: [0.4, 0.8, 12, 24], pos: [0, 0.8, 0] }] }
]);

registerCategory('Surfaces & Architectural', [
  { type: 'plane', name: 'Plane', subcategory: 'Surfaces', defaultColor: '#64748b', icon: ICONS.cube, parts: [{ geo: 'box', args: [2, 0.05, 2], pos: [0, 0.025, 0] }] }
]);

// --- 1. Mechanical Parts ---
registerCategory('Mechanical Parts', [
  {
    type: 'spur_gear', name: 'Spur Gear', subcategory: 'Gears & Drives', defaultColor: '#64748b', icon: ICONS.gear,
    parts: [
      { geo: 'cylinder', args: [0.55, 0.55, 0.22, 24], pos: [0, 0.11, 0] },
      { geo: 'cylinder', args: [0.18, 0.18, 0.28, 16], pos: [0, 0.14, 0], accent: true, color: '#334155' },
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return { geo: 'box', args: [0.16, 0.2, 0.22], pos: [Math.cos(a) * 0.58, 0.11, Math.sin(a) * 0.58], rot: [0, -a, 0] };
      })
    ]
  },
  {
    type: 'hex_bolt', name: 'Hex Bolt', subcategory: 'Fasteners', defaultColor: '#94a3b8', icon: ICONS.gear,
    parts: [
      { geo: 'cylinder', args: [0.35, 0.35, 0.24, 6], pos: [0, 1.02, 0] },
      { geo: 'cylinder', args: [0.16, 0.16, 0.9, 18], pos: [0, 0.45, 0] },
      { geo: 'torus', args: [0.17, 0.03, 10, 24], pos: [0, 0.22, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#64748b' }
    ]
  },
  {
    type: 'ball_bearing', name: 'Ball Bearing', subcategory: 'Rotational', defaultColor: '#94a3b8', icon: ICONS.torus,
    parts: [
      { geo: 'torus', args: [0.55, 0.1, 16, 36], pos: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'torus', args: [0.28, 0.09, 16, 32], pos: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] },
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return { geo: 'sphere', args: [0.09, 14, 14], pos: [Math.cos(a) * 0.42, 0.12, Math.sin(a) * 0.42], accent: true, color: '#cbd5e1' };
      })
    ]
  },
  {
    type: 'piston', name: 'Hydraulic Piston', subcategory: 'Actuators', defaultColor: '#475569', icon: ICONS.cylinder,
    parts: [
      { geo: 'cylinder', args: [0.42, 0.42, 0.55, 24], pos: [0, 0.275, 0] },
      { geo: 'cylinder', args: [0.12, 0.12, 0.9, 18], pos: [0, 0.95, 0], accent: true, color: '#cbd5e1' },
      { geo: 'torus', args: [0.18, 0.05, 12, 24], pos: [0, 1.48, 0] }
    ]
  }
]);

// --- 2. Vehicles & Transportation ---
registerCategory('Vehicles & Transportation', [
  {
    type: 'sedan_car', name: 'Sedan Car', subcategory: 'Passenger', defaultColor: '#3b82f6', icon: ICONS.car,
    parts: [
      { geo: 'box', args: [2.2, 0.5, 1.1], pos: [0, 0.42, 0] },
      { geo: 'box', args: [1.15, 0.42, 0.96], pos: [-0.1, 0.85, 0] },
      { geo: 'box', args: [1.05, 0.3, 0.98], pos: [-0.1, 0.85, 0], accent: true, color: '#93c5fd' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.16, 20], pos: [-0.68, 0.24, 0.56], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e293b' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.16, 20], pos: [0.68, 0.24, 0.56], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e293b' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.16, 20], pos: [-0.68, 0.24, -0.56], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e293b' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.16, 20], pos: [0.68, 0.24, -0.56], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e293b' }
    ]
  },
  {
    type: 'cargo_truck', name: 'Cargo Truck', subcategory: 'Commercial', defaultColor: '#f59e0b', icon: ICONS.car,
    parts: [
      { geo: 'box', args: [1.7, 1.05, 1.15], pos: [-0.45, 0.82, 0] },
      { geo: 'box', args: [0.75, 0.85, 1.08], pos: [0.85, 0.72, 0], accent: true, color: '#3b82f6' },
      { geo: 'box', args: [2.5, 0.18, 1.1], pos: [0, 0.28, 0], accent: true, color: '#334155' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.18, 18], pos: [-0.85, 0.24, 0.58], rot: [Math.PI / 2, 0, 0], accent: true, color: '#0f172a' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.18, 18], pos: [0.85, 0.24, 0.58], rot: [Math.PI / 2, 0, 0], accent: true, color: '#0f172a' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.18, 18], pos: [-0.85, 0.24, -0.58], rot: [Math.PI / 2, 0, 0], accent: true, color: '#0f172a' },
      { geo: 'cylinder', args: [0.24, 0.24, 0.18, 18], pos: [0.85, 0.24, -0.58], rot: [Math.PI / 2, 0, 0], accent: true, color: '#0f172a' }
    ]
  },
  {
    type: 'wheel_tire', name: 'Wheel & Tire', subcategory: 'Parts', defaultColor: '#1e293b', icon: ICONS.torus,
    parts: [
      { geo: 'torus', args: [0.42, 0.18, 18, 36], pos: [0, 0.6, 0] },
      { geo: 'cylinder', args: [0.3, 0.3, 0.24, 20], pos: [0, 0.6, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#cbd5e1' }
    ]
  },
  {
    type: 'traffic_cone', name: 'Traffic Cone', subcategory: 'Safety', defaultColor: '#f97316', icon: ICONS.cone,
    parts: [
      { geo: 'box', args: [0.75, 0.08, 0.75], pos: [0, 0.04, 0] },
      { geo: 'cone', args: [0.28, 0.95, 24], pos: [0, 0.55, 0] },
      { geo: 'cylinder', args: [0.16, 0.21, 0.18, 24], pos: [0, 0.58, 0], accent: true, color: '#f8fafc' }
    ]
  }
]);

// --- 3. Electronics & Electrical Components ---
registerCategory('Electronics & Electrical Components', [
  {
    type: 'microchip_ic', name: 'Microchip IC', subcategory: 'Semiconductors', defaultColor: '#1e293b', icon: ICONS.chip,
    parts: [
      { geo: 'box', args: [1.1, 0.18, 0.7], pos: [0, 0.16, 0] },
      ...Array.from({ length: 4 }, (_, i) => ({ geo: 'box', args: [0.08, 0.16, 0.14], pos: [-0.36 + i * 0.24, 0.08, 0.42], accent: true, color: '#cbd5e1' })),
      ...Array.from({ length: 4 }, (_, i) => ({ geo: 'box', args: [0.08, 0.16, 0.14], pos: [-0.36 + i * 0.24, 0.08, -0.42], accent: true, color: '#cbd5e1' }))
    ]
  },
  {
    type: 'capacitor', name: 'Capacitor', subcategory: 'Passive', defaultColor: '#2563eb', icon: ICONS.cylinder,
    parts: [
      { geo: 'cylinder', args: [0.28, 0.28, 0.75, 24], pos: [0, 0.72, 0] },
      { geo: 'cylinder', args: [0.26, 0.26, 0.05, 24], pos: [0, 1.11, 0], accent: true, color: '#cbd5e1' },
      { geo: 'cylinder', args: [0.03, 0.03, 0.36, 10], pos: [-0.1, 0.18, 0], accent: true, color: '#94a3b8' },
      { geo: 'cylinder', args: [0.03, 0.03, 0.36, 10], pos: [0.1, 0.18, 0], accent: true, color: '#94a3b8' }
    ]
  },
  {
    type: 'resistor', name: 'Resistor', subcategory: 'Passive', defaultColor: '#d97706', icon: ICONS.chip,
    parts: [
      { geo: 'cylinder', args: [0.16, 0.16, 0.7, 20], pos: [0, 0.25, 0], rot: [0, 0, Math.PI / 2] },
      { geo: 'cylinder', args: [0.165, 0.165, 0.08, 20], pos: [-0.15, 0.25, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#ef4444' },
      { geo: 'cylinder', args: [0.165, 0.165, 0.08, 20], pos: [0.05, 0.25, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#3b82f6' },
      { geo: 'cylinder', args: [0.03, 0.03, 1.4, 10], pos: [0, 0.25, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#94a3b8' }
    ]
  },
  {
    type: 'led_diode', name: 'LED Diode', subcategory: 'Optoelectronics', defaultColor: '#ef4444', icon: ICONS.lamp,
    parts: [
      { geo: 'sphere', args: [0.24, 20, 16], pos: [0, 0.9, 0] },
      { geo: 'cylinder', args: [0.24, 0.24, 0.38, 20], pos: [0, 0.71, 0] },
      { geo: 'cylinder', args: [0.28, 0.28, 0.08, 20], pos: [0, 0.5, 0] },
      { geo: 'cylinder', args: [0.025, 0.025, 0.48, 10], pos: [-0.08, 0.24, 0], accent: true, color: '#cbd5e1' },
      { geo: 'cylinder', args: [0.025, 0.025, 0.48, 10], pos: [0.08, 0.24, 0], accent: true, color: '#cbd5e1' }
    ]
  }
]);

// --- 4. Kitchen Equipment ---
registerCategory('Kitchen Equipment', [
  {
    type: 'refrigerator', name: 'Refrigerator', subcategory: 'Appliances', defaultColor: '#e2e8f0', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.0, 2.0, 0.9], pos: [0, 1.0, 0] },
      { geo: 'box', args: [0.98, 0.03, 0.04], pos: [0, 1.32, 0.45], accent: true, color: '#94a3b8' },
      { geo: 'box', args: [0.05, 0.45, 0.06], pos: [0.36, 1.65, 0.48], accent: true, color: '#64748b' },
      { geo: 'box', args: [0.05, 0.65, 0.06], pos: [0.36, 0.75, 0.48], accent: true, color: '#64748b' }
    ]
  },
  {
    type: 'gas_stove', name: 'Gas Stove', subcategory: 'Cooking', defaultColor: '#cbd5e1', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.1, 1.0, 0.9], pos: [0, 0.5, 0] },
      { geo: 'box', args: [0.85, 0.5, 0.05], pos: [0, 0.42, 0.45], accent: true, color: '#1e293b' },
      { geo: 'torus', args: [0.14, 0.03, 10, 20], pos: [-0.26, 1.02, -0.2], rot: [Math.PI / 2, 0, 0], accent: true, color: '#334155' },
      { geo: 'torus', args: [0.14, 0.03, 10, 20], pos: [0.26, 1.02, -0.2], rot: [Math.PI / 2, 0, 0], accent: true, color: '#334155' },
      { geo: 'torus', args: [0.14, 0.03, 10, 20], pos: [-0.26, 1.02, 0.2], rot: [Math.PI / 2, 0, 0], accent: true, color: '#334155' },
      { geo: 'torus', args: [0.14, 0.03, 10, 20], pos: [0.26, 1.02, 0.2], rot: [Math.PI / 2, 0, 0], accent: true, color: '#334155' }
    ]
  },
  {
    type: 'microwave', name: 'Microwave Oven', subcategory: 'Countertop', defaultColor: '#94a3b8', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.0, 0.58, 0.65], pos: [0, 0.29, 0] },
      { geo: 'box', args: [0.62, 0.42, 0.04], pos: [-0.14, 0.29, 0.32], accent: true, color: '#1e293b' },
      { geo: 'box', args: [0.2, 0.42, 0.04], pos: [0.34, 0.29, 0.32], accent: true, color: '#334155' }
    ]
  },
  {
    type: 'kitchen_sink', name: 'Kitchen Sink', subcategory: 'Fixtures', defaultColor: '#cbd5e1', icon: ICONS.home,
    parts: [
      { geo: 'box', args: [1.4, 0.9, 0.85], pos: [0, 0.45, 0] },
      { geo: 'box', args: [1.1, 0.06, 0.6], pos: [0, 0.91, 0.04], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.035, 0.035, 0.36, 12], pos: [0, 1.08, -0.3], accent: true, color: '#94a3b8' },
      { geo: 'torus', args: [0.1, 0.025, 10, 16, Math.PI], pos: [0, 1.24, -0.2], rot: [0, Math.PI / 2, 0], accent: true, color: '#94a3b8' }
    ]
  }
]);

// --- 5. Bathroom Fixtures ---
registerCategory('Bathroom Fixtures', [
  {
    type: 'bathtub', name: 'Bathtub', subcategory: 'Bathing', defaultColor: '#f8fafc', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.9, 0.62, 0.95], pos: [0, 0.31, 0] },
      { geo: 'box', args: [1.65, 0.08, 0.72], pos: [0, 0.6, 0], accent: true, color: '#bae6fd' },
      { geo: 'cylinder', args: [0.04, 0.04, 0.24, 12], pos: [0.8, 0.72, 0], accent: true, color: '#94a3b8' }
    ]
  },
  {
    type: 'toilet', name: 'Toilet', subcategory: 'Sanitary', defaultColor: '#f8fafc', icon: ICONS.home,
    parts: [
      { geo: 'cylinder', args: [0.24, 0.18, 0.46, 20], pos: [0, 0.23, 0.1] },
      { geo: 'cylinder', args: [0.3, 0.24, 0.14, 20], pos: [0, 0.48, 0.1] },
      { geo: 'box', args: [0.5, 0.55, 0.24], pos: [0, 0.72, -0.22] }
    ]
  },
  {
    type: 'vanity_basin', name: 'Vanity Basin', subcategory: 'Sinks', defaultColor: '#e2e8f0', icon: ICONS.home,
    parts: [
      { geo: 'box', args: [0.95, 0.82, 0.62], pos: [0, 0.41, 0] },
      { geo: 'cylinder', args: [0.28, 0.22, 0.18, 24], pos: [0, 0.88, 0.04], accent: true, color: '#ffffff' },
      { geo: 'cylinder', args: [0.03, 0.03, 0.24, 12], pos: [0, 0.94, -0.22], accent: true, color: '#94a3b8' }
    ]
  },
  {
    type: 'shower_head', name: 'Shower Head', subcategory: 'Showers', defaultColor: '#cbd5e1', icon: ICONS.lamp,
    parts: [
      { geo: 'cylinder', args: [0.04, 0.04, 1.8, 12], pos: [0, 0.9, -0.25] },
      { geo: 'cylinder', args: [0.035, 0.035, 0.45, 12], pos: [0, 1.8, -0.05], rot: [Math.PI / 2, 0, 0] },
      { geo: 'cylinder', args: [0.2, 0.06, 0.12, 20], pos: [0, 1.72, 0.15] }
    ]
  }
]);

// --- 6. Nature & Landscaping ---
registerCategory('Nature & Landscaping', [
  {
    type: 'pine_tree', name: 'Pine Tree', subcategory: 'Trees', defaultColor: '#16a34a', icon: ICONS.tree,
    parts: [
      { geo: 'cylinder', args: [0.16, 0.22, 0.8, 12], pos: [0, 0.4, 0], accent: true, color: '#78350f' },
      { geo: 'cone', args: [0.8, 1.1, 12], pos: [0, 1.2, 0] },
      { geo: 'cone', args: [0.62, 0.95, 12], pos: [0, 1.75, 0] },
      { geo: 'cone', args: [0.42, 0.75, 12], pos: [0, 2.25, 0] }
    ]
  },
  {
    type: 'oak_tree', name: 'Oak Tree', subcategory: 'Trees', defaultColor: '#22c55e', icon: ICONS.tree,
    parts: [
      { geo: 'cylinder', args: [0.18, 0.26, 1.1, 12], pos: [0, 0.55, 0], accent: true, color: '#78350f' },
      { geo: 'sphere', args: [0.75, 16, 14], pos: [0, 1.55, 0] },
      { geo: 'sphere', args: [0.55, 14, 12], pos: [-0.4, 1.35, 0.25] },
      { geo: 'sphere', args: [0.5, 14, 12], pos: [0.42, 1.4, -0.2] }
    ]
  },
  {
    type: 'boulder_rock', name: 'Boulder Rock', subcategory: 'Rocks', defaultColor: '#64748b', icon: ICONS.sphere,
    parts: [
      { geo: 'dodecahedron', args: [0.65, 1], pos: [0, 0.45, 0] },
      { geo: 'dodecahedron', args: [0.42, 0], pos: [0.42, 0.28, 0.22] }
    ]
  },
  {
    type: 'garden_bush', name: 'Garden Bush', subcategory: 'Shrubs', defaultColor: '#15803d', icon: ICONS.tree,
    parts: [
      { geo: 'sphere', args: [0.48, 16, 14], pos: [0, 0.4, 0] },
      { geo: 'sphere', args: [0.36, 14, 12], pos: [-0.32, 0.3, 0.15] },
      { geo: 'sphere', args: [0.34, 14, 12], pos: [0.3, 0.28, -0.15] }
    ]
  }
]);

// --- 7. Sports Equipment ---
registerCategory('Sports Equipment', [
  {
    type: 'soccer_ball', name: 'Soccer Ball', subcategory: 'Balls', defaultColor: '#f8fafc', icon: ICONS.sphere,
    parts: [
      { geo: 'sphere', args: [0.45, 24, 20], pos: [0, 0.45, 0] },
      { geo: 'icosahedron', args: [0.455, 0], pos: [0, 0.45, 0], accent: true, color: '#1e293b', wireframe: true }
    ]
  },
  {
    type: 'basketball_hoop', name: 'Basketball Hoop', subcategory: 'Court', defaultColor: '#ef4444', icon: ICONS.trophy,
    parts: [
      { geo: 'box', args: [0.8, 0.14, 0.9], pos: [0, 0.07, -0.3], accent: true, color: '#334155' },
      { geo: 'cylinder', args: [0.07, 0.08, 2.4, 14], pos: [0, 1.25, -0.3], accent: true, color: '#475569' },
      { geo: 'box', args: [1.1, 0.72, 0.06], pos: [0, 2.35, -0.05], accent: true, color: '#f8fafc' },
      { geo: 'torus', args: [0.24, 0.03, 10, 24], pos: [0, 2.15, 0.24], rot: [Math.PI / 2, 0, 0] }
    ]
  },
  {
    type: 'dumbbell', name: 'Dumbbell', subcategory: 'Fitness', defaultColor: '#334155', icon: ICONS.trophy,
    parts: [
      { geo: 'cylinder', args: [0.06, 0.06, 1.1, 14], pos: [0, 0.26, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#94a3b8' },
      { geo: 'cylinder', args: [0.26, 0.26, 0.16, 20], pos: [-0.45, 0.26, 0], rot: [0, 0, Math.PI / 2] },
      { geo: 'cylinder', args: [0.26, 0.26, 0.16, 20], pos: [0.45, 0.26, 0], rot: [0, 0, Math.PI / 2] }
    ]
  },
  {
    type: 'tennis_racket', name: 'Tennis Racket', subcategory: 'Rackets', defaultColor: '#3b82f6', icon: ICONS.trophy,
    parts: [
      { geo: 'cylinder', args: [0.045, 0.05, 0.55, 12], pos: [0, 0.275, 0], accent: true, color: '#1e293b' },
      { geo: 'torus', args: [0.34, 0.035, 12, 28], pos: [0, 0.9, 0] },
      { geo: 'cylinder', args: [0.32, 0.32, 0.01, 24], pos: [0, 0.9, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#cbd5e1', wireframe: true }
    ]
  }
]);

// --- 8. Office Equipment ---
registerCategory('Office Equipment', [
  {
    type: 'office_desk', name: 'Office Desk', subcategory: 'Furniture', defaultColor: '#d97706', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [2.0, 0.08, 1.0], pos: [0, 0.9, 0] },
      { geo: 'box', args: [0.08, 0.88, 0.9], pos: [-0.9, 0.44, 0], accent: true, color: '#334155' },
      { geo: 'box', args: [0.08, 0.88, 0.9], pos: [0.9, 0.44, 0], accent: true, color: '#334155' }
    ]
  },
  {
    type: 'swivel_chair', name: 'Office Chair', subcategory: 'Seating', defaultColor: '#334155', icon: ICONS.user,
    parts: [
      { geo: 'cylinder', args: [0.35, 0.35, 0.06, 5], pos: [0, 0.06, 0], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.06, 0.06, 0.45, 12], pos: [0, 0.28, 0], accent: true, color: '#94a3b8' },
      { geo: 'box', args: [0.65, 0.1, 0.6], pos: [0, 0.54, 0] },
      { geo: 'box', args: [0.62, 0.72, 0.1], pos: [0, 0.94, -0.26] }
    ]
  },
  {
    type: 'monitor_display', name: 'Monitor Display', subcategory: 'Tech', defaultColor: '#1e293b', icon: ICONS.chip,
    parts: [
      { geo: 'box', args: [0.55, 0.04, 0.35], pos: [0, 0.02, 0], accent: true, color: '#475569' },
      { geo: 'box', args: [0.1, 0.35, 0.08], pos: [0, 0.2, -0.05], accent: true, color: '#475569' },
      { geo: 'box', args: [1.35, 0.8, 0.06], pos: [0, 0.65, 0] },
      { geo: 'box', args: [1.26, 0.72, 0.02], pos: [0, 0.65, 0.03], accent: true, color: '#38bdf8' }
    ]
  },
  {
    type: 'bookshelf', name: 'Bookshelf', subcategory: 'Storage', defaultColor: '#92400e', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [0.08, 1.9, 0.5], pos: [-0.66, 0.95, 0] },
      { geo: 'box', args: [0.08, 1.9, 0.5], pos: [0.66, 0.95, 0] },
      { geo: 'box', args: [1.4, 1.9, 0.04], pos: [0, 0.95, -0.23] },
      ...[0.06, 0.65, 1.25, 1.86].map(y => ({ geo: 'box', args: [1.36, 0.06, 0.48], pos: [0, y, 0] }))
    ]
  }
]);

// --- 9. Lighting & Fixtures ---
registerCategory('Lighting & Fixtures', [
  {
    type: 'desk_lamp', name: 'Desk Lamp', subcategory: 'Indoor', defaultColor: '#3b82f6', icon: ICONS.lamp,
    parts: [
      { geo: 'cylinder', args: [0.28, 0.32, 0.08, 20], pos: [0, 0.04, 0] },
      { geo: 'cylinder', args: [0.03, 0.03, 0.85, 12], pos: [0, 0.46, -0.1], rot: [0.2, 0, 0], accent: true, color: '#94a3b8' },
      { geo: 'cone', args: [0.24, 0.32, 20], pos: [0, 0.88, 0.1], rot: [0.5, 0, 0] }
    ]
  },
  {
    type: 'street_lamp', name: 'Street Lamp', subcategory: 'Outdoor', defaultColor: '#334155', icon: ICONS.lamp,
    parts: [
      { geo: 'cylinder', args: [0.16, 0.22, 0.4, 14], pos: [0, 0.2, 0] },
      { geo: 'cylinder', args: [0.07, 0.1, 2.4, 14], pos: [0, 1.4, 0] },
      { geo: 'box', args: [0.6, 0.08, 0.16], pos: [0.22, 2.58, 0] },
      { geo: 'sphere', args: [0.14, 14, 12], pos: [0.44, 2.48, 0], accent: true, color: '#fef08a' }
    ]
  },
  {
    type: 'chandelier', name: 'Chandelier', subcategory: 'Ceiling', defaultColor: '#f59e0b', icon: ICONS.lamp,
    parts: [
      { geo: 'cylinder', args: [0.05, 0.05, 0.8, 12], pos: [0, 1.2, 0] },
      { geo: 'torus', args: [0.6, 0.04, 12, 32], pos: [0, 0.7, 0], rot: [Math.PI / 2, 0, 0] },
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return { geo: 'sphere', args: [0.09, 12, 12], pos: [Math.cos(a) * 0.6, 0.82, Math.sin(a) * 0.6], accent: true, color: '#fef08a' };
      })
    ]
  },
  {
    type: 'wall_sconce', name: 'Wall Sconce', subcategory: 'Wall', defaultColor: '#cbd5e1', icon: ICONS.lamp,
    parts: [
      { geo: 'box', args: [0.26, 0.4, 0.06], pos: [0, 0.5, -0.18] },
      { geo: 'cylinder', args: [0.18, 0.12, 0.35, 18], pos: [0, 0.6, 0.05], accent: true, color: '#fef9c3' }
    ]
  }
]);

// --- 10. Industrial Machinery ---
registerCategory('Industrial Machinery', [
  {
    type: 'conveyor_belt', name: 'Conveyor Belt', subcategory: 'Material Handling', defaultColor: '#475569', icon: ICONS.gear,
    parts: [
      { geo: 'box', args: [2.4, 0.16, 0.8], pos: [0, 0.7, 0], accent: true, color: '#1e293b' },
      { geo: 'box', args: [2.5, 0.1, 0.86], pos: [0, 0.6, 0] },
      { geo: 'cylinder', args: [0.05, 0.05, 0.58, 10], pos: [-1.0, 0.29, 0.35] },
      { geo: 'cylinder', args: [0.05, 0.05, 0.58, 10], pos: [1.0, 0.29, 0.35] },
      { geo: 'cylinder', args: [0.05, 0.05, 0.58, 10], pos: [-1.0, 0.29, -0.35] },
      { geo: 'cylinder', args: [0.05, 0.05, 0.58, 10], pos: [1.0, 0.29, -0.35] }
    ]
  },
  {
    type: 'robotic_arm', name: 'Robotic Arm', subcategory: 'Automation', defaultColor: '#f59e0b', icon: ICONS.gear,
    parts: [
      { geo: 'cylinder', args: [0.42, 0.48, 0.3, 20], pos: [0, 0.15, 0], accent: true, color: '#334155' },
      { geo: 'box', args: [0.24, 0.9, 0.24], pos: [0, 0.72, 0] },
      { geo: 'sphere', args: [0.18, 16, 14], pos: [0, 1.2, 0], accent: true, color: '#475569' },
      { geo: 'box', args: [0.18, 0.8, 0.18], pos: [0.28, 1.48, 0], rot: [0, 0, -0.7] }
    ]
  },
  {
    type: 'hydraulic_press', name: 'Hydraulic Press', subcategory: 'Forming', defaultColor: '#2563eb', icon: ICONS.gear,
    parts: [
      { geo: 'box', args: [1.4, 0.25, 1.0], pos: [0, 0.125, 0] },
      { geo: 'box', args: [0.2, 1.8, 0.2], pos: [-0.55, 1.05, 0] },
      { geo: 'box', args: [0.2, 1.8, 0.2], pos: [0.55, 1.05, 0] },
      { geo: 'box', args: [1.4, 0.28, 1.0], pos: [0, 1.9, 0] },
      { geo: 'cylinder', args: [0.18, 0.18, 0.7, 18], pos: [0, 1.4, 0], accent: true, color: '#cbd5e1' }
    ]
  },
  {
    type: 'storage_silo', name: 'Storage Silo', subcategory: 'Bulk Storage', defaultColor: '#94a3b8', icon: ICONS.cylinder,
    parts: [
      { geo: 'cylinder', args: [0.65, 0.65, 1.6, 24], pos: [0, 1.2, 0] },
      { geo: 'cone', args: [0.68, 0.55, 24], pos: [0, 2.27, 0] },
      { geo: 'cone', args: [0.65, 0.45, 24], pos: [0, 0.25, 0], rot: [Math.PI, 0, 0] }
    ]
  }
]);

// --- 11. Human Body Parts & Mannequins ---
registerCategory('Human Body Parts & Mannequins', [
  {
    type: 'mannequin_figure', name: 'Mannequin Figure', subcategory: 'Full Body', defaultColor: '#e2e8f0', icon: ICONS.user,
    parts: [
      { geo: 'sphere', args: [0.2, 18, 16], pos: [0, 1.85, 0] },
      { geo: 'capsule', args: [0.22, 0.5, 10, 16], pos: [0, 1.25, 0] },
      { geo: 'capsule', args: [0.08, 0.55, 8, 12], pos: [-0.36, 1.22, 0] },
      { geo: 'capsule', args: [0.08, 0.55, 8, 12], pos: [0.36, 1.22, 0] },
      { geo: 'capsule', args: [0.1, 0.7, 8, 12], pos: [-0.14, 0.45, 0] },
      { geo: 'capsule', args: [0.1, 0.7, 8, 12], pos: [0.14, 0.45, 0] }
    ]
  },
  {
    type: 'sculpted_bust', name: 'Bust / Head', subcategory: 'Anatomy', defaultColor: '#cbd5e1', icon: ICONS.user,
    parts: [
      { geo: 'cylinder', args: [0.34, 0.4, 0.16, 20], pos: [0, 0.08, 0], accent: true, color: '#64748b' },
      { geo: 'box', args: [0.7, 0.42, 0.36], pos: [0, 0.37, 0] },
      { geo: 'cylinder', args: [0.12, 0.14, 0.25, 16], pos: [0, 0.68, 0] },
      { geo: 'sphere', args: [0.24, 20, 18], pos: [0, 0.98, 0] }
    ]
  },
  {
    type: 'articulated_hand', name: 'Articulated Hand', subcategory: 'Extremities', defaultColor: '#e2e8f0', icon: ICONS.user,
    parts: [
      { geo: 'box', args: [0.44, 0.46, 0.14], pos: [0, 0.23, 0] },
      ...[-0.16, -0.05, 0.06, 0.17].map((x, i) => ({ geo: 'capsule', args: [0.04, 0.26 - Math.abs(i - 1.5) * 0.03, 6, 10], pos: [x, 0.62, 0] })),
      { geo: 'capsule', args: [0.045, 0.2, 6, 10], pos: [-0.3, 0.32, 0], rot: [0, 0, 0.65] }
    ]
  },
  {
    type: 'torso_form', name: 'Torso Form', subcategory: 'Tailoring', defaultColor: '#f1f5f9', icon: ICONS.user,
    parts: [
      { geo: 'cylinder', args: [0.28, 0.32, 0.12, 20], pos: [0, 0.06, 0], accent: true, color: '#334155' },
      { geo: 'cylinder', args: [0.05, 0.05, 0.65, 12], pos: [0, 0.42, 0], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.34, 0.26, 0.85, 20], pos: [0, 1.15, 0] }
    ]
  }
]);

// --- 12. Toys & Creative Objects ---
registerCategory('Toys & Creative Objects', [
  {
    type: 'building_block', name: 'Building Block', subcategory: 'Blocks', defaultColor: '#ef4444', icon: ICONS.cube,
    parts: [
      { geo: 'box', args: [1.2, 0.48, 0.6], pos: [0, 0.24, 0] },
      ...[[-0.36, -0.14], [0, -0.14], [0.36, -0.14], [-0.36, 0.14], [0, 0.14], [0.36, 0.14]].map(([x, z]) => ({
        geo: 'cylinder', args: [0.1, 0.1, 0.1, 16], pos: [x, 0.53, z]
      }))
    ]
  },
  {
    type: 'toy_robot', name: 'Toy Robot', subcategory: 'Figures', defaultColor: '#3b82f6', icon: ICONS.user,
    parts: [
      { geo: 'box', args: [0.7, 0.75, 0.45], pos: [0, 0.85, 0] },
      { geo: 'box', args: [0.48, 0.42, 0.42], pos: [0, 1.5, 0] },
      { geo: 'sphere', args: [0.06, 10, 10], pos: [-0.12, 1.54, 0.22], accent: true, color: '#facc15' },
      { geo: 'sphere', args: [0.06, 10, 10], pos: [0.12, 1.54, 0.22], accent: true, color: '#facc15' },
      { geo: 'box', args: [0.2, 0.45, 0.24], pos: [-0.2, 0.225, 0], accent: true, color: '#64748b' },
      { geo: 'box', args: [0.2, 0.45, 0.24], pos: [0.2, 0.225, 0], accent: true, color: '#64748b' }
    ]
  },
  {
    type: 'spinning_top', name: 'Spinning Top', subcategory: 'Classic', defaultColor: '#ec4899', icon: ICONS.cone,
    parts: [
      { geo: 'cone', args: [0.48, 0.55, 24], pos: [0, 0.275, 0], rot: [Math.PI, 0, 0] },
      { geo: 'cylinder', args: [0.48, 0.48, 0.14, 24], pos: [0, 0.62, 0], accent: true, color: '#f59e0b' },
      { geo: 'cylinder', args: [0.07, 0.07, 0.38, 14], pos: [0, 0.88, 0] }
    ]
  },
  {
    type: 'stacking_rings', name: 'Stacking Rings', subcategory: 'Educational', defaultColor: '#10b981', icon: ICONS.torus,
    parts: [
      { geo: 'cylinder', args: [0.08, 0.08, 1.1, 14], pos: [0, 0.55, 0], accent: true, color: '#cbd5e1' },
      { geo: 'torus', args: [0.42, 0.11, 14, 28], pos: [0, 0.15, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'torus', args: [0.33, 0.1, 14, 28], pos: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#3b82f6' },
      { geo: 'torus', args: [0.24, 0.09, 14, 28], pos: [0, 0.6, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#f59e0b' }
    ]
  }
]);

// --- 13. Plumbing Components ---
registerCategory('Plumbing Components', [
  {
    type: 'elbow_pipe', name: 'Elbow Pipe', subcategory: 'Fittings', defaultColor: '#64748b', icon: ICONS.torus,
    parts: [
      { geo: 'torus', args: [0.45, 0.18, 16, 28, Math.PI / 2], pos: [0, 0.18, 0] },
      { geo: 'cylinder', args: [0.22, 0.22, 0.12, 20], pos: [0.45, 0.18, 0] },
      { geo: 'cylinder', args: [0.22, 0.22, 0.12, 20], pos: [0, 0.63, 0], rot: [0, 0, Math.PI / 2] }
    ]
  },
  {
    type: 't_junction_pipe', name: 'T-Junction Pipe', subcategory: 'Fittings', defaultColor: '#64748b', icon: ICONS.cylinder,
    parts: [
      { geo: 'cylinder', args: [0.18, 0.18, 1.3, 20], pos: [0, 0.22, 0], rot: [0, 0, Math.PI / 2] },
      { geo: 'cylinder', args: [0.18, 0.18, 0.65, 20], pos: [0, 0.54, 0] },
      { geo: 'cylinder', args: [0.23, 0.23, 0.08, 20], pos: [-0.65, 0.22, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#475569' },
      { geo: 'cylinder', args: [0.23, 0.23, 0.08, 20], pos: [0.65, 0.22, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#475569' }
    ]
  },
  {
    type: 'gate_valve', name: 'Gate Valve', subcategory: 'Valves', defaultColor: '#ef4444', icon: ICONS.gear,
    parts: [
      { geo: 'cylinder', args: [0.18, 0.18, 1.0, 18], pos: [0, 0.22, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.12, 0.12, 0.45, 16], pos: [0, 0.48, 0], accent: true, color: '#94a3b8' },
      { geo: 'torus', args: [0.26, 0.045, 12, 24], pos: [0, 0.74, 0], rot: [Math.PI / 2, 0, 0] }
    ]
  },
  {
    type: 'pipe_flange', name: 'Pipe Flange', subcategory: 'Connectors', defaultColor: '#94a3b8', icon: ICONS.torus,
    parts: [
      { geo: 'cylinder', args: [0.5, 0.5, 0.12, 24], pos: [0, 0.06, 0] },
      { geo: 'cylinder', args: [0.24, 0.24, 0.45, 20], pos: [0, 0.28, 0] }
    ]
  }
]);

// --- 14. Construction Tools ---
registerCategory('Construction Tools', [
  {
    type: 'claw_hammer', name: 'Claw Hammer', subcategory: 'Hand Tools', defaultColor: '#64748b', icon: ICONS.wrench,
    parts: [
      { geo: 'cylinder', args: [0.055, 0.065, 1.2, 12], pos: [0, 0.6, 0], accent: true, color: '#b45309' },
      { geo: 'box', args: [0.65, 0.18, 0.18], pos: [0.05, 1.18, 0] }
    ]
  },
  {
    type: 'open_wrench', name: 'Open Wrench', subcategory: 'Hand Tools', defaultColor: '#94a3b8', icon: ICONS.wrench,
    parts: [
      { geo: 'box', args: [1.3, 0.08, 0.18], pos: [0, 0.06, 0] },
      { geo: 'torus', args: [0.18, 0.05, 10, 20, Math.PI * 1.4], pos: [-0.72, 0.06, 0], rot: [Math.PI / 2, 0, 0.7] },
      { geo: 'torus', args: [0.16, 0.05, 10, 20, Math.PI * 1.4], pos: [0.72, 0.06, 0], rot: [Math.PI / 2, 0, 3.8] }
    ]
  },
  {
    type: 'hand_saw', name: 'Hand Saw', subcategory: 'Cutting', defaultColor: '#cbd5e1', icon: ICONS.wrench,
    parts: [
      { geo: 'box', args: [1.3, 0.28, 0.03], pos: [0.2, 0.18, 0] },
      { geo: 'box', args: [0.35, 0.34, 0.12], pos: [-0.55, 0.22, 0], accent: true, color: '#f59e0b' }
    ]
  },
  {
    type: 'power_drill', name: 'Power Drill', subcategory: 'Power Tools', defaultColor: '#eab308', icon: ICONS.wrench,
    parts: [
      { geo: 'box', args: [0.22, 0.55, 0.2], pos: [0, 0.32, 0] },
      { geo: 'box', args: [0.75, 0.26, 0.24], pos: [0.18, 0.68, 0] },
      { geo: 'cylinder', args: [0.08, 0.1, 0.28, 16], pos: [0.68, 0.68, 0], rot: [0, 0, Math.PI / 2], accent: true, color: '#334155' },
      { geo: 'box', args: [0.32, 0.14, 0.24], pos: [0, 0.07, 0], accent: true, color: '#1e293b' }
    ]
  }
]);

// --- 15. Roads & Infrastructure ---
registerCategory('Roads & Infrastructure', [
  {
    type: 'road_segment', name: 'Road Segment', subcategory: 'Pavement', defaultColor: '#334155', icon: ICONS.cube,
    parts: [
      { geo: 'box', args: [2.4, 0.08, 1.8], pos: [0, 0.04, 0] },
      { geo: 'box', args: [0.6, 0.09, 0.1], pos: [-0.6, 0.045, 0], accent: true, color: '#facc15' },
      { geo: 'box', args: [0.6, 0.09, 0.1], pos: [0.6, 0.045, 0], accent: true, color: '#facc15' }
    ]
  },
  {
    type: 'street_barrier', name: 'Street Barrier', subcategory: 'Safety', defaultColor: '#f97316', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.6, 0.65, 0.38], pos: [0, 0.325, 0] },
      { geo: 'box', args: [0.4, 0.66, 0.39], pos: [-0.4, 0.33, 0], accent: true, color: '#f8fafc' },
      { geo: 'box', args: [0.4, 0.66, 0.39], pos: [0.4, 0.33, 0], accent: true, color: '#f8fafc' }
    ]
  },
  {
    type: 'traffic_light', name: 'Traffic Light', subcategory: 'Signals', defaultColor: '#1e293b', icon: ICONS.lamp,
    parts: [
      { geo: 'cylinder', args: [0.06, 0.08, 1.8, 12], pos: [0, 0.9, 0], accent: true, color: '#64748b' },
      { geo: 'box', args: [0.36, 0.86, 0.28], pos: [0, 2.05, 0] },
      { geo: 'sphere', args: [0.09, 12, 12], pos: [0, 2.3, 0.14], accent: true, color: '#ef4444' },
      { geo: 'sphere', args: [0.09, 12, 12], pos: [0, 2.05, 0.14], accent: true, color: '#facc15' },
      { geo: 'sphere', args: [0.09, 12, 12], pos: [0, 1.8, 0.14], accent: true, color: '#22c55e' }
    ]
  },
  {
    type: 'arch_bridge', name: 'Arch Bridge', subcategory: 'Bridges', defaultColor: '#94a3b8', icon: ICONS.home,
    parts: [
      { geo: 'box', args: [2.8, 0.14, 1.1], pos: [0, 0.62, 0] },
      { geo: 'torus', args: [1.1, 0.1, 12, 28, Math.PI], pos: [0, 0.05, 0.45] },
      { geo: 'torus', args: [1.1, 0.1, 12, 28, Math.PI], pos: [0, 0.05, -0.45] }
    ]
  }
]);

// --- 16. Aircraft & Aviation ---
registerCategory('Aircraft & Aviation', [
  {
    type: 'jet_airplane', name: 'Jet Airplane', subcategory: 'Commercial', defaultColor: '#e2e8f0', icon: ICONS.plane,
    parts: [
      { geo: 'capsule', args: [0.22, 1.8, 12, 20], pos: [0, 0.4, 0], rot: [0, 0, Math.PI / 2] },
      { geo: 'box', args: [0.55, 0.06, 2.2], pos: [0.1, 0.38, 0], accent: true, color: '#3b82f6' },
      { geo: 'box', args: [0.35, 0.48, 0.06], pos: [-0.85, 0.7, 0], accent: true, color: '#3b82f6' },
      { geo: 'box', args: [0.3, 0.05, 0.85], pos: [-0.85, 0.45, 0] }
    ]
  },
  {
    type: 'helicopter', name: 'Helicopter', subcategory: 'Rotorcraft', defaultColor: '#ef4444', icon: ICONS.plane,
    parts: [
      { geo: 'sphere', args: [0.42, 18, 16], pos: [0.2, 0.55, 0] },
      { geo: 'cylinder', args: [0.1, 0.14, 1.2, 12], pos: [-0.55, 0.62, 0], rot: [0, 0, Math.PI / 2] },
      { geo: 'box', args: [2.2, 0.04, 0.14], pos: [0.1, 1.05, 0], accent: true, color: '#1e293b' },
      { geo: 'box', args: [0.14, 0.04, 2.2], pos: [0.1, 1.05, 0], accent: true, color: '#1e293b' },
      { geo: 'cylinder', args: [0.03, 0.03, 1.2, 8], pos: [0.1, 0.05, 0.32], rot: [0, 0, Math.PI / 2], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.03, 0.03, 1.2, 8], pos: [0.1, 0.05, -0.32], rot: [0, 0, Math.PI / 2], accent: true, color: '#64748b' }
    ]
  },
  {
    type: 'propeller', name: 'Aircraft Propeller', subcategory: 'Propulsion', defaultColor: '#475569', icon: ICONS.gear,
    parts: [
      { geo: 'cone', args: [0.18, 0.35, 16], pos: [0, 0.7, 0.15], rot: [Math.PI / 2, 0, 0], accent: true, color: '#cbd5e1' },
      { geo: 'box', args: [0.16, 1.4, 0.05], pos: [0, 0.7, 0] },
      { geo: 'box', args: [1.4, 0.16, 0.05], pos: [0, 0.7, 0] }
    ]
  },
  {
    type: 'radar_dish', name: 'Radar Dish', subcategory: 'Avionics', defaultColor: '#cbd5e1', icon: ICONS.sphere,
    parts: [
      { geo: 'cylinder', args: [0.25, 0.35, 0.6, 16], pos: [0, 0.3, 0], accent: true, color: '#475569' },
      { geo: 'sphere', args: [0.65, 20, 14, 0, Math.PI * 2, 0, 1.1], pos: [0, 1.0, 0], rot: [2.2, 0, 0] }
    ]
  }
]);

// --- 17. Marine & Ships ---
registerCategory('Marine & Ships', [
  {
    type: 'cargo_ship', name: 'Cargo Ship', subcategory: 'Vessels', defaultColor: '#dc2626', icon: ICONS.anchor,
    parts: [
      { geo: 'box', args: [2.4, 0.45, 0.85], pos: [0, 0.225, 0] },
      { geo: 'box', args: [0.55, 0.65, 0.75], pos: [-0.75, 0.75, 0], accent: true, color: '#f8fafc' },
      { geo: 'box', args: [1.1, 0.35, 0.68], pos: [0.25, 0.62, 0], accent: true, color: '#2563eb' }
    ]
  },
  {
    type: 'sailboat', name: 'Sailboat', subcategory: 'Recreation', defaultColor: '#f8fafc', icon: ICONS.anchor,
    parts: [
      { geo: 'box', args: [1.8, 0.32, 0.7], pos: [0, 0.16, 0], accent: true, color: '#3b82f6' },
      { geo: 'cylinder', args: [0.03, 0.04, 1.7, 10], pos: [0, 1.15, 0], accent: true, color: '#78350f' },
      { geo: 'cone', args: [0.55, 1.35, 3], pos: [0.15, 1.15, 0] }
    ]
  },
  {
    type: 'ship_anchor', name: 'Ship Anchor', subcategory: 'Hardware', defaultColor: '#334155', icon: ICONS.anchor,
    parts: [
      { geo: 'torus', args: [0.16, 0.04, 10, 20], pos: [0, 1.45, 0] },
      { geo: 'cylinder', args: [0.06, 0.07, 1.1, 12], pos: [0, 0.75, 0] },
      { geo: 'box', args: [0.65, 0.09, 0.09], pos: [0, 1.15, 0] },
      { geo: 'torus', args: [0.45, 0.07, 10, 24, Math.PI], pos: [0, 0.45, 0], rot: [0, 0, Math.PI] }
    ]
  },
  {
    type: 'marine_buoy', name: 'Marine Buoy', subcategory: 'Navigation', defaultColor: '#ef4444', icon: ICONS.anchor,
    parts: [
      { geo: 'cylinder', args: [0.5, 0.45, 0.35, 20], pos: [0, 0.175, 0] },
      { geo: 'cone', args: [0.35, 0.9, 12], pos: [0, 0.8, 0] },
      { geo: 'sphere', args: [0.1, 12, 12], pos: [0, 1.32, 0], accent: true, color: '#facc15' }
    ]
  }
]);

// --- 18. Musical Instruments ---
registerCategory('Musical Instruments', [
  {
    type: 'acoustic_guitar', name: 'Acoustic Guitar', subcategory: 'Strings', defaultColor: '#d97706', icon: ICONS.music,
    parts: [
      { geo: 'cylinder', args: [0.36, 0.36, 0.16, 24], pos: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'cylinder', args: [0.26, 0.26, 0.16, 24], pos: [0, 0.72, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'cylinder', args: [0.11, 0.11, 0.02, 20], pos: [0, 0.68, 0.085], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e293b' },
      { geo: 'box', args: [0.12, 0.85, 0.06], pos: [0, 1.35, 0.02], accent: true, color: '#78350f' }
    ]
  },
  {
    type: 'grand_piano', name: 'Grand Piano', subcategory: 'Keyboards', defaultColor: '#1e293b', icon: ICONS.music,
    parts: [
      { geo: 'box', args: [1.5, 0.25, 1.3], pos: [0, 0.82, 0] },
      { geo: 'box', args: [1.45, 0.08, 0.35], pos: [0, 0.74, 0.72], accent: true, color: '#f8fafc' },
      { geo: 'cylinder', args: [0.05, 0.04, 0.7, 10], pos: [-0.62, 0.35, 0.52] },
      { geo: 'cylinder', args: [0.05, 0.04, 0.7, 10], pos: [0.62, 0.35, 0.52] },
      { geo: 'cylinder', args: [0.05, 0.04, 0.7, 10], pos: [0, 0.35, -0.52] }
    ]
  },
  {
    type: 'drum_kit', name: 'Drum Kit', subcategory: 'Percussion', defaultColor: '#dc2626', icon: ICONS.music,
    parts: [
      { geo: 'cylinder', args: [0.45, 0.45, 0.5, 24], pos: [0, 0.45, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'cylinder', args: [0.24, 0.24, 0.22, 20], pos: [-0.5, 0.72, 0.1] },
      { geo: 'cylinder', args: [0.32, 0.32, 0.02, 24], pos: [0.58, 1.15, -0.1], accent: true, color: '#facc15' },
      { geo: 'cylinder', args: [0.025, 0.025, 1.15, 8], pos: [0.58, 0.575, -0.1], accent: true, color: '#94a3b8' }
    ]
  },
  {
    type: 'mic_stand', name: 'Microphone Stand', subcategory: 'Audio', defaultColor: '#334155', icon: ICONS.music,
    parts: [
      { geo: 'cylinder', args: [0.26, 0.28, 0.05, 20], pos: [0, 0.025, 0] },
      { geo: 'cylinder', args: [0.025, 0.03, 1.4, 12], pos: [0, 0.72, 0], accent: true, color: '#94a3b8' },
      { geo: 'sphere', args: [0.09, 14, 14], pos: [0, 1.48, 0.05], accent: true, color: '#cbd5e1' }
    ]
  }
]);

// --- 19. Medical Equipment ---
registerCategory('Medical Equipment', [
  {
    type: 'hospital_bed', name: 'Hospital Bed', subcategory: 'Patient Care', defaultColor: '#f8fafc', icon: ICONS.med,
    parts: [
      { geo: 'box', args: [2.0, 0.22, 1.0], pos: [0, 0.55, 0] },
      { geo: 'box', args: [1.9, 0.15, 0.92], pos: [0, 0.73, 0], accent: true, color: '#93c5fd' },
      { geo: 'box', args: [0.08, 0.65, 1.0], pos: [-0.96, 0.72, 0], accent: true, color: '#cbd5e1' },
      { geo: 'cylinder', args: [0.04, 0.04, 0.45, 10], pos: [-0.85, 0.225, 0.42], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.04, 0.04, 0.45, 10], pos: [0.85, 0.225, 0.42], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.04, 0.04, 0.45, 10], pos: [-0.85, 0.225, -0.42], accent: true, color: '#64748b' },
      { geo: 'cylinder', args: [0.04, 0.04, 0.45, 10], pos: [0.85, 0.225, -0.42], accent: true, color: '#64748b' }
    ]
  },
  {
    type: 'iv_stand', name: 'IV Stand', subcategory: 'Infusion', defaultColor: '#cbd5e1', icon: ICONS.med,
    parts: [
      { geo: 'cylinder', args: [0.3, 0.3, 0.05, 5], pos: [0, 0.025, 0] },
      { geo: 'cylinder', args: [0.03, 0.035, 1.8, 12], pos: [0, 0.92, 0] },
      { geo: 'box', args: [0.18, 0.28, 0.08], pos: [0.14, 1.58, 0], accent: true, color: '#38bdf8' }
    ]
  },
  {
    type: 'stethoscope', name: 'Stethoscope', subcategory: 'Diagnostics', defaultColor: '#3b82f6', icon: ICONS.med,
    parts: [
      { geo: 'torus', args: [0.36, 0.035, 10, 28, Math.PI * 1.3], pos: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'cylinder', args: [0.12, 0.12, 0.06, 18], pos: [0.38, 0.05, 0.2], accent: true, color: '#cbd5e1' }
    ]
  },
  {
    type: 'medical_cabinet', name: 'Medical Cabinet', subcategory: 'Storage', defaultColor: '#f8fafc', icon: ICONS.med,
    parts: [
      { geo: 'box', args: [1.0, 1.6, 0.55], pos: [0, 0.8, 0] },
      { geo: 'box', args: [0.28, 0.08, 0.04], pos: [0, 1.15, 0.28], accent: true, color: '#ef4444' },
      { geo: 'box', args: [0.08, 0.28, 0.04], pos: [0, 1.15, 0.28], accent: true, color: '#ef4444' }
    ]
  }
]);

// --- 20. Architecture Decorations ---
registerCategory('Architecture Decorations', [
  {
    type: 'classical_column', name: 'Classical Column', subcategory: 'Columns', defaultColor: '#e2e8f0', icon: ICONS.home,
    parts: [
      { geo: 'box', args: [0.75, 0.18, 0.75], pos: [0, 0.09, 0] },
      { geo: 'cylinder', args: [0.24, 0.28, 1.8, 20], pos: [0, 1.08, 0] },
      { geo: 'box', args: [0.75, 0.18, 0.75], pos: [0, 2.07, 0] }
    ]
  },
  {
    type: 'stone_archway', name: 'Stone Archway', subcategory: 'Arches', defaultColor: '#cbd5e1', icon: ICONS.home,
    parts: [
      { geo: 'box', args: [0.32, 1.2, 0.4], pos: [-0.65, 0.6, 0] },
      { geo: 'box', args: [0.32, 1.2, 0.4], pos: [0.65, 0.6, 0] },
      { geo: 'torus', args: [0.65, 0.18, 12, 24, Math.PI], pos: [0, 1.2, 0] }
    ]
  },
  {
    type: 'balustrade', name: 'Balustrade', subcategory: 'Railings', defaultColor: '#e2e8f0', icon: ICONS.home,
    parts: [
      { geo: 'box', args: [1.8, 0.12, 0.28], pos: [0, 0.06, 0] },
      { geo: 'box', args: [1.8, 0.12, 0.28], pos: [0, 0.94, 0] },
      ...[-0.6, -0.2, 0.2, 0.6].map(x => ({ geo: 'cylinder', args: [0.08, 0.1, 0.78, 12], pos: [x, 0.5, 0] }))
    ]
  },
  {
    type: 'tiered_fountain', name: 'Tiered Fountain', subcategory: 'Water Features', defaultColor: '#cbd5e1', icon: ICONS.home,
    parts: [
      { geo: 'cylinder', args: [1.0, 0.9, 0.3, 24], pos: [0, 0.15, 0] },
      { geo: 'cylinder', args: [0.9, 0.9, 0.06, 24], pos: [0, 0.28, 0], accent: true, color: '#38bdf8' },
      { geo: 'cylinder', args: [0.18, 0.24, 0.8, 16], pos: [0, 0.55, 0] },
      { geo: 'cylinder', args: [0.55, 0.25, 0.16, 20], pos: [0, 0.95, 0] }
    ]
  }
]);

// --- 21. Doors, Windows & Frames ---
registerCategory('Doors, Windows & Frames', [
  {
    type: 'panel_door', name: 'Panel Door', subcategory: 'Doors', defaultColor: '#92400e', icon: ICONS.door,
    parts: [
      { geo: 'box', args: [1.05, 2.05, 0.12], pos: [0, 1.025, 0], accent: true, color: '#f8fafc' },
      { geo: 'box', args: [0.88, 1.95, 0.08], pos: [0, 0.98, 0.01] },
      { geo: 'sphere', args: [0.055, 12, 12], pos: [0.34, 0.95, 0.08], accent: true, color: '#facc15' }
    ]
  },
  {
    type: 'double_window', name: 'Double Window', subcategory: 'Windows', defaultColor: '#f8fafc', icon: ICONS.door,
    parts: [
      { geo: 'box', args: [1.4, 1.1, 0.12], pos: [0, 0.65, 0] },
      { geo: 'box', args: [0.55, 0.9, 0.04], pos: [-0.34, 0.65, 0.02], accent: true, color: '#bae6fd' },
      { geo: 'box', args: [0.55, 0.9, 0.04], pos: [0.34, 0.65, 0.02], accent: true, color: '#bae6fd' }
    ]
  },
  {
    type: 'sliding_door', name: 'Sliding Door', subcategory: 'Doors', defaultColor: '#475569', icon: ICONS.door,
    parts: [
      { geo: 'box', args: [1.8, 2.0, 0.12], pos: [0, 1.0, 0] },
      { geo: 'box', args: [0.76, 1.8, 0.04], pos: [-0.42, 1.0, 0.03], accent: true, color: '#bae6fd' },
      { geo: 'box', args: [0.76, 1.8, 0.04], pos: [0.42, 1.0, -0.02], accent: true, color: '#bae6fd' }
    ]
  },
  {
    type: 'door_frame', name: 'Door Frame', subcategory: 'Frames', defaultColor: '#cbd5e1', icon: ICONS.door,
    parts: [
      { geo: 'box', args: [0.14, 2.0, 0.18], pos: [-0.5, 1.0, 0] },
      { geo: 'box', args: [0.14, 2.0, 0.18], pos: [0.5, 1.0, 0] },
      { geo: 'box', args: [1.14, 0.14, 0.18], pos: [0, 2.07, 0] }
    ]
  }
]);

// --- 22. Storage & Containers ---
registerCategory('Storage & Containers', [
  {
    type: 'wooden_crate', name: 'Wooden Crate', subcategory: 'Crates', defaultColor: '#b45309', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.1, 1.0, 1.1], pos: [0, 0.5, 0] },
      { geo: 'box', args: [1.14, 0.12, 1.14], pos: [0, 0.94, 0], accent: true, color: '#92400e' },
      { geo: 'box', args: [1.14, 0.12, 1.14], pos: [0, 0.06, 0], accent: true, color: '#92400e' }
    ]
  },
  {
    type: 'steel_barrel', name: 'Steel Barrel', subcategory: 'Drums', defaultColor: '#2563eb', icon: ICONS.cylinder,
    parts: [
      { geo: 'cylinder', args: [0.44, 0.44, 1.25, 24], pos: [0, 0.625, 0] },
      { geo: 'torus', args: [0.45, 0.025, 10, 24], pos: [0, 0.35, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e40af' },
      { geo: 'torus', args: [0.45, 0.025, 10, 24], pos: [0, 0.9, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#1e40af' }
    ]
  },
  {
    type: 'storage_bin', name: 'Storage Bin', subcategory: 'Totes', defaultColor: '#0ea5e9', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.1, 0.62, 0.78], pos: [0, 0.31, 0] },
      { geo: 'box', args: [1.16, 0.08, 0.84], pos: [0, 0.65, 0], accent: true, color: '#0369a1' }
    ]
  },
  {
    type: 'cargo_pallet', name: 'Cargo Pallet', subcategory: 'Logistics', defaultColor: '#d97706', icon: ICONS.box,
    parts: [
      { geo: 'box', args: [1.4, 0.04, 1.2], pos: [0, 0.14, 0] },
      { geo: 'box', args: [1.4, 0.04, 1.2], pos: [0, 0.02, 0] },
      { geo: 'box', args: [0.16, 0.08, 1.2], pos: [-0.55, 0.08, 0] },
      { geo: 'box', args: [0.16, 0.08, 1.2], pos: [0, 0.08, 0] },
      { geo: 'box', args: [0.16, 0.08, 1.2], pos: [0.55, 0.08, 0] }
    ]
  }
]);

// --- 23. Food & Kitchen Objects ---
registerCategory('Food & Kitchen Objects', [
  {
    type: 'coffee_mug', name: 'Coffee Mug', subcategory: 'Drinkware', defaultColor: '#f8fafc', icon: ICONS.cup,
    parts: [
      { geo: 'cylinder', args: [0.3, 0.28, 0.65, 24], pos: [0, 0.325, 0] },
      { geo: 'cylinder', args: [0.26, 0.26, 0.02, 24], pos: [0, 0.62, 0], accent: true, color: '#451a03' },
      { geo: 'torus', args: [0.16, 0.04, 10, 20, Math.PI], pos: [0.3, 0.34, 0], rot: [0, 0, -Math.PI / 2] }
    ]
  },
  {
    type: 'wine_bottle', name: 'Wine Bottle', subcategory: 'Beverages', defaultColor: '#15803d', icon: ICONS.flask,
    parts: [
      { geo: 'cylinder', args: [0.22, 0.22, 0.72, 24], pos: [0, 0.36, 0] },
      { geo: 'cylinder', args: [0.08, 0.22, 0.28, 24], pos: [0, 0.86, 0] },
      { geo: 'cylinder', args: [0.08, 0.08, 0.3, 20], pos: [0, 1.15, 0] },
      { geo: 'cylinder', args: [0.225, 0.225, 0.28, 24], pos: [0, 0.4, 0], accent: true, color: '#fef3c7' }
    ]
  },
  {
    type: 'dinner_plate', name: 'Dinner Plate', subcategory: 'Tableware', defaultColor: '#f8fafc', icon: ICONS.sphere,
    parts: [
      { geo: 'cylinder', args: [0.65, 0.48, 0.08, 32], pos: [0, 0.04, 0] },
      { geo: 'torus', args: [0.46, 0.015, 8, 32], pos: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0], accent: true, color: '#cbd5e1' }
    ]
  },
  {
    type: 'layer_cake', name: 'Layer Cake', subcategory: 'Desserts', defaultColor: '#fbcfe8', icon: ICONS.cup,
    parts: [
      { geo: 'cylinder', args: [0.55, 0.55, 0.32, 28], pos: [0, 0.16, 0] },
      { geo: 'cylinder', args: [0.38, 0.38, 0.28, 28], pos: [0, 0.46, 0], accent: true, color: '#f472b6' },
      { geo: 'sphere', args: [0.07, 12, 12], pos: [0, 0.65, 0], accent: true, color: '#ef4444' }
    ]
  }
]);

// --- 24. Jewelry & Accessories ---
registerCategory('Jewelry & Accessories', [
  {
    type: 'diamond_ring', name: 'Diamond Ring', subcategory: 'Rings', defaultColor: '#facc15', icon: ICONS.gem,
    parts: [
      { geo: 'torus', args: [0.42, 0.07, 16, 36], pos: [0, 0.48, 0] },
      { geo: 'octahedron', args: [0.18, 0], pos: [0, 0.98, 0], accent: true, color: '#bae6fd' }
    ]
  },
  {
    type: 'wristwatch', name: 'Wristwatch', subcategory: 'Watches', defaultColor: '#94a3b8', icon: ICONS.gem,
    parts: [
      { geo: 'torus', args: [0.4, 0.07, 12, 28], pos: [0, 0.45, 0] },
      { geo: 'cylinder', args: [0.24, 0.24, 0.12, 24], pos: [0, 0.88, 0] },
      { geo: 'cylinder', args: [0.2, 0.2, 0.02, 24], pos: [0, 0.945, 0], accent: true, color: '#1e293b' }
    ]
  },
  {
    type: 'pendant_necklace', name: 'Pendant Necklace', subcategory: 'Necklaces', defaultColor: '#facc15', icon: ICONS.gem,
    parts: [
      { geo: 'torus', args: [0.5, 0.025, 10, 32], pos: [0, 0.55, 0], rot: [Math.PI / 2, 0, 0] },
      { geo: 'octahedron', args: [0.15, 0], pos: [0, 0.55, 0.56], accent: true, color: '#ec4899' }
    ]
  },
  {
    type: 'royal_crown', name: 'Royal Crown', subcategory: 'Headwear', defaultColor: '#facc15', icon: ICONS.gem,
    parts: [
      { geo: 'cylinder', args: [0.48, 0.44, 0.25, 24], pos: [0, 0.125, 0] },
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return { geo: 'cone', args: [0.1, 0.34, 8], pos: [Math.cos(a) * 0.43, 0.4, Math.sin(a) * 0.43] };
      })
    ]
  }
]);

// --- 25. Science & Laboratory Equipment ---
registerCategory('Science & Laboratory Equipment', [
  {
    type: 'erlenmeyer_flask', name: 'Erlenmeyer Flask', subcategory: 'Glassware', defaultColor: '#bae6fd', icon: ICONS.flask,
    parts: [
      { geo: 'cone', args: [0.45, 0.78, 24], pos: [0, 0.39, 0] },
      { geo: 'cylinder', args: [0.12, 0.14, 0.42, 20], pos: [0, 0.92, 0] },
      { geo: 'cone', args: [0.38, 0.35, 24], pos: [0, 0.19, 0], accent: true, color: '#22c55e' }
    ]
  },
  {
    type: 'microscope', name: 'Microscope', subcategory: 'Optics', defaultColor: '#f8fafc', icon: ICONS.flask,
    parts: [
      { geo: 'box', args: [0.6, 0.1, 0.75], pos: [0, 0.05, 0], accent: true, color: '#334155' },
      { geo: 'box', args: [0.14, 0.9, 0.16], pos: [0, 0.5, -0.24] },
      { geo: 'box', args: [0.45, 0.05, 0.45], pos: [0, 0.42, 0.05], accent: true, color: '#1e293b' },
      { geo: 'cylinder', args: [0.08, 0.08, 0.55, 16], pos: [0, 0.92, 0.05], rot: [0.25, 0, 0], accent: true, color: '#475569' }
    ]
  },
  {
    type: 'test_tube_rack', name: 'Test Tube Rack', subcategory: 'Holders', defaultColor: '#d97706', icon: ICONS.flask,
    parts: [
      { geo: 'box', args: [1.2, 0.06, 0.35], pos: [0, 0.03, 0] },
      { geo: 'box', args: [1.2, 0.05, 0.35], pos: [0, 0.55, 0] },
      ...[-0.36, 0, 0.36].map(x => ({ geo: 'capsule', args: [0.07, 0.65, 8, 12], pos: [x, 0.48, 0], accent: true, color: '#38bdf8' }))
    ]
  },
  {
    type: 'glass_beaker', name: 'Glass Beaker', subcategory: 'Glassware', defaultColor: '#e0f2fe', icon: ICONS.flask,
    parts: [
      { geo: 'cylinder', args: [0.38, 0.38, 0.85, 24], pos: [0, 0.425, 0] },
      { geo: 'cylinder', args: [0.35, 0.35, 0.45, 24], pos: [0, 0.24, 0], accent: true, color: '#3b82f6' }
    ]
  }
]);

// --- 26. Studio Lights ---
registerCategory('Studio Lights', [
  {
    type: 'point_light', name: 'Point Light', subcategory: 'Lights', defaultColor: '#fef08a', icon: ICONS.lamp,
    parts: [
      { geo: 'sphere', args: [0.22, 16, 14], pos: [0, 1.2, 0] },
      { geo: 'cylinder', args: [0.1, 0.14, 0.18, 12], pos: [0, 0.98, 0], accent: true, color: '#64748b' }
    ]
  },
  {
    type: 'spot_light', name: 'Spot Light', subcategory: 'Lights', defaultColor: '#fde047', icon: ICONS.lamp,
    parts: [
      { geo: 'cone', args: [0.28, 0.45, 16], pos: [0, 1.5, 0], rot: [Math.PI, 0, 0], accent: true, color: '#334155' },
      { geo: 'sphere', args: [0.16, 14, 12], pos: [0, 1.32, 0] }
    ]
  }
]);
})();
