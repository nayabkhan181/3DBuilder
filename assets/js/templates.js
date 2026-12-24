(() => {
  const App = (window.App3D = window.App3D || {});

  App.STARTER_TEMPLATES = [
    {
      id: 'tpl_desk_setup',
      name: 'Modern Desk Setup',
      description: 'Workspace desk, ergonomic chair, display monitor, desk lamp, and coffee mug.',
      objects: [
        { type: 'office_desk', name: 'Workspace Desk', position: { x: 0, y: 0, z: 0 }, material: { color: '#d97706', preset: 'matte', texturePreset: 'wood', textureRepeat: 2 } },
        { type: 'monitor_display', name: 'Display Monitor', position: { x: 0, y: 0.94, z: -0.2 }, material: { color: '#1e293b', preset: 'glossy' } },
        { type: 'desk_lamp', name: 'Task Lamp', position: { x: -0.75, y: 0.94, z: -0.25 }, rotation: { x: 0, y: 0.4, z: 0 }, material: { color: '#3b82f6', preset: 'metallic' } },
        { type: 'coffee_mug', name: 'Coffee Mug', position: { x: 0.65, y: 0.94, z: 0.2 }, scale: { x: 0.45, y: 0.45, z: 0.45 }, material: { color: '#f8fafc', preset: 'glossy' } },
        { type: 'swivel_chair', name: 'Office Chair', position: { x: 0, y: 0, z: 1.1 }, rotation: { x: 0, y: Math.PI, z: 0 }, material: { color: '#334155', preset: 'standard' } }
      ]
    },
    {
      id: 'tpl_low_poly_street',
      name: 'Low-Poly Street',
      description: 'Road segment with sedan car, street lamp, traffic signal, and pine trees.',
      objects: [
        { type: 'road_segment', name: 'Main Road', position: { x: 0, y: 0, z: 0 }, scale: { x: 2.5, y: 1, z: 1.2 }, material: { color: '#334155', preset: 'matte' } },
        { type: 'sedan_car', name: 'Sedan Car', position: { x: -0.8, y: 0.08, z: 0.35 }, material: { color: '#3b82f6', preset: 'glossy' } },
        { type: 'traffic_light', name: 'Signal Post', position: { x: 2.1, y: 0, z: -1.2 }, material: { color: '#1e293b', preset: 'metallic' } },
        { type: 'street_lamp', name: 'Street Lamp', position: { x: -2.0, y: 0, z: -1.25 }, material: { color: '#334155', preset: 'metallic' } },
        { type: 'pine_tree', name: 'Pine Tree 1', position: { x: -2.8, y: 0, z: 1.8 }, material: { color: '#16a34a', preset: 'matte' } },
        { type: 'oak_tree', name: 'Oak Tree 1', position: { x: 2.6, y: 0, z: 1.8 }, material: { color: '#22c55e', preset: 'matte' } }
      ]
    },
    {
      id: 'tpl_robotic_cell',
      name: 'Robotic Assembly Cell',
      description: 'Automated factory conveyor line with robotic arm, crate, and storage bin.',
      objects: [
        { type: 'conveyor_belt', name: 'Conveyor Line', position: { x: 0, y: 0, z: 0 }, material: { color: '#475569', preset: 'metallic' } },
        { type: 'robotic_arm', name: 'Assembly Robot', position: { x: 0, y: 0, z: -1.1 }, material: { color: '#f59e0b', preset: 'glossy' } },
        { type: 'wooden_crate', name: 'Shipping Crate', position: { x: -0.7, y: 0.78, z: 0 }, scale: { x: 0.45, y: 0.45, z: 0.45 }, material: { color: '#b45309', preset: 'matte', texturePreset: 'wood', textureRepeat: 1 } },
        { type: 'storage_bin', name: 'Parts Bin', position: { x: 1.8, y: 0, z: 0.2 }, material: { color: '#0ea5e9', preset: 'standard' } },
        { type: 'cargo_pallet', name: 'Loading Pallet', position: { x: -2.2, y: 0, z: 0 }, material: { color: '#d97706', preset: 'matte' } }
      ]
    },
    {
      id: 'tpl_courtyard',
      name: 'Architectural Courtyard',
      description: 'Tiered fountain framed by classical columns, archway, and garden shrubs.',
      objects: [
        { type: 'tiered_fountain', name: 'Center Fountain', position: { x: 0, y: 0, z: 0 }, material: { color: '#cbd5e1', preset: 'matte', texturePreset: 'marble', textureRepeat: 2 } },
        { type: 'stone_archway', name: 'North Archway', position: { x: 0, y: 0, z: -2.6 }, material: { color: '#cbd5e1', preset: 'matte', texturePreset: 'concrete', textureRepeat: 2 } },
        { type: 'classical_column', name: 'West Column', position: { x: -2.2, y: 0, z: -1.6 }, material: { color: '#e2e8f0', preset: 'matte' } },
        { type: 'classical_column', name: 'East Column', position: { x: 2.2, y: 0, z: -1.6 }, material: { color: '#e2e8f0', preset: 'matte' } },
        { type: 'garden_bush', name: 'Shrub West', position: { x: -2.2, y: 0, z: 1.6 }, material: { color: '#15803d', preset: 'matte' } },
        { type: 'garden_bush', name: 'Shrub East', position: { x: 2.2, y: 0, z: 1.6 }, material: { color: '#15803d', preset: 'matte' } }
      ]
    }
  ];
})();
