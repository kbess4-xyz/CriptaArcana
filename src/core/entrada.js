
import {GLTFLoader as MobLoader, clone as cloneMob} from '__MOB_LOADER__';
import * as THREE from 'three';
{
window.__ok = true;
const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
function distToSeg(px, pz, x, z, dx, dz, len) { const t = clamp((px - x) * dx + (pz - z) * dz, 0, len); return Math.hypot(px - (x + dx * t), pz - (z + dz * t)); }
let seedV = 1;
function seed(s) { seedV = s >>> 0; }
function srand() { seedV = (seedV + 0x6D2B79F5) >>> 0; let t = seedV; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const sr = (a, b) => a + srand() * (b - a);

