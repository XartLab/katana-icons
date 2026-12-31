// SPDX-License-Identifier: MIT
import business from './motifs-business.mjs'
import industry from './motifs-industry.mjs'

export const MOTIFS = Object.fromEntries([...business, ...industry].map((motif) => [motif.name, motif]))
