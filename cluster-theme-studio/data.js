// Sample data for the mockup. Pictograms are our own simple shapes (stroke style, 24x24) or Material Design Icons (Apache-2.0, see LICENSES/).
"use strict";
const W = 64, GAP = 4;                       // light box size and minimum gap, in cluster pixels (1920x720)
const CENTRE = [620, 130, 1300, 590];        // generic "speed and gear" area where no light may go
const COLORS = { green: "#38d27a", amber: "#ffb020", red: "#ff5a5a", blue: "#5aa9ff" };
const STATE_LABEL = { normal: ["Normal", "Normal"], standby: ["Standby", "En veille"], letters: ["Letters version", "Version avec lettres"], off: ["Switched off", "Désactivé"] };

// id, names, colour (always chosen by the car), states every icon must cover, default position, meaning
const LIGHTS = [
  { id: "turnL", n: ["Left turn signal", "Clignotant gauche"], c: "green", st: ["normal"], p: [220, 48] },
  { id: "lowBeam", n: ["Dipped headlights", "Feux de croisement"], c: "green", st: ["normal"], p: [300, 48] },
  { id: "highBeam", n: ["Main beam", "Feux de route"], c: "blue", st: ["normal"], p: [380, 48] },
  { id: "fogFront", n: ["Front fog lights", "Antibrouillard avant"], c: "green", st: ["normal"], p: [460, 48], pair: "gameMode" },
  { id: "gameMode", n: ["Game mode", "Mode jeu"], c: "green", st: ["normal"], p: [460, 48], pair: "fogFront" },
  { id: "turnR", n: ["Right turn signal", "Clignotant droit"], c: "green", st: ["normal"], p: [1636, 48] },
  { id: "ready", n: ["Ready to drive", "Prêt à rouler"], c: "green", st: ["normal"], p: [1556, 48] },
  { id: "cruise", n: ["Cruise control", "Régulateur de vitesse"], c: "green", st: ["normal", "standby"], p: [1476, 48] },
  { id: "laneAssist", n: ["Lane keeping", "Maintien dans la voie"], c: "green", st: ["normal"], p: [1396, 48] },
  { id: "batteryLow", n: ["Low battery", "Batterie faible"], c: "amber", st: ["normal"], p: [220, 130] },
  { id: "chargeCable", n: ["Charging cable plugged in", "Câble de charge branché"], c: "green", st: ["normal"], p: [300, 130] },
  { id: "doorOpen", n: ["Door open", "Porte ouverte"], c: "red", st: ["normal"], p: [1636, 130] },
  { id: "parkBrake", n: ["Parking brake", "Frein de stationnement"], c: "red", st: ["normal"], p: [260, 640] },
  { id: "autoHold", n: ["Auto hold", "Maintien à l'arrêt"], c: "green", st: ["normal"], p: [340, 640] },
  { id: "abs", n: ["ABS fault", "Défaut ABS"], c: "amber", st: ["normal", "letters"], p: [420, 640] },
  { id: "brakeFault", n: ["Brake fault", "Défaut de freinage"], c: "red", st: ["normal", "letters"], p: [500, 640] },
  { id: "seatBelt", n: ["Seat belt", "Ceinture"], c: "red", st: ["normal"], p: [1596, 640] },
  { id: "airbag", n: ["Airbag", "Airbag"], c: "red", st: ["normal"], p: [1516, 640] },
  { id: "tpms", n: ["Tyre pressure", "Pression des pneus"], c: "amber", st: ["normal"], p: [1436, 640] },
  { id: "esc", n: ["Stability control", "Contrôle de stabilité"], c: "amber", st: ["normal", "off"], p: [1356, 640] },
];
const LIGHT = Object.fromEntries(LIGHTS.map(l => [l.id, l]));
const SAFETY = ["seatBelt", "airbag", "abs", "brakeFault", "parkBrake", "tpms", "esc", "doorOpen"]; // symbols that need an "ISO" icon

