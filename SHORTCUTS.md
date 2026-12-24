# 3D Builder Studio — Keyboard Shortcuts Reference

Quick reference for all active keyboard shortcuts in **3D Builder Studio**. Press `?` inside the app at any time to open the built-in **Keyboard Shortcuts** modal, or press `Ctrl+K` to search actions in the **Command Palette**.

> **Note:** Shortcuts automatically pause while typing in text/number inputs (`Esc` blurs the active field) or when a modal dialog is open (`Esc` closes the topmost modal).

---

## 1. Mode-Aware Arrow Keys (Move, Rotate, Scale & Camera)

Arrow keys adapt dynamically to the active transform mode (`W` Move, `E` Rotate, `R` Scale) and automatically batch continuous key presses into a single Undo step (`350ms` debounce).

### When Object(s) Are Selected

| Active Mode | Key Combination | Action | Step / Precision |
| :--- | :--- | :--- | :--- |
| **Move (`W`)** | `ArrowLeft` / `ArrowRight` | Nudge along **X** axis (`-X` / `+X`) | `0.25m` (`0.5m` if Grid Snap is on) |
| **Move (`W`)** | `ArrowUp` / `ArrowDown` | Nudge along **Z** axis (`-Z` forward / `+Z` back) | `0.25m` (`0.5m` if Grid Snap is on) |
| **Move (`W`)** | `Alt + ArrowUp` / `ArrowDown` | Nudge vertically along **Y** axis (`+Y` / `-Y`) | `0.25m` (`0.5m` if Grid Snap is on) |
| **Move (`W`)** | `Shift + Arrow` (with above) | Fine precision nudge on active axis | `0.05m` |
| **Move (`W`)** | `Ctrl + ArrowLeft` / `ArrowRight` | Quick rotate around **Y** axis | `15°` (`5°` with `Shift`) |
| **Rotate (`E`)** | `ArrowLeft` / `ArrowRight` | Rotate around **Y** axis (Yaw) | `±15°` (`±5°` with `Shift`) |
| **Rotate (`E`)** | `ArrowUp` / `ArrowDown` | Tilt around **X** axis (Pitch) | `±15°` (`±5°` with `Shift`) |
| **Rotate (`E`)** | `Alt + ArrowLeft` / `ArrowRight` | Roll around **Z** axis | `±15°` (`±5°` with `Shift`) |
| **Scale (`R`)** | `ArrowUp` / `ArrowDown` | Uniform scale (**X / Y / Z** together) | `±0.1` (`±0.02` with `Shift`, min `0.05`) |
| **Scale (`R`)** | `ArrowLeft` / `ArrowRight` | Stretch / shrink **X** axis | `±0.1` (`±0.02` with `Shift`, min `0.05`) |
| **Scale (`R`)** | `Alt + ArrowUp` / `ArrowDown` | Stretch / shrink **Y** axis | `±0.1` (`±0.02` with `Shift`, min `0.05`) |
| **Scale (`R`)** | `Ctrl + ArrowUp` / `ArrowDown` | Stretch / shrink **Z** axis | `±0.1` (`±0.02` with `Shift`, min `0.05`) |

### When Nothing Is Selected

| Key Combination | Action | Step |
| :--- | :--- | :--- |
| `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` | Pan camera & orbit target across **X / Z** | `0.6m` (`0.15m` with `Shift`) |

---

## 2. Transform Tools & Viewport Toggles

| Key | Action |
| :--- | :--- |
| `W` | Switch to **Move** tool |
| `E` | Switch to **Rotate** tool |
| `R` | Switch to **Scale** tool |
| `[` / `]` | Uniform scale selected object(s) by **0.9x** / **1.1x** (quick resize in any mode) |
| `Q` | Toggle **World / Local** gizmo coordinate space |
| `X` | Toggle **Grid Snap** |
| `G` | Toggle **Grid** visibility |
| `U` | Toggle **Surface Snap** (stacking on top of other meshes) |
| `M` | Toggle **Measure / Ruler** mode |
| `P` | Toggle **Turntable** camera animation |
| `T` | Open **3D Text Generator** modal |
| `/` | Focus **Component Library** search bar |
| `?` | Open **Keyboard Shortcuts** modal |

---

## 3. Camera Presets & Floor Placement

| Key | Action |
| :--- | :--- |
| `1` | **Isometric** camera view |
| `2` | **Front** camera view |
| `3` | **Side** camera view |
| `4` | **Top** camera view |
| `Home` | **Reset View** (return to Isometric camera) |
| `F` | **Focus** camera on selected object(s) |
| `End` or `0` | **Drop to Floor** (rest selection cleanly on `y = 0`) |

---

## 4. Selection, Visibility & Hierarchy

| Key | Action |
| :--- | :--- |
| `Tab` / `Shift + Tab` | Cycle forward / backward through scene objects |
| `Enter` | Enter **Group Isolation** mode (when a group is selected) |
| `H` | **Hide / Show** selected object(s) |
| `Alt + H` | **Unhide All** hidden objects in the scene |
| `L` | **Lock / Unlock** selected object(s) |
| `Ctrl + A` | **Select All** scene objects |
| `Ctrl + I` | **Invert Selection** |
| `Esc` | Step-out / cancel: Close open modal/menu → Exit Turntable → Exit Ruler → Exit Group Isolation → Deselect all |

---

## 5. Editing, CSG Booleans & Project Actions

| Key | Action |
| :--- | :--- |
| `Ctrl + Z` | **Undo** |
| `Ctrl + Y` or `Ctrl + Shift + Z` | **Redo** |
| `Ctrl + C` | **Copy** selection |
| `Ctrl + V` | **Paste** selection |
| `Ctrl + D` | **Duplicate** selection |
| `Ctrl + G` | **Group** selected objects |
| `Ctrl + Shift + G` | **Ungroup** selected group |
| `B` | **CSG Boolean Subtract** (with 2 objects selected) |
| `Ctrl + B` | **CSG Boolean Union** (with 2 objects selected) |
| `Alt + M` | **Mirror** selection across **X** axis (in place) |
| `Ctrl + Shift + M` | **Mirror & Copy** selection across **X** axis |
| `Delete` / `Backspace` | **Delete** selected object(s) |
| `Ctrl + K` | Open **Command Palette** |
| `Ctrl + S` | **Save Project** |

---

*Tip: In Three.js's right-handed coordinate system, `+X` is right, `+Y` is up, and `+Z` points toward the viewer (`-Z` is forward into the scene).*
