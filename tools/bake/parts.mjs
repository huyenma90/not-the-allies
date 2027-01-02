// node tools/bake/parts.mjs rig.json   Writes js/view/parts.js: where a body comes apart when a shell bursts next to it.
// rig.json holds, for every creature, its skeleton as [name, parent, x, y, z], the `rig` that window.bake(id) returns.
import fs from 'node:fs';
const CUTS = { // the bones a piece starts at; what is left over is the hips. '=n' gives a loose bone to the n-th piece.
  drowned: ['spine_012', 'neck_061', 'L_arm_015', 'R_arm_039', 'L_leg_02', 'R_leg_07'],
  husk: ['Bone003_54', 'Bone004_4', 'Bone010L_26', 'Bone010R_50', 'Bone012L_60', 'Bone012R_65'],
  stalker: ['Spine02_08', 'Neck_010', 'UpperArm_L_012', 'UpperArm_R_026', 'UpperLeg_L_040', 'UpperLeg_R_043', 'Foot_L_05=5', 'Foot_R_046=6'],
  ripper: ['Spine1_03', 'Neck_05', 'LeftArm_09', 'RightArm_017', 'LeftUpLeg_024', 'RightUpLeg_00'],
  hound: ['chest_014', 'neck_054', 'L_arm_028', 'R_arm_041', 'L_leg_02', 'R_leg_07', 'L_frontarm_016', 'R_frontarm_022'],
  mantis: ['Torso_43', 'Neck_10', 'Bicepl_13', 'Bicepr_23', 'Thighl_58', 'Thighr_70', 'AbdomenBase_47', 'wingbase1l_33', 'wingbase1r_39'],
};
const rigs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = [];
for (const [id, cuts] of Object.entries(CUTS)) {
  const rig = rigs[id], at = (n) => { const i = rig.findIndex((b) => b[0] === n || b[0].endsWith(n)); if (i < 0) throw new Error(`${id}: no bone ${n}`); return i; };
  const roots = cuts.filter((c) => !c.includes('=')).map(at), part = new Map(roots.map((b, i) => [b, i + 1])); for (const c of cuts) if (c.includes('=')) part.set(at(c.split('=')[0]), +c.split('=')[1]);
  const of = rig.map((_, i) => { for (let b = i; b >= 0; b = rig[b][1]) if (part.has(b)) return part.get(b); return 0; }), hip = rig.findIndex((b, i) => b[1] < 0 && of[i] === 0);
  const up = [0, ...roots.map((b) => (rig[b][1] < 0 ? 0 : of[rig[b][1]]))], joints = [hip, ...roots].map((b) => [b, ...rig[b].slice(2)]);
  out.push(`  ${id}: { of: '${of.map((x) => x.toString(36)).join('')}', up: ${JSON.stringify(up)}, joints: ${JSON.stringify(joints)} },`);
}
fs.writeFileSync(new URL('../../js/view/parts.js', import.meta.url), `// Written by tools/bake/parts.mjs. For each creature: which piece every bone belongs to (0 is the hips), the piece each piece hangs on, and the joint
// it hangs by: [bone, x, y, z] in the model's own space.
export const PARTS = {\n${out.join('\n')}\n};\n`);