// Our own generic pictograms, 24x24, stroke style. t = text drawn in the middle, s = crossed out.
const G = {
  turnL: { normal: { d: "M3 12 L10 5 V9 H21 V15 H10 V19 Z" } },
  turnR: { normal: { d: "M21 12 L14 5 V9 H3 V15 H14 V19 Z" } },
  highBeam: { normal: { d: "M9 5 A7 7 0 0 0 9 19 Z M13 7 H22 M13 12 H22 M13 17 H22" } },
  lowBeam: { normal: { d: "M9 5 A7 7 0 0 0 9 19 Z M13 7 L22 9.5 M13 12 L22 14.5 M13 17 L22 19.5" } },
  fogFront: { normal: { d: "M9 5 A7 7 0 0 0 9 19 Z M13 7 H22 M13 11 Q16 9 18 11 T22 11 M13 15 Q16 13 18 15 T22 15" } },
  gameMode: { normal: { d: "M7 8 H17 A5 5 0 0 1 21 16 H19 L17 14 H7 L5 16 H3 A5 5 0 0 1 7 8 Z M8 10 V12 M7 11 H9 M16 11 H16.5" } },
  seatBelt: { normal: { d: "M12 3.5 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M8 8 H14 L16 20 M8 8 L9.5 20 M7 14 L17 11" } },
  airbag: { normal: { d: "M7 4 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M5 21 V12 A2 2 0 0 1 7 9 H9 L12 14 M17 13 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0" } },
  abs: { normal: { d: "M6 4 A10 10 0 0 0 6 20 M18 4 A10 10 0 0 1 18 20", t: "ABS" }, letters: { t: "ABS", big: 1 } },
  brakeFault: { normal: { d: "M6 4 A10 10 0 0 0 6 20 M18 4 A10 10 0 0 1 18 20 M12 7 V13 M12 16 V17" }, letters: { t: "BRAKE", big: 1 } },
  parkBrake: { normal: { d: "M12 3 m-9 9 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", t: "P" } },
  autoHold: { normal: { d: "M12 3 m-9 9 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", t: "A" } },
  tpms: { normal: { d: "M6 6 Q12 2 18 6 V16 Q12 20 6 16 Z M12 8 V12 M12 14.5 V15.5" } },
  esc: { normal: { d: "M5 14 L7 9 H17 L19 14 V17 H5 Z M7 20 Q12 18 17 20" }, off: { d: "M5 14 L7 9 H17 L19 14 V17 H5 Z M7 20 Q12 18 17 20", s: 1 } },
  chargeCable: { normal: { d: "M9 3 V8 M15 3 V8 M6 8 H18 V12 A6 6 0 0 1 6 12 Z M12 18 V22" } },
  batteryLow: { normal: { d: "M3 8 H19 V16 H3 Z M19 10.5 H21 V13.5 H19 M6 11 V13" } },
  ready: { normal: { d: "M12 3 V12 M7 6 A8 8 0 1 0 17 6" } },
  laneAssist: { normal: { d: "M6 20 L9 4 M18 20 L15 4 M12 7 V10 M12 13 V16" } },
  cruise: { normal: { d: "M4 17 A9 9 0 1 1 20 17 M12 17 L16 11" }, standby: { d: "M4 17 A9 9 0 1 1 20 17 M12 17 L12 9" } },
  doorOpen: { normal: { d: "M5 4 H15 V20 H5 Z M15 7 L20 5 V19 L15 17" } },
};

// Material Design Icons by Pictogrammers and contributors, Apache License 2.0 (full text and notice: LICENSES/Apache-2.0.txt and LICENSES/README.txt;
// upstream https://github.com/Templarian/MaterialDesign). Filled path data as published upstream, drawn in one colour; only the pictures they really have.
const MDI = {
  abs: "M24,12C24,15.31 22.66,18.31 20.5,20.5L19.42,19.42C21.32,17.5 22.5,14.9 22.5,12C22.5,9.11 21.32,6.5 19.42,4.58L20.5,3.5C22.66,5.69 24,8.69 24,12M20,9.6V8H16.8C15.92,8 15.2,8.72 15.2,9.6V11.2A1.6,1.6 0 0,0 16.8,12.8H18.4V14.4H15.2V16H18.4C19.28,16 20,15.28 20,14.4V12.8A1.6,1.6 0 0,0 18.4,11.2H16.8V9.6H20M8.42,6C9.47,5.37 10.69,5 12,5C13.31,5 14.53,5.37 15.58,6H18.69C17.05,4.16 14.66,3 12,3C9.34,3 6.95,4.16 5.31,6H8.42M13.2,12C13.84,12 14.4,12.56 14.4,13.2V14.4A1.6,1.6 0 0,1 12.8,16H9.6V8H12.8A1.6,1.6 0 0,1 14.4,9.6V10.8C14.4,11.44 13.84,12 13.2,12M12.8,12.8H11.2V14.4H12.8V12.8M12.8,9.6H11.2V11.2H12.8V9.6M4.58,4.58L3.5,3.5C1.34,5.69 0,8.69 0,12C0,15.31 1.34,18.31 3.5,20.5L4.58,19.42C2.68,17.5 1.5,14.9 1.5,12C1.5,9.11 2.68,6.5 4.58,4.58M7.2,16V12.8H5.6V16H4V9.6A1.6,1.6 0 0,1 5.6,8H7.2C8.08,8 8.8,8.72 8.8,9.6V16H7.2M7.2,11.2V9.6H5.6V11.2H7.2M15.58,18C14.53,18.63 13.31,19 12,19C10.69,19 9.47,18.63 8.42,18H5.31C6.95,19.84 9.34,21 12,21C14.66,21 17.05,19.84 18.69,18H15.58Z",
  brakeFault: "M11,15H13V17H11V15M11,7H13V13H11V7M12,3A9,9 0 0,0 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12A9,9 0 0,0 12,3M12,19C8.14,19 5,15.86 5,12C5,8.14 8.14,5 12,5C15.86,5 19,8.14 19,12C19,15.86 15.86,19 12,19M20.5,20.5C22.66,18.31 24,15.31 24,12C24,8.69 22.66,5.69 20.5,3.5L19.42,4.58C21.32,6.5 22.5,9.11 22.5,12C22.5,14.9 21.32,17.5 19.42,19.42L20.5,20.5M4.58,19.42C2.68,17.5 1.5,14.9 1.5,12C1.5,9.11 2.68,6.5 4.58,4.58L3.5,3.5C1.34,5.69 0,8.69 0,12C0,15.31 1.34,18.31 3.5,20.5L4.58,19.42Z",
  autoHold: "M12,3C7,3 3,7 3,12C3,17 7,21 12,21C17,21 21,17 21,12C21,7 17,3 12,3M12,19C8.1,19 5,15.9 5,12C5,8.1 8.1,5 12,5C15.9,5 19,8.1 19,12C19,15.9 15.9,19 12,19M20.5,20.5C22.7,18.3 24,15.3 24,12C24,8.7 22.7,5.7 20.5,3.5L19.4,4.6C21.3,6.5 22.5,9.1 22.5,12C22.5,14.9 21.3,17.5 19.4,19.4L20.5,20.5M4.6,19.4C2.7,17.5 1.5,14.9 1.5,12C1.5,9.1 2.7,6.5 4.6,4.6L3.5,3.5C1.3,5.7 0,8.7 0,12C0,15.3 1.3,18.3 3.5,20.5L4.6,19.4M9,7V17H11V13H13V17H15V7H13V11H11V7H9Z",
  parkBrake: "M12,3C7,3 3,7 3,12C3,17 7,21 12,21C17,21 21,17 21,12C21,7 17,3 12,3M12,19C8.1,19 5,15.9 5,12C5,8.1 8.1,5 12,5C15.9,5 19,8.1 19,12C19,15.9 15.9,19 12,19M20.5,20.5C22.7,18.3 24,15.3 24,12C24,8.7 22.7,5.7 20.5,3.5L19.4,4.6C21.3,6.5 22.5,9.1 22.5,12C22.5,14.9 21.3,17.5 19.4,19.4L20.5,20.5M4.6,19.4C2.7,17.5 1.5,14.9 1.5,12C1.5,9.1 2.7,6.5 4.6,4.6L3.5,3.5C1.3,5.7 0,8.7 0,12C0,15.3 1.3,18.3 3.5,20.5L4.6,19.4M9.5,7V17H11.5V13H13.5A2,2 0 0,0 15.5,11V9A2,2 0 0,0 13.5,7H9.5M11.5,9H13.5V11H11.5V9Z",
  lowBeam: "M13,4.8C9,4.8 9,19.2 13,19.2C17,19.2 22,16.5 22,12C22,7.5 17,4.8 13,4.8M13.1,17.2C12.7,16.8 12,15 12,12C12,9 12.7,7.2 13.1,6.8C16,6.9 20,8.7 20,12C20,15.3 15.9,17.1 13.1,17.2M8,10.5C8,11 7.9,11.5 7.9,12C7.9,12.2 7.9,12.4 7.9,12.6L2.4,14L1.9,12.1L8,10.5M2,7L9.4,5.1C9.2,5.4 9,5.8 8.9,6.3C8.8,6.6 8.7,7 8.6,7.4L2.5,8.9L2,7M8.2,15.5C8.3,16.2 8.5,16.9 8.7,17.4L2.4,19L1.9,17.1L8.2,15.5Z",
  highBeam: "M13,4.8C9,4.8 9,19.2 13,19.2C17,19.2 22,16.5 22,12C22,7.5 17,4.8 13,4.8M13.1,17.2C12.7,16.8 12,15 12,12C12,9 12.7,7.2 13.1,6.8C16,6.9 20,8.7 20,12C20,15.3 16,17.1 13.1,17.2M2,5H9.5C9.3,5.4 9,5.8 8.9,6.4C8.8,6.6 8.8,6.8 8.7,7H2V5M8,11H2V9H8.2C8.1,9.6 8.1,10.3 8,11M8.7,17C8.9,17.8 9.2,18.4 9.6,19H2.1V17H8.7M8.2,15H2V13H8C8.1,13.7 8.1,14.4 8.2,15Z",
  tpms: "M11,13H13V15H11V13M11,5H13V11H11V5M17,4.76C18.86,6.19 20,8.61 20,11C20,14 18.33,16.64 15.86,18H8.14C5.67,16.64 4,14 4,11C4,8.61 5.09,6.17 7,4.76V2H5V3.86C3.15,5.68 2,8.2 2,11C2,13.8 3.15,16.32 5,18.14V22H7V20H9V22H11V20H13V22H15V20H17V22H19V18.14C20.85,16.32 22,13.8 22,11C22,8.2 20.85,5.68 19,3.86V2H17V4.76Z",
  esc: "M9.5,11H10.5C10.8,11 11,10.8 11,10.5V9H19V10.5C19,10.8 19.2,11 19.5,11H20.5C20.8,11 21,10.8 21,10.5V9L21,8.5V6L19.6,1.7C19.5,1.3 19.1,1 18.7,1H11.4C11,1 10.6,1.3 10.5,1.7L9,6V8.5L9,9V10.5C9,10.8 9.2,11 9.5,11M11.3,2H18.6L19.5,5H10.4L11.3,2M12,23H10C10,22.2 8.1,21.5 6.6,20.9C4.5,20.1 2,19.2 2,17C2,14.7 4.3,14.1 6.2,13.5C7.9,13.1 9,12.7 9,12H11C11,14.3 8.7,14.9 6.8,15.5C5.1,15.9 4,16.3 4,17C4,17.8 5.9,18.5 7.4,19.1C9.5,19.9 12,20.8 12,23M22,23H20C20,22.2 18.1,21.5 16.6,20.9C14.5,20.1 12,19.2 12,17C12,14.7 14.3,14.1 16.2,13.5C17.8,13 19,12.7 19,12H21C21,14.3 18.7,14.9 16.8,15.5C15.2,15.9 14,16.3 14,17C14,17.8 15.9,18.5 17.4,19.1C19.5,19.9 22,20.8 22,23Z",
  chargeCable: "M17.3 5C19 6.5 20 8.6 20 11C20 15.4 16.4 19 12 19S4 15.4 4 11C4 8.6 5.1 6.5 6.7 5H17.3M18 3H6L5.4 3.5C3.2 5.4 2 8.1 2 11C2 16.5 6.5 21 12 21S22 16.5 22 11C22 8.1 20.8 5.4 18.6 3.5L18 3M13 7.5C13 8.3 13.7 9 14.5 9S16 8.3 16 7.5 15.3 6 14.5 6 13 6.7 13 7.5M8 7.5C8 8.3 8.7 9 9.5 9S11 8.3 11 7.5 10.3 6 9.5 6 8 6.7 8 7.5M7 13C8.1 13 9 12.1 9 11C9 9.9 8.1 9 7 9S5 9.9 5 11C5 12.1 5.9 13 7 13M11.5 15C11.5 13.9 10.6 13 9.5 13S7.5 13.9 7.5 15C7.5 16.1 8.4 17 9.5 17S11.5 16.1 11.5 15M12 13C13.1 13 14 12.1 14 11C14 9.9 13.1 9 12 9S10 9.9 10 11C10 12.1 10.9 13 12 13M16.5 15C16.5 13.9 15.6 13 14.5 13S12.5 13.9 12.5 15C12.5 16.1 13.4 17 14.5 17S16.5 16.1 16.5 15M19 11C19 9.9 18.1 9 17 9S15 9.9 15 11C15 12.1 15.9 13 17 13S19 12.1 19 11",
  seatBelt: "M12,2C13.11,2 14,2.9 14,4C14,5.11 13.11,6 12,6A2,2 0 0,1 10,4A2,2 0 0,1 12,2M12.39,14.79C14.03,14.79 15.46,14.89 16.64,15.04C16.7,12.32 16.46,9.92 16,9C15.87,8.73 15.69,8.5 15.5,8.3L7.43,15.22C8.79,15 10.5,14.79 12.39,14.79M7.46,17C7.59,18.74 7.85,20.5 8.27,22H10.34C10.05,21.12 9.84,20.09 9.68,19C9.68,19 12,18.56 14.32,19C14.16,20.09 13.95,21.12 13.66,22H15.73C16.17,20.45 16.43,18.61 16.56,16.79C15.41,16.65 14,16.54 12.39,16.54C10.46,16.54 8.78,16.75 7.46,17M12,7C12,7 9,7 8,9C7.66,9.68 7.44,11.15 7.37,12.96L13.92,7.34C12.93,7 12,7 12,7M18.57,5.67L17.43,4.34L13.92,7.35C14.47,7.54 15.05,7.84 15.5,8.3L18.57,5.67M20.67,15.83C20.58,15.8 19.14,15.33 16.64,15.04C16.63,15.61 16.6,16.2 16.56,16.79C18.81,17.07 20.1,17.5 20.12,17.5L20.67,15.83M7.37,12.96L3.43,16.34L4.32,17.82C4.34,17.81 5.5,17.36 7.46,17C7.35,15.59 7.32,14.2 7.37,12.96Z",
  airbag: "M14,8A5,5 0 0,1 9,13A5,5 0 0,1 4,8A5,5 0 0,1 9,3A5,5 0 0,1 14,8M10.46,15.55L13,18.03L11,18.05L7.5,21.58L6,20.09L10.46,15.55M17,2C18.08,2 19,2.88 19,4C19,5.08 18.12,6 17,6C15.92,6 15,5.12 15,4C15,2.92 15.89,2 17,2M14.41,15H11.59L17.29,20.71L18.71,19.29L14.41,15M15.12,14.29L19.41,18.59L19.63,18.8C19.86,18.42 20,18 20,17.5V9.5A2.5,2.5 0 0,0 17.5,7A2.5,2.5 0 0,0 15,9.5V14.17L15.12,14.29Z",
};

// Libraries. have = functions covered and, for each, the pictures it really contains.
const LIBS = {
  plain: { n: ["Plain Set", "Série Simple"], by: "Cluster Theme Studio contributors", lic: "CC0-1.0", off: true, style: "plain",
           note: ["Drawn for this project. Covers every light.", "Dessinée pour ce projet. Couvre tous les voyants."] },
  mdi: { n: ["Material Design Icons", "Material Design Icons"], by: "Pictogrammers", lic: "Apache-2.0", off: true, style: "fill",
         note: ["Well-known open set. Some lights are missing pictures.", "Série ouverte très répandue. Certains voyants n'ont pas toutes les images."] },
  road: { n: ["Roadside Pack (sample)", "Pack Roadside (exemple)"], by: "Sample Creator A", lic: "CC0-1.0", off: false, style: "bold", iso: true,
          note: ["Bold community pack. Sample data for this mockup.", "Pack communautaire en gras. Données d'exemple pour cette maquette."] },
  soft: { n: ["Soft Lines (sample)", "Soft Lines (exemple)"], by: "Sample Creator B", lic: "MIT", off: false, style: "thin", iso: true,
          note: ["Thin community pack. Sample data for this mockup.", "Pack communautaire en traits fins. Données d'exemple pour cette maquette."] },
};
// Which pictures each library really has: id -> list of states (a missing state = "Missing")
const HAVE = {
  plain: Object.fromEntries(LIGHTS.map(l => [l.id, l.st.slice()])),
  mdi: { abs: ["normal"], brakeFault: ["normal"], autoHold: ["normal"], parkBrake: ["normal"], lowBeam: ["normal"], highBeam: ["normal"], tpms: ["normal"], esc: ["normal"], chargeCable: ["normal"], seatBelt: ["normal"], airbag: ["normal"] },
  road: { abs: ["normal", "letters"], brakeFault: ["normal", "letters"], seatBelt: ["normal"], tpms: ["normal"], airbag: ["normal"], esc: ["normal", "off"], fogFront: ["normal"], gameMode: ["normal"], turnL: ["normal"], turnR: ["normal"], doorOpen: ["normal"] },
  soft: { lowBeam: ["normal"], highBeam: ["normal"], fogFront: ["normal"], batteryLow: ["normal"], ready: ["normal"], cruise: ["normal"], laneAssist: ["normal"], abs: ["normal"], parkBrake: ["normal"] },
};
const ICONS = [];
for (const lib of Object.keys(HAVE)) for (const fn of Object.keys(HAVE[lib])) {
  ICONS.push({ id: lib + ":" + fn, lib, fn, have: HAVE[lib][fn] });
}
const ICON = Object.fromEntries(ICONS.map(i => [i.id, i]));
const iconDone = (ic) => LIGHT[ic.fn].st.every(s => ic.have.includes(s));

// Creator demo: two sample submissions with their automatic check reports.
const SUBMISSIONS = {
  good: { n: ["Sample pack: complete and clean", "Pack d'exemple : complet et propre"], checks: [["format", 1], ["safe", 1], ["states", 1], ["size", 1], ["logos", 1], ["licence", 1], ["colour", 1]] },
  bad: { n: ["Sample pack: needs fixes", "Pack d'exemple : à corriger"], checks: [["format", 1], ["safe", 0, "script"], ["states", 0, "abs"], ["size", 0, "thin"], ["logos", 0, "logo"], ["licence", 0, "nolic"], ["colour", 1]] },
};
