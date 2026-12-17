// Moving Day: every floor can be done, and the obvious shortcuts don't work.
const test = require('node:test'), assert = require('node:assert');
const { G, play } = require('./movingday/game');

const ROUTES = [
  // the olive grove
  [['who', 'guy'], ['to', 3.4], ['face', 'right'], ['act', 0.3], ['hop', 12.5], ['face', 'right'], ['act', 1], ['who', 'oded'], ['hop', 12]],
  [['who', 'guy'], ['to', 6.2], ['face', 'right'], ['act', 0.3], ['to', 9.3], ['act', 0.3], ['who', 'oded'], ['to', 2], ['face', 'left'], ['act', 0.3], ['to', 9.5], ['jump'], ['wait', 1.5], ['to', 11.6], ['act', 0.3], ['who', 'guy'], ['to', 9.5], ['jump'], ['wait', 1.5], ['to', 12.5]],
  [['who', 'guy'], ['to', 3.3], ['face', 'right'], ['act', 0.3], ['to', 6.5], ['act', 0.3], ['who', 'oded'], ['to', 8.0], ['face', 'right'], ['act', 1.5], ['who', 'guy'], ['to', 15.3], ['face', 'right'], ['act', 0.3], ['to', 8.5], ['act', 0.3], ['to', 12.4], ['act', 0.3], ['who', 'oded'], ['to', 13.5]],
  [['who', 'guy'], ['to', 4.1], ['face', 'right'], ['act', 0.3], ['to', 9.3], ['act', 0.3], ['jump'], ['wait', 1.5], ['face', 'right'], ['act', 0.3], ['to', 13], ['act', 0.3], ['to', 1.5], ['face', 'right'], ['act', 0.3], ['to', 4.3], ['act', 0.3], ['who', 'oded'], ['to', 9], ['face', 'left'], ['act', 1.5], ['to', 6.4], ['face', 'left'], ['act', 0.3], ['to', 12.6], ['face', 'right'], ['act', 0.3], ['who', 'guy'], ['to', 14]],
  [['who', 'guy'], ['to', 9.8], ['face', 'left'], ['act', 0.3], ['hold', 'left', 3], ['act', 1.5], ['to', 16.5], ['who', 'oded'], ['to', 4.9], ['face', 'left'], ['act', 0.3], ['hold', 'right', 4], ['wait', 1], ['hold', 'left', 4], ['wait', 1], ['hold', 'right', 4], ['wait', 1]],
  [['who', 'oded'], ['to', 4.0], ['face', 'right'], ['act', 1.5], ['who', 'guy'], ['to', 4.6], ['face', 'right'], ['act', 0.3], ['to', 7.5], ['act', 2.5], ['who', 'oded'], ['to', 2.0], ['face', 'left'], ['act', 0.3], ['to', 13.5], ['act', 0.3], ['who', 'guy'], ['to', 14.5]],
  [['who', 'guy'], ['to', 5.05], ['face', 'right'], ['act', 0.3], ['to', 8.0], ['act', 0.3], ['jump'], ['wait', 1.5], ['to', 10.3], ['who', 'oded'], ['to', 2.0], ['face', 'left'], ['act', 0.3], ['to', 8.4], ['jump'], ['wait', 1.5], ['who', 'guy'], ['face', 'right'], ['act', 0.3], ['act', 0.3], ['jump'], ['wait', 1.5], ['to', 16], ['who', 'oded'], ['to', 10.4], ['jump'], ['wait', 1.5], ['to', 12.6], ['act', 0.3]],
  [['who', 'guy'], ['to', 8.4], ['face', 'right'], ['act', 0.3], ['act', 0.3], ['who', 'oded'], ['to', 12.0], ['face', 'left'], ['act', 2.5], ['who', 'guy'], ['to', 8.4], ['face', 'right'], ['act', 0.3], ['to', 3.5], ['face', 'left'], ['act', 0.3], ['to', 6], ['who', 'oded'], ['to', 4.6], ['face', 'left'], ['act', 0.3], ['hold', 'right', 5], ['wait', 1], ['hold', 'left', 5], ['wait', 0.5], ['hold', 'right', 5], ['wait', 1], ['hold', 'left', 5], ['wait', 1]],
  [['who', 'guy'], ['to', 7.05], ['face', 'right'], ['act', 0.3], ['to', 11.6], ['act', 0.3], ['jump'], ['wait', 1.5], ['to', 16.4], ['face', 'right'], ['act', 0.3], ['to', 15], ['act', 0.3], ['who', 'oded'], ['to', 11.5], ['jump'], ['wait', 1.5], ['to', 16.2], ['face', 'left'], ['act', 2], ['who', 'guy'], ['to', 17.6], ['face', 'right'], ['act', 0.3], ['to', 13.4], ['act', 0.3], ['to', 11.4], ['wait', 1.5], ['to', 4.6], ['face', 'left'], ['act', 0.3], ['to', 11.0], ['jump'], ['wait', 1.5], ['to', 13.5], ['act', 0.3], ['to', 11.4], ['wait', 1.5], ['to', 8.0], ['face', 'right'], ['act', 0.3], ['who', 'oded'], ['to', 11.4], ['wait', 1.5], ['to', 11.0], ['face', 'left'], ['act', 2], ['who', 'guy'], ['to', 3.6], ['face', 'left'], ['act', 0.3], ['to', 9.6], ['act', 0.3], ['to', 4.6], ['face', 'left'], ['act', 0.3], ['who', 'oded'], ['to', 4.5]],
  [['who', 'guy'], ['to', 7.0], ['face', 'left'], ['act', 0.3], ['to', 8.2], ['face', 'right'], ['act', 0.3], ['to', 5.6], ['face', 'left'], ['act', 0.3], ['hold', 'left', 2], ['act', 1.5], ['to', 12], ['who', 'oded'], ['to', 8.0], ['face', 'right'], ['act', 2], ['who', 'guy'], ['to', 16.4], ['face', 'right'], ['act', 0.3], ['to', 10.6], ['act', 0.3], ['to', 12.6], ['face', 'right'], ['act', 0.3], ['who', 'oded'], ['to', 4], ['face', 'left'], ['act', 0.3], ['hold', 'right', 4], ['wait', 1]],
  // the library
  // 11: slide the ladder along to the gallery and climb it
  [['who', 'guy'], ['to', 2.6], ['face', 'right'], ['act', 0.3], ['to', 11.3], ['jump'], ['wait', 1.6], ['to', 16], ['who', 'oded'], ['to', 10.6], ['face', 'right'], ['jump'], ['wait', 1.8], ['to', 15.5]],
  // 12: Oded tips the bookcase into a bridge
  [['who', 'oded'], ['to', 5.4], ['face', 'right'], ['act', 0.8], ['hop', 17.5], ['who', 'guy'], ['hop', 17.5]],
  // 13: up the rolling ladder, then the bookcase bridge
  [['who', 'oded'], ['to', 2.6], ['face', 'right'], ['act', 0.3], ['to', 6], ['jump'], ['wait', 1.8], ['to', 8.4], ['face', 'right'], ['act', 0.8], ['hop', 17.5], ['who', 'guy'], ['to', 5.3], ['face', 'right'], ['jump'], ['wait', 1.6], ['hop', 17.5]],
  // 14: the ladder to the gallery; Guy shelves the blue pile up there, Oded the red one beyond it
  [['who',  'guy'],  ['to',  6.4],  ['face',  'right'],  ['act',  0.3],  ['to',  8],  ['act',  0.3],  ['to',  1.9],  ['face',  'left'],  ['act',  0.5],  ['to',  8],  ['jump'],  ['wait',  1.6],  ['to',  10.7],  ['face',  'right'],  ['act',  0.5],  ['to',  17],  ['who',  'oded'],  ['to',  2.6],  ['face',  'left'],  ['act',  0.5],  ['to',  8],  ['jump'],  ['wait',  1.8],  ['to',  15.1],  ['face',  'right'],  ['act',  0.5],  ['to',  17]],
  // 15: Guy rides the lift up with each pile, Oded up the planks onto the other end each time; Guy brings it back down
  // by stepping on it alone
  [['who', 'guy'], ['to', 8.4], ['face', 'left'], ['act', 0.5], ['hop', 4.9], ['who', 'oded'], ['to', 16.5], ['jump'], ['wait', 0.5], ['to', 15.9], ['jump'], ['wait', 0.5], ['to', 14.9], ['jump'], ['wait', 0.5], ['to', 13.6], ['jump', 'left', 0.2], ['wait', 0.6], ['to', 11.0], ['wait', 2.5], ['who', 'guy'], ['to', 2.2], ['face', 'left'], ['act', 0.5], ['who', 'oded'], ['to', 12.6], ['who', 'guy'], ['to', 4.9], ['wait', 2.5], ['to', 17.4], ['face', 'right'], ['act', 0.5], ['hop', 4.9], ['who', 'oded'], ['to', 16.5], ['jump'], ['wait', 0.5], ['to', 15.9], ['jump'], ['wait', 0.5], ['to', 14.9], ['jump'], ['wait', 0.5], ['to', 13.6], ['jump', 'left', 0.2], ['wait', 0.6], ['to', 11.0], ['wait', 2.5], ['who', 'guy'], ['to', 3.6], ['face', 'left'], ['act', 0.5], ['who', 'oded'], ['to', 13.5], ['who', 'guy'], ['to', 6.5], ['wait', 0.8], ['hop', 13.5]],
  // 16: three piles up the ladder; the bookcase as a bridge to the last gap
  [['who',  'guy'],  ['to',  2.4],  ['face',  'right'],  ['act',  0.5],  ['hop',  7.3],  ['jump'],  ['wait',  1.6],  ['face',  'right'],  ['act',  0.5],  ['to',  6.5],  ['wait',  1.5],  ['to',  6.3],  ['face',  'left'],  ['act',  0.5],  ['to',  7.3],  ['jump'],  ['wait',  1.6],  ['to',  9.1],  ['face',  'right'],  ['act',  0.5],  ['to',  6.5],  ['wait',  1.5],  ['to',  5.3],  ['face',  'left'],  ['act',  0.5],  ['to',  7.3],  ['jump'],  ['wait',  1.6],  ['to',  9.6],  ['who',  'oded'],  ['to',  7.3],  ['jump'],  ['wait',  1.8],  ['to',  10.4],  ['face',  'right'],  ['act',  0.8],  ['hop',  18.2],  ['who',  'guy'],  ['hop',  17.45],  ['wait',  0.4],  ['face',  'right'],  ['act',  0.5],  ['to',  18.4]],
  // 17: the seesaw throws Guy up to the boxes; four on the lift outweigh Oded, who rides up to the door
  [['who', 'guy'], ['to', 3.6], ['who', 'oded'], ['face', 'left'], ['jump', 'left', 0.3], ['wait', 0.1], ['wait', 0.3], ['hold', 'right', 0.35], ['wait', 1.2], ['who', 'oded'], ['hop', 16.6], ['wait', 0.5], ['who', 'guy'], ['to', 10.6], ['face', 'right'], ['act', 0.5], ['to', 5.6], ['face', 'left'], ['act', 0.5], ['to', 11.4], ['face', 'right'], ['act', 0.5], ['face', 'left'], ['act', 0.5], ['to', 12.4], ['face', 'right'], ['act', 0.5], ['to', 11.4], ['face', 'left'], ['act', 0.5], ['to', 13.4], ['face', 'right'], ['act', 0.5], ['to', 11.4], ['face', 'left'], ['act', 0.5], ['to', 14.4], ['face', 'right'], ['act', 0.5], ['to', 11.4], ['face', 'left'], ['act', 0.5], ['wait', 3], ['who', 'oded'], ['to', 18.4], ['who', 'guy'], ['hop', 18.3]],
  // 18: in the dark: the blue pile up the left ladder (and the light on), the red and green up the right one, Oded carrying the green
  [['who', 'guy'], ['to', 6.4], ['face', 'right'], ['act', 0.5], ['to', 4.6], ['jump'], ['wait', 1.6], ['to', 3.4], ['act', 0.5], ['to', 1.6], ['face', 'left'], ['act', 0.3], ['to', 3.8], ['hold', 'right', 1.5], ['wait', 1], ['hop', 9.4], ['face', 'right'], ['act', 0.5], ['to', 11.2], ['jump'], ['wait', 1.6], ['to', 13.4], ['act', 0.5], ['to', 17.4], ['who', 'oded'], ['to', 7.4], ['face', 'right'], ['act', 0.5], ['to', 11.2], ['jump'], ['wait', 1.8], ['to', 16.4], ['act', 0.5], ['to', 17.6]],
  // 19: Guy shelves the blue pile up top and opens the box: the cat leaves the passage for what came out; Oded takes the red pile under the shelves
  [['who', 'guy'], ['to', 3.2], ['jump'], ['wait', 1.6], ['to', 6.4], ['face', 'right'], ['act', 0.5], ['to', 5.4], ['face', 'left'], ['act', 0.5], ['hop', 10.3], ['wait', 0.6], ['to', 10.3], ['face', 'right'], ['wait', 0.4], ['act', 3.5], ['who', 'oded'], ['to', 3.2], ['jump'], ['wait', 1.8], ['to', 7.4], ['face', 'right'], ['act', 0.5], ['to', 9.6], ['wait', 0.6], ['to', 10.3], ['jump', 'right', 0.6], ['wait', 0.4], ['hop', 16.9], ['face', 'right'], ['act', 0.5], ['to', 18.1], ['who', 'guy'], ['jump', 'right', 0.6], ['wait', 0.4], ['hop', 18.4]],
  // 20: the ladder slid to the gallery, the bookcase down, the box up top opened for the cat, then the boxes in order (and the puppy)
  [['who', 'guy'], ['to', 13.2], ['face', 'left'], ['act', 0.3], ['to', 9.8], ['act', 0.1], ['to', 9.6], ['jump'], ['wait', 1.6], ['who', 'oded'], ['to', 15.4], ['face', 'left'], ['act', 0.8], ['hop', 11], ['who', 'guy'], ['hop', 5.5], ['jump'], ['wait', 1.6], ['to', 4.3], ['face', 'left'], ['act', 1.2], ['wait', 4], ['hop', 8.4], ['face', 'left'], ['act', 0.3], ['face', 'right'], ['act', 0.3], ['to', 7.6], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['hop', 10.2], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['hop', 8], ['hop', 5.5], ['jump'], ['wait', 1.6], ['hop', 2.4], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['hop', 8], ['hop', 5.5], ['jump'], ['wait', 1.6], ['hop', 2.5], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['who', 'oded'], ['hop', 16]],
  // the house
  [['jumpto:9'], ['to:11'], ['jumpto:17']],
  [['pick:5'], ['put:13'], ['jumpto:17']],
  [['jumpto:16'], ['switch'], ['pick:4'], ['put:7'], ['jumpto:16']],
  [['who', 'guy'], ['to', 6.5], ['wait', 1], ['act', 0.3], ['wait', 1], ['to', 16], ['who', 'oded'], ['to', 16]],
  [['switch'], ['to:6'], ['switch'], ['to:13'], ['switch'], ['to:17'], ['switch'], ['to:17']],
  [['pick:4'], ['put:13'], ['pick:6'], ['put:13'], ['pick:8'], ['put:12'], ['jumpto:15'], ['switch'], ['jumpto:15']],
  [['switch'], ['to:7'], ['switch'], ['to:6'], ['jump'], ['right', 0.18], ['wait', 0.5], ['jump'], ['right', 0.35], ['wait', 0.4], ['to:8'], ['switch'], ['to:15'], ['switch'], ['jumpto:17'], ['switch'], ['to:17']],
  [['pick:5'], ['put:17'], ['to:15'], ['switch'], ['to:15']],
  [['who', 'oded'], ['hop', 5.5], ['to', 16], ['hop', 17.5], ['who', 'guy'], ['wait', 3], ['hop', 5.5], ['to', 16], ['hop', 17.5]],
  [['switch'], ['jumpto:6'], ['switch'], ['pick:4'], ['put:17'], ['to:15'], ['switch'], ['jumpto:15']],
  // 9: Guy on the seesaw's low end, Oded jumps onto the high end, Guy flies to the shelf and its button; Oded holds the
  // heavy one past the gate
  [['who', 'guy'], ['to', 3.6], ['who', 'oded'], ['face', 'left'], ['jump', 'left', 0.3], ['wait', 0.1], ['wait', 0.3], ['hold', 'right', 0.35],
    ['wait', 0.5], ['to', 7.5], ['who', 'oded'], ['hop', 14.5], ['who', 'guy'], ['hop', 17.5], ['who', 'oded'], ['to', 17.5]],
  // 10: three crates on the heavy button, Oded through the boards, both down and out through the gate
  [['who', 'guy'], ['hop', 3.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['hop', 13.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3],
    ['hop', 4.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['hop', 13.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3],
    ['hop', 9.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['hop', 13.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['wait', 0.5],
    ['who', 'oded'], ['to', 9], ['wait', 1.5], ['who', 'guy'], ['to', 9.5], ['wait', 1], ['hop', 16.5], ['who', 'oded'], ['hop', 16.5]],
  // 11: Oded on his platform, Guy puts four crates on the other from the ledge, Oded rides up, Guy jumps across
  [['who', 'oded'], ['hop', 15.5], ['wait', 0.5], ['who', 'guy'],
    ...[1.4, 1.4, 2.4, 2.4].flatMap((from, k) => [['to', from], ['wait', 0.2], ['face', 'right'], ['act', 0.3], ['hop', 6.5], ['wait', 0.3], ['to', 7.3], ['face', 'right'], ['act', 0.3], ...(k < 3 ? [['hold', 'left', 1.2], ['wait', 0.6]] : [['wait', 4]])]),
    ['who', 'oded'], ['to', 13.5], ['who', 'guy'], ['jump', 'right', 0.6], ['wait', 0.3], ['to', 13.5]],
  // 12: two crates of junk on the floor, the key on the high shelf from Oded's head
  [['who', 'guy'], ['to', 4.4], ['face', 'right'], ['act', 1.2], ['hop', 10.4], ['wait', 0.2], ['face', 'right'], ['act', 1.2],
    ['who', 'oded'], ['hop', 6.3], ['who', 'guy'], ['hop', 5.2], ['wait', 0.2], ['jump', 'right', 0.12], ['wait', 0.5], ['jump', 'right', 0.35], ['wait', 0.5],
    ['to', 7.3], ['face', 'right'], ['act', 1.2], ['hop', 16.5], ['who', 'oded'], ['hop', 16.5]],
  [['who', 'guy'], ['act', 0.3], ['wait', 4], ['to', 7.5], ['wait', 1], ['act', 0.3], ['wait', 1], ['to', 17], ['who', 'oded'], ['to', 17]],
  // 13: open the crates (one has the key), stack three on the boards so they break and fall as a wall against the balls
  [['who', 'guy'], ...[4, 6, 8].flatMap(c => [['hop', c - 0.6], ['wait', 0.2], ['face', 'right'], ['act', 1.2]]),
    ...[8, 6, 4].flatMap(c => [['hop', c - 0.6], ['wait', 0.2], ['face', 'right'], ['act', 0.3], ['hop', 8.5], ['wait', 0.2], ['face', 'right'], ['act', 0.5]]), ['wait', 1.5],
    ['hop', 9.5], ['wait', 1], ['to', 16.5], ['who', 'oded'], ['hop', 9], ['to', 9.7], ['wait', 1], ['to', 16.5]],
  // 14: Guy jumps onto the mattress, is thrown up to the ledge, puts its crate on the button
  [['who', 'guy'], ['to', 6.9], ['jump'], ['wait', 0.7], ['hold', 'left', 0.5], ['wait', 0.6], ['to', 3.6], ['face', 'left'], ['act', 0.3],
    ['to', 4.4], ['face', 'right'], ['act', 0.5], ['hop', 17.5], ['who', 'oded'], ['to', 17.5]],
  // 15: the box fan lifts Guy to the shelf, its crate goes on the button; Guy carries the other crate into the wind
  [['who', 'guy'], ['hop', 4.5], ['wait', 0.6], ['hold', 'right', 0.4], ['wait', 0.5], ['face', 'right'], ['act', 0.3], ['to', 7.4], ['face', 'right'], ['act', 0.5],
    ['to', 5.4], ['jump', 'left', 0.8], ['wait', 0.5], ['to', 2.3], ['face', 'left'], ['act', 0.3], ['to', 16.5], ['who', 'oded'], ['to', 16.5]],
  // 16: the crate opened from the left: the sock lands on the button, the cat leaves the passage to sit on it; the
  // crate is Oded's step up to the exit
  [['who', 'guy'], ['to', 6.4], ['face', 'right'], ['act', 1.2], ['wait', 3], ['face', 'right'], ['act', 0.3], ['hop', 15.4], ['face', 'right'], ['act', 0.5],
    ['who', 'oded'], ['hop', 18.5], ['who', 'guy'], ['hop', 18.5]],
  [['who', 'oded'], ['to', 1.5], ['who', 'guy'], ['to', 11], ['wait', 2.5], ['to', 2.3], ['wait', 1.5], ['act', 0.3], ['wait', 1], ['who', 'oded'], ['to', 17], ['who', 'guy'], ['to', 17]],
  // 17: Guy takes the hand truck's handle, wheels it into the nook (the nose lifts the crate on), turns round with it
  // and wheels it out onto the button
  [['who', 'guy'], ['to', 8.5], ['face', 'left'], ['act', 0.3], ['hold', 'left', 3.5], ['to', 12.4], ['act', 0.3],
    ['who', 'oded'], ['to', 17.5], ['who', 'guy'], ['hop', 17.5]],
  // 18: the crate on the button, then both carry the sofa to the van
  [['who', 'guy'], ['face', 'right'], ['act', 0.3], ['face', 'left'], ['act', 0.4], ['to', 4.6], ['face', 'right'], ['who', 'oded'], ['to', 8.5],
    ['who', 'guy'], ['act', 0.3], ['hold', 'right', 4], ['act', 0.8], ['to', 16.5], ['who', 'oded'], ['to', 17]],
  // 19: 3 off the stack and aside, 1 into the van, Guy up to the shelf from Oded's head for 2, then 3
  [['who', 'guy'], ['to', 5.4], ['face', 'right'], ['act', 0.3], ['hop', 12.4], ['face', 'right'], ['act', 0.4], ['to', 7.4], ['face', 'left'], ['act', 0.3], ['hop', 15.6], ['face', 'right'], ['act', 0.8],
    ['who', 'oded'], ['hop', 8.4], ['who', 'guy'], ['hop', 8.4], ['jump'], ['wait', 0.7], ['jump', 'right', 0.5], ['wait', 0.4], ['to', 9.6], ['face', 'right'], ['act', 0.3], ['hop', 15.6], ['face', 'right'], ['act', 0.8],
    ['to', 14.4], ['face', 'left'], ['act', 0.3], ['to', 15.6], ['face', 'right'], ['act', 0.8], ['to', 16.5], ['who', 'oded'], ['hop', 17]],
  // 20: lights on, Guy bounces up to the fragile box and jumps down with it, Oded opens the crate so the cat leaves
  // the van, the box goes in
  [['who', 'guy'], ['face', 'left'], ['act', 0.2], ['to', 5.9], ['jump'], ['wait', 0.7], ['hold', 'left', 0.5], ['wait', 0.6], ['to', 4.4], ['face', 'left'], ['act', 0.3], ['jump', 'right', 0.9], ['wait', 0.8],
    ['who', 'oded'], ['to', 6.4], ['jump', 'right', 0.6], ['wait', 0.3], ['to', 9.4], ['face', 'right'], ['act', 1.2], ['wait', 3],
    ['who', 'guy'], ['hop', 15.6], ['face', 'right'], ['act', 0.8], ['to', 16.5], ['who', 'oded'], ['hop', 17]],
];
const SHORTCUTS = [
  [39, 'Oded holds the door and nobody tells Panda to', [['who', 'oded'], ['to', 1.5], ['who', 'guy'], ['to', 11], ['wait', 2.5], ['to', 17], ['who', 'oded'], ['to', 17]]],
  [39, 'Panda left on the button, too far off to see the cat', [['who', 'guy'], ['act', 0.3], ['wait', 1.5], ['who', 'oded'], ['to', 17], ['who', 'guy'], ['to', 17]]],
  [34, 'Oded on the button and the key left in the tunnel', [['who', 'oded'], ['to', 6.5], ['who', 'guy'], ['to', 17]]],
  [28, 'Oded through the tunnel with Panda told to stay behind', [['who', 'guy'], ['act', 0.3], ['who', 'oded'], ['hop', 5.5], ['to', 16], ['hop', 17.5], ['who', 'guy'], ['hop', 5.5], ['to', 16], ['hop', 17.5]]],
  [23, 'nobody tells Panda to sit', [['who', 'guy'], ['to', 9.6], ['wait', 1], ['to', 16], ['who', 'oded'], ['to', 9], ['to', 16]]],
  [18, 'the box left shut, the cat still asleep in the passage', [['who', 'guy'], ['to', 3.2], ['jump'], ['wait', 1.6], ['to', 6.4], ['face', 'right'], ['act', 0.5], ['to', 5.4], ['face', 'left'], ['act', 0.5], ['hop', 10.3], ['wait', 0.6], ['to', 10.3], ['face', 'right'], ['wait', 0.4], ['who', 'oded'], ['to', 3.2], ['jump'], ['wait', 1.8], ['to', 7.4], ['face', 'right'], ['act', 0.5], ['to', 9.6], ['wait', 0.6], ['to', 10.3], ['jump', 'right', 0.6], ['wait', 0.4], ['hop', 16.9], ['face', 'right'], ['act', 0.5], ['to', 18.1], ['who', 'guy'], ['jump', 'right', 0.6], ['wait', 0.4], ['hop', 18.4]]],
  [16, 'three boxes on the lift, not enough to outweigh Oded', [['who', 'guy'], ['to', 3.6], ['who', 'oded'], ['face', 'left'], ['jump', 'left', 0.3], ['wait', 0.1], ['wait', 0.3], ['hold', 'right', 0.35], ['wait', 1.2], ['who', 'oded'], ['hop', 16.6], ['wait', 0.5], ['who', 'guy'], ['to', 10.6], ['face', 'right'], ['act', 0.5], ['to', 5.6], ['face', 'left'], ['act', 0.5], ['to', 11.4], ['face', 'right'], ['act', 0.5], ['face', 'left'], ['act', 0.5], ['to', 12.4], ['face', 'right'], ['act', 0.5], ['to', 11.4], ['face', 'left'], ['act', 0.5], ['to', 13.4], ['face', 'right'], ['act', 0.5], ['to', 11.4], ['face', 'left'], ['act', 0.5], ['face', 'left'], ['act', 0.5], ['wait', 3], ['who', 'oded'], ['to', 18.4], ['who', 'guy'], ['hop', 18.3]]],
  [14, 'Guy jumping from the lift at the bottom up to the gallery', [['who', 'guy'], ['to', 8.4], ['face', 'left'], ['act', 0.5], ['hop', 4.9], ['jump', 'left', 0.6], ['wait', 0.5], ['to', 2.2], ['face', 'left'], ['act', 0.5], ['to', 4.9], ['jump', 'right', 0.3], ['to', 17.4], ['face', 'right'], ['act', 0.5], ['hop', 4.9], ['jump', 'left', 0.6], ['wait', 0.5], ['to', 3.6], ['face', 'left'], ['act', 0.5], ['who', 'oded'], ['to', 13.5], ['who', 'guy'], ['hop', 13.5]]],
  [1, 'up the terrace without the ladder', [['who', 'oded'], ['to', 2], ['face', 'left'], ['act', 0.3], ['hop', 12], ['act', 0.3], ['who', 'guy'], ['hop', 12]]],
  [2, 'shaking the tree with no net under it', [['who', 'oded'], ['to', 8], ['face', 'right'], ['act', 1.5], ['to', 8.6], ['face', 'right'], ['act', 0.3], ['to', 12.4], ['act', 0.3], ['who', 'guy'], ['to', 13.5]]],
  [3, 'shaking before the low crate is fetched', [['who', 'guy'], ['to', 1.5], ['face', 'right'], ['act', 0.3], ['to', 4.3], ['act', 0.3], ['who', 'oded'], ['to', 9], ['face', 'left'], ['act', 1.5]]],
  [4, 'Guy pushing a full wheelbarrow', [['who', 'guy'], ['to', 9.8], ['face', 'left'], ['act', 0.3], ['hold', 'left', 3], ['act', 1.5], ['act', 0.3], ['hold', 'right', 4], ['wait', 1]]],
  [5, 'past the gate with no one holding it', [['who', 'guy'], ['hop', 14], ['who', 'oded'], ['to', 2], ['face', 'left'], ['act', 0.3], ['hop', 14]]],
  [21, 'Oded straight to the step, no crate', [['jumpto:17']]],
  [22, 'Oded without moving the crate', [['jumpto:16'], ['switch'], ['jumpto:16']]],
  [24, 'Guy alone, no heavy button', [['jumpto:17']]],
  [24, 'Oded follows without Guy on the light button', [['switch'], ['to:6'], ['switch'], ['to:17'], ['switch'], ['to:17']]],
  [25, 'one crate: Guy up, Oded can’t follow', [['pick:4'], ['put:13'], ['jumpto:15'], ['switch'], ['jumpto:15']]],
  [26, 'Guy alone, no shoulders', [['jumpto:17']]],
  [27, 'just walk through the balls', [['jumpto:15'], ['switch'], ['jumpto:15']]],
  [30, 'Guy jumps to the shelf from Oded\u2019s head', [['who', 'oded'], ['to', 4.6], ['who', 'guy'], ['hop', 4.6], ['wait', 0.3], ['jump', 'right', 0.6], ['wait', 0.5], ['to', 7.5], ['who', 'oded'], ['hop', 14.5], ['who', 'guy'], ['hop', 17.5], ['who', 'oded'], ['to', 17.5]]],
  [32, 'Oded climbs Guy\u2019s side', [['who', 'oded'], ['hop', 3], ['hop', 13.5]]],
  [32, 'Guy alone sinks the lift', [['who', 'guy'], ['hop', 6.5], ['wait', 0.3], ['to', 8.5], ['wait', 3], ['who', 'oded'], ['hop', 15.5], ['wait', 4], ['to', 13.5]]],
  [33, 'straight to the locked door', [['who', 'guy'], ['hop', 16.5], ['who', 'oded'], ['hop', 16.5]]],
  [35, 'Oded straight down, no crates to stop the balls', [['who', 'guy'], ...[4, 6, 8].flatMap(c => [['hop', c - 0.6], ['wait', 0.2], ['face', 'right'], ['act', 1.2]]), ['who', 'oded'], ['hop', 9], ['to', 9.7], ['wait', 1], ['to', 16.5]]],
  [36, 'Guy holds the button on the ledge himself', [['who', 'guy'], ['to', 6.9], ['jump'], ['wait', 0.7], ['hold', 'left', 0.5], ['wait', 0.6], ['to', 5.5], ['who', 'oded'], ['to', 17.5], ['who', 'guy'], ['hop', 17.5]]],
  [37, 'Guy walks into the wind without a crate', [['who', 'guy'], ['hop', 4.5], ['wait', 0.6], ['hold', 'right', 0.4], ['wait', 0.5], ['face', 'right'], ['act', 0.3], ['to', 7.4], ['face', 'right'], ['act', 0.5], ['to', 5.4], ['jump', 'right', 0.8], ['to', 16.5], ['who', 'oded'], ['to', 16.5]]],
  [38, 'the crate opened from the wrong side', [['who', 'guy'], ['hop', 8.4], ['face', 'left'], ['act', 1.2], ['wait', 3], ['face', 'left'], ['act', 0.3], ['hop', 15.4], ['face', 'right'], ['act', 0.5], ['who', 'oded'], ['hop', 18.5], ['who', 'guy'], ['hop', 18.5]]],
  [40, 'the empty truck pulled onto the button', [['who', 'guy'], ['to', 8.5], ['face', 'left'], ['act', 0.3], ['hold', 'left', 0.5], ['to', 12.4], ['act', 0.3], ['who', 'oded'], ['to', 17.5], ['who', 'guy'], ['hop', 17.5]]],
  [40, 'Oded holds the button for Guy', [['who', 'oded'], ['to', 13.5], ['who', 'guy'], ['to', 17.5]]],
  [40, 'walking into the truck shoves it in', [['who', 'guy'], ['to', 8.5], ['hold', 'left', 3], ['hop', 12.4], ['to', 17.5], ['who', 'oded'], ['to', 17.5]]],
  [41, 'Guy carries the sofa alone', [['who', 'guy'], ['face', 'right'], ['act', 0.3], ['face', 'left'], ['act', 0.4], ['to', 4.6], ['face', 'right'], ['act', 0.3], ['hold', 'right', 4], ['act', 0.8], ['to', 16.5], ['who', 'oded'], ['to', 17]]],
  [42, 'box 3 first', [['who', 'guy'], ['to', 5.4], ['face', 'right'], ['act', 0.3], ['hop', 15.6], ['face', 'right'], ['act', 0.8], ['to', 16.5], ['who', 'oded'], ['hop', 17]]],
  [43, 'the fragile box loaded with the cat still in the van', [['who', 'guy'], ['face', 'left'], ['act', 0.2], ['to', 5.9], ['jump'], ['wait', 0.7], ['hold', 'left', 0.5], ['wait', 0.6], ['to', 4.4], ['face', 'left'], ['act', 0.3], ['jump', 'right', 0.9], ['wait', 0.8], ['hop', 15.6], ['face', 'right'], ['act', 0.8], ['to', 16.5], ['who', 'oded'], ['to', 6.4], ['jump', 'right', 0.6], ['hop', 17]]],
  [11, 'Guy jumps the gap', [['who', 'guy'], ['to', 5.3], ['jump', 'right', 0.6], ['wait', 1], ['to', 17.5]]],
  [12, 'Guy jumps up to the gallery without the ladder', [['who', 'guy'], ['to', 5.4], ['jump', 'right', 0.6], ['wait', 1], ['hop', 17.5]]],
  [19, 'the bookcase tipped onto the ladder', [['who', 'oded'], ['to', 15.4], ['face', 'left'], ['act', 0.8], ['hop', 17.6], ['who', 'guy'], ['hop', 17.6]]],
  [19, 'the box up top left shut, the cat still asleep in the van', [['who', 'guy'], ['to', 13.2], ['face', 'left'], ['act', 0.3], ['to', 9.8], ['act', 0.1], ['to', 9.6], ['jump'], ['wait', 1.6], ['who', 'oded'], ['to', 15.4], ['face', 'left'], ['act', 0.8], ['hop', 11], ['who', 'guy'], ['hop', 8.4], ['face', 'left'], ['act', 0.3], ['face', 'right'], ['act', 0.3], ['to', 7.6], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['hop', 10.2], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['hop', 8], ['hop', 5.5], ['jump'], ['wait', 1.6], ['hop', 2.4], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3], ['who', 'oded'], ['hop', 16]]],
  [19, 'box 2 into the van before box 1', [['who', 'guy'], ['to', 13.2], ['face', 'left'], ['act', 0.3], ['to', 9.8], ['act', 0.1], ['to', 9.6], ['jump'], ['wait', 1.6], ['who', 'oded'], ['to', 15.4], ['face', 'left'], ['act', 0.8], ['hop', 11], ['who', 'guy'], ['hop', 5.5], ['jump'], ['wait', 1.6], ['to', 4.3], ['face', 'left'], ['act', 1.2], ['wait', 4], ['hop', 8.4], ['face', 'left'], ['act', 0.3], ['hop', 16.4], ['face', 'right'], ['act', 0.3]]],
  [13, 'straight to the door, the books left in piles', [['who', 'guy'], ['to', 6.4], ['face', 'right'], ['act', 0.3], ['to', 8], ['act', 0.3], ['jump'], ['wait', 1.6], ['to', 17], ['who', 'oded'], ['to', 8], ['jump'], ['wait', 1.8], ['to', 17]]],
  [29, 'Guy holds the light button himself', [['switch'], ['jumpto:6'], ['switch'], ['jumpto:17'], ['switch'], ['jumpto:15'], ['switch'], ['to:15']]],
];

test('every floor is 20 × 12 and has a way through', () => {
  assert.strictEqual(ROUTES.length, G.FLOORS.length);
  ROUTES.forEach((r, i) => assert.ok(play(i, r).won, 'floor ' + (i + 1) + ' (' + G.FLOORS[i].name.en + ')'));
});
for (const [fi, what, moves] of SHORTCUTS) test(`floor ${fi + 1}: no shortcut (${what})`, () => assert.ok(!play(fi, moves).won));

test('in the grove: Guy is too light to shake a tree; a crate shaken down falls past whoever is under it', () => {
  let s = play(3, [['who', 'guy'], ['to', 7.6], ['face', 'right'], ['act', 0.3]]);
  assert.strictEqual(s.say && s.say.what, 'light');
  const getLow = [['who', 'guy'], ['to', 4.1], ['face', 'right'], ['act', 0.3], ['to', 9.3], ['act', 0.3], ['jump'], ['wait', 1.5], ['face', 'right'], ['act', 0.3], ['to', 13], ['act', 0.3], ['to', 1.5], ['face', 'right'], ['act', 0.3], ['to', 4.3], ['act', 0.3]];
  s = play(3, [...getLow, ['to', 5.6], ['who', 'oded'], ['to', 9], ['face', 'left'], ['act', 1.5], ['who', 'guy'], ['hold', 'right', 0.8]]);
  const g = s.chars.guy, c = s.crates[0];
  assert.ok(!s.lost, 'the net caught it');
  assert.ok(c.y + c.h > 10.9 * G.TILE && g.x > c.x + c.w, 'it landed beside Guy, who walks away');
});
test('in the grove: Guy shakes down only a few olives, not enough for a crate, and is told to ask Oded', () => {
  const s = play(2, [['who', 'guy'], ['to', 3.3], ['face', 'right'], ['act', 0.3], ['to', 6.5], ['act', 0.3], ['to', 7.9], ['face', 'right'], ['act', 0.5],
    ['to', 15.3], ['face', 'right'], ['act', 0.3], ['to', 8.5], ['act', 0.3]]);
  assert.strictEqual(s.say && s.say.what, 'fewOlives');
  assert.ok(s.nets[0].few > 0 && !s.nets[0].olives && !s.scene.find(t => t.olives).picked, 'a few on the net, the rest still on the tree');
  assert.ok(s.scene.some(p => p.said === 'shakeOded'), 'a harvester calls out to ask Oded');
  assert.ok(!s.crates[0].olive, 'the crate stays empty');
});
test('in the grove: olives shaken from a tree fill a spread net, and an empty crate brought to it is filled', () => {
  let s = play(2, [['who', 'oded'], ['to', 8], ['face', 'right'], ['act', 1.5]]);
  assert.strictEqual(s.say && s.say.what, 'netFirst', 'with no net they fall in the grass');
  assert.ok(!s.scene.find(t => t.olives).picked, 'and the tree still has them');
  const shaken = [['who', 'guy'], ['to', 3.3], ['face', 'right'], ['act', 0.3], ['to', 6.5], ['act', 0.3], ['who', 'oded'], ['to', 8], ['face', 'right'], ['act', 1.5]];
  s = play(2, [...shaken, ['who', 'guy'], ['to', 8.6], ['face', 'right'], ['act', 0.3]]);
  assert.ok(s.nets[0].olives && !s.chars.guy.net && s.say.what === 'netFull', 'a full net is too heavy for Guy');
  s = play(2, [...shaken, ['to', 7.2], ['face', 'right'], ['act', 0.4], ['to', 15.3], ['face', 'right'], ['act', 0.4]]);
  assert.ok(s.crates[0].olive && s.chars.oded.net && !s.chars.oded.net.olives, 'Oded carries it to the crate and tips the olives in');
  s = play(2, [['who', 'guy'], ['to', 15.3], ['face', 'right'], ['act', 0.3], ['to', 12.4], ['act', 0.3]]);
  assert.strictEqual(s.van.loaded.length, 0, 'an empty crate isn\u2019t loaded');
  s = play(2, [...shaken, ['who', 'guy'], ['to', 15.3], ['face', 'right'], ['act', 0.3], ['to', 8.5], ['act', 0.3]]);
  assert.ok(s.chars.guy.carry && s.chars.guy.carry.olive && !s.nets[0].olives, 'filled, and still carried');
});
test('in the grove: a ladder stood up short of a wall slides against it to be climbed, and is pulled up after them', () => {
  let s = play(1, [['who', 'guy'], ['to', 6.2], ['face', 'right'], ['act', 0.3], ['to', 8.3], ['act', 0.3], ['jump'], ['wait', 1.5]]);
  assert.ok(s.chars.guy.y + s.chars.guy.h <= 7 * G.TILE + 1, 'up on the terrace');
  s = play(1, [['who', 'guy'], ['to', 6.2], ['face', 'right'], ['act', 0.3], ['to', 9.3], ['act', 0.3], ['jump'], ['wait', 1.5], ['act', 0.3]]);
  assert.ok(s.chars.guy.ladder, 'pulled up from the top');
});
test('a big olive bin: Guy can carry it empty; set down on a full net it fills, and then nobody can lift it', () => {
  const f = G.FLOORS[2], map = f.map;
  f.map = map.map(r => r.replace('e', 'm'));
  try {
    const shaken = [['who', 'guy'], ['to', 3.3], ['face', 'right'], ['act', 0.3], ['to', 6.5], ['act', 0.3], ['who', 'oded'], ['to', 8], ['face', 'right'], ['act', 1.5], ['to', 4]];
    const fill = [...shaken, ['who', 'guy'], ['to', 15.3], ['face', 'right'], ['act', 0.3], ['to', 8.8], ['act', 0.3]];
    let s = play(2, fill.slice(0, -2));
    assert.ok(s.chars.guy.carry && s.chars.guy.carry.big, 'Guy carries the empty bin');
    s = play(2, fill);
    assert.ok(s.crates[0].olive && !s.crates[0].held && !s.nets[0].olives, 'set down on the net, it fills');
    s = play(2, [...fill, ['act', 0.3]]);
    assert.ok(!s.chars.guy.carry && s.say && s.say.what === 'heavy', 'full, it’s too heavy for Guy');
  } finally { f.map = map; }
});
test('in the library: a rolling ladder only slides along its rail; a bookcase only Oded tips, onto clear floor', () => {
  let s = play(10, [['who', 'guy'], ['to', 2.6], ['face', 'right'], ['act', 0.3], ['to', 6]]);
  assert.ok(s.chars.guy.slide && Math.abs(s.ladders[0].x - s.chars.guy.x - s.ladders[0].off) < 0.01 && s.ladders[0].x > 5 * G.TILE, 'it went along with Guy');
  s = play(10, [['who', 'guy'], ['to', 2.6], ['face', 'right'], ['act', 0.3], ['act', 0.3], ['to', 6]]);
  assert.ok(!s.chars.guy.ladder && !s.chars.guy.slide && s.ladders[0].x < 4 * G.TILE, 'let go of, it stays; it can\u2019t be picked up');
  s = play(11, [['who', 'guy'], ['to', 5.4], ['face', 'right'], ['act', 0.8]]);
  assert.ok(!s.cases[0].dir && s.say.what === 'caseLight', 'Guy only rocks it');
  s = play(19, [['who', 'oded'], ['to', 15.4], ['face', 'left'], ['act', 0.8]]);
  assert.ok(!s.cases[0].dir && s.say.what === 'caseRoom', 'not onto the ladder');
  s = play(11, [['who', 'oded'], ['to', 5.4], ['face', 'right'], ['act', 0.8]]);
  assert.strictEqual(JSON.stringify(s.cases[0].cells), '[7,8,9,10,11]');
  assert.ok(s.tiles[7].slice(7, 12).every(t => t === '=') && s.tiles[3][6] === '.', 'it lies across the gap where it stood up');
});
test('in the library: Panda the puppy comes out of the box up top, potters about without falling off, and goes in the van too', () => {
  const r = ROUTES[19], open = r.slice(0, 22);
  let s = play(19, open);
  const pup = () => s.crates.find(c => c.pup);
  assert.ok(pup() && s.say.what === 'puppy', 'out she comes');
  for (const t of [2, 5, 9, 14]) { s = play(19, [...open, ['wait', t]]); assert.ok(Math.abs(pup().y + pup().h - 5 * G.TILE) < 1 && pup().x > G.TILE, 'still on the top shelf'); }
  const xs = [1, 2, 3, 4, 5, 6, 7, 8].map(t => play(19, [...open, ['wait', t]]).crates.find(c => c.pup).x);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 4, 'she moves about');
  s = play(19, r.slice(0, -12).concat(r.slice(-2)));
  assert.ok(!s.won && s.van.loaded.length === 3, 'not done without her');
});
test('in the library: a pile of books goes only into the gap of its own colour', () => {
  // floor 14: Guy carries the blue pile to the red gap, then to the blue one
  const up = [['who', 'guy'], ['to', 6.4], ['face', 'right'], ['act', 0.3], ['to', 8], ['act', 0.3], ['to', 1.9], ['face', 'left'], ['act', 0.5], ['to', 8], ['jump'], ['wait', 1.6]];
  let s = play(13, [...up, ['to', 15.1], ['face', 'right'], ['act', 0.5]]);
  assert.ok(s.chars.guy.carry && s.say.what === 'wrongShelf' && !s.slots.some(sl => sl.filled), 'not into the red gap');
  s = play(13, [...up, ['to', 10.7], ['face', 'right'], ['act', 0.5]]);
  assert.ok(!s.chars.guy.carry && s.slots.find(sl => sl.book === 2).filled && s.crates.length === 1, 'into the blue one, and gone from the floor');
});
test('a pile of books on the ledge a step below the fallen bookcase can still be picked up, and shelved from up there', () => {
  // floor 16: the bookcase down as a bridge, Guy hands the blue pile to Oded, who carries it to the bridge's far end
  const r = ROUTES[15], bridge = r.slice(0, r.findIndex((m, i) => i > 30 && m[0] === 'hop' && m[1] === 18.2));
  const atEnd = [...bridge, ['who', 'guy'], ['to', 9.0], ['face', 'left'], ['act', 0.5], ['to', 10.6], ['who', 'oded'], ['to', 8.6], ['face', 'left'], ['act', 0.6], ['hop', 16.6], ['face', 'right']];
  let s = play(15, [...atEnd, ['act', 0.6]]);
  assert.ok(!s.chars.oded.carry && s.slots.every(sl => sl.filled), 'into the gap a step down');
  // dropped into the gap between the bridge's end and the wall, too narrow for either of them to stand beside it
  s = play(15, atEnd);
  const pile = s.chars.oded.carry; s.chars.oded.carry = null; pile.held = false;
  Object.assign(pile, { x: 17.36 * G.TILE, y: 8 * G.TILE - pile.h - 0.5, vy: 0 });
  for (let i = 0; i < 60; i++) G.step(s, {});
  G.act(s);
  assert.equal(s.chars.oded.carry, pile, 'Oded reaches down for it');
});
test('every floor has its own three-letter id, which saves keep', () => {
  const ids = G.FLOORS.map(f => f.id);
  assert.ok(ids.every(id => /^[a-z]{3}$/.test(id)), 'three letters');
  assert.equal(new Set(ids).size, ids.length, 'none used twice');
});
test('next to the cat, with nothing to pick up, they pet it, and it sleeps on', () => {
  const s = play(38, [['who', 'guy'], ['hop', 11.2], ['face', 'right'], ['act', 0.3]]);
  assert.ok(s.chars.guy.petT > 0 && s.cats[0].petT > 0 && s.cats[0].state === 'sleep' && !s.chars.guy.carry);
});
test('the hand truck gives nobody a ride: with Oded standing on it, Guy can’t wheel it either way', () => {
  for (const dir of ['left', 'right']) {
    const s = G.parseFloor(G.FLOORS[40]), t = s.trucks[0], o = s.chars.oded, g = s.chars.guy;
    const run = (secs, input) => { for (let k = 0; k < secs * 120; k++) G.step(s, input); };
    s.active = 'guy';
    for (let k = 0; k < 600 && g.x > t.x + t.w + 12; k++) G.step(s, { left: true });
    run(0.2, {}); G.act(s); run(0.1, {});
    assert.equal(t.held, g, 'Guy holds it');
    Object.assign(o, { x: t.x + t.w / 2 - o.w / 2, y: t.y - o.h - 2 }); run(0.3, {});
    assert.equal(o.on, t, 'Oded stands on it');
    const tx = t.x, ox = o.x; run(1, { [dir]: true });
    assert.ok(t.x === tx && o.x === ox, 'neither moved, going ' + dir);
  }
});
test('in the grove: walking off a ledge onto the top of a ladder climbs down it', () => {
  const up = [['who', 'guy'], ['to', 6.2], ['face', 'right'], ['act', 0.3], ['to', 9.3], ['act', 0.3], ['jump'], ['wait', 1.5], ['to', 12]];
  let s = play(1, [...up, ['hold', 'left', 0.4]]);
  assert.ok(s.chars.guy.climb && s.chars.guy.climb.down, 'on the ladder, going down');
  s = play(1, [...up, ['hold', 'left', 0.8], ['wait', 1.6]]);
  const g = s.chars.guy;
  assert.ok(!g.climb && g.ground && g.y + g.h === 11 * G.TILE && s.ladders.some(l => Math.abs(l.x + l.w / 2 - (g.x + g.w / 2)) < 4), 'down at its foot');
});
test('in the grove: the gate keeper takes an empty crate only once it’s on the ground, and the bins stop the wheelbarrow', () => {
  let s = play(7, [['wait', 1]]);
  assert.ok(s.crates.some(c => !c.olive && !c.big) && s.doors.A.open === 0);
  s = play(4, [['who', 'guy'], ['to', 9.8], ['face', 'left'], ['act', 0.3], ['hold', 'left', 4]]);
  const b = s.trucks[0], bins = s.crates.filter(c => c.big);
  assert.ok(bins.every(c => c.x + c.w <= b.x + 0.5), 'the wheelbarrow stops at the bins');
  assert.strictEqual(bins.length, 2, 'nothing is loaded while Guy holds it');
});
test('the top crate of a stack can be lifted off again', () => {
  // floor 5: two crates stacked in column 13, then the top one picked back up
  const s = play(25, [['pick:4'], ['put:13'], ['pick:6'], ['put:13'], ['pick:13']]);
  assert.ok(s.chars.guy.carry, 'Guy holds the top crate');
  // (crates are set down right in front of the character, so not exactly on a tile)
  assert.strictEqual(s.crates.filter(c => !c.held && c.x > 12 * G.TILE && c.x < 14 * G.TILE).length, 1, 'the bottom one stays');
});

test('walking steps up a low ledge instead of stopping at it', () => {
  // floor 1: Guy on a crate beside the one-tile block, whose top is 6 units higher than the crate's
  const s = G.parseFloor(G.FLOORS[20]), g = s.chars.guy;
  s.crates.push({ x: 3 * G.TILE + 3, y: 11 * G.TILE - 26, w: 26, h: 26, vy: 0, held: false, weight: 1, ground: true });
  g.x = 3 * G.TILE + 4; g.y = 11 * G.TILE - 26 - g.h; g.ground = true;
  const x0 = g.x;
  for (let i = 0; i < 60; i++) G.step(s, { right: true });
  assert.ok(g.x - x0 > 40, 'he walked on past the edge');
});

test('standing on a crate, they can walk off either side and across to the next', () => {
  // floor 5: crates at columns 4, 6 and 8
  const walkFrom = (setup, dir) => {
    const s = G.parseFloor(G.FLOORS[25]), g = s.chars.guy;
    setup(s, g);
    for (let i = 0; i < 30; i++) G.step(s, {});
    const x0 = g.x;
    for (let i = 0; i < 90; i++) G.step(s, { [dir]: true });
    return g.x - x0;
  };
  const onFirst = (s, g) => { const c = s.crates[0]; g.x = c.x + 2; g.y = c.y - g.h; };
  assert.ok(walkFrom(onFirst, 'right') > 20, 'off to the right');
  assert.ok(walkFrom(onFirst, 'left') < -20, 'off to the left');
  assert.ok(walkFrom((s, g) => { const a = s.crates[0], b = s.crates[1]; b.x = a.x + a.w + 1; g.x = a.x + 1; g.y = a.y - g.h; }, 'right') > 60, 'across two crates side by side');
});

test('a crate put down just short of another slides over to it, no gap', () => {
  // floor 5: Guy carries the first crate to 10 units short of the crate at column 6
  const s = play(25, [['pick:4']]), g = s.chars.guy, other = s.crates[1];
  g.x = other.x - 26 - 10 - g.w; g.face = 1;
  for (let i = 0; i < 30; i++) G.step(s, {});
  G.act(s);
  for (let i = 0; i < 60; i++) G.step(s, {});
  assert.ok(Math.abs(other.x - (s.crates[0].x + s.crates[0].w)) < 0.5);
});

test('a crate put down a little over another goes on the floor beside it; mostly over, on top', () => {
  // floor 5 again: the spot in front overlaps the crate at column 6 by 8 units, then by 18
  for (const [by, onTop] of [[8, false], [18, true]]) {
    const s = play(25, [['pick:4']]), g = s.chars.guy, other = s.crates[1], mine = s.crates[0];
    g.x = other.x - 26 + by - 1 - g.w; g.face = 1;
    for (let i = 0; i < 30; i++) G.step(s, {});
    G.act(s);
    for (let i = 0; i < 60; i++) G.step(s, {});
    assert.ok(!mine.held, 'put down (' + by + ')');
    if (onTop) assert.ok(Math.abs(mine.y + mine.h - other.y) < 1, 'on top');
    else { assert.ok(Math.abs(other.x - (mine.x + mine.w)) < 0.5, 'flush beside'); assert.ok(Math.abs(mine.y - other.y) < 1, 'on the floor'); assert.ok(g.x + g.w <= mine.x + 0.01, 'Guy stepped back'); }
  }
});

test('a crate put down facing a wall too closely goes down against it', () => {
  // floor 5: Guy close to the raised floor at column 14, the spot in front reaching into it
  const s = play(25, [['pick:4']]), g = s.chars.guy, mine = s.crates[0], wall = 14 * G.TILE;
  g.x = wall - g.w - 12; g.face = 1;
  for (let i = 0; i < 30; i++) G.step(s, {});
  G.act(s);
  for (let i = 0; i < 60; i++) G.step(s, {});
  assert.ok(!mine.held);
  assert.ok(Math.abs(mine.x + mine.w - wall) < 0.5);
});

test('a crate carried toward the balls shields all the way down', () => {
  // floor 7: each of them holds the crate facing the pipe while balls roll at them
  for (const who of ['guy', 'oded']) {
    const s = G.parseFloor(G.FLOORS[27]), ch = s.chars[who], c = s.crates[0];
    s.active = who; c.held = true; ch.carry = c; ch.face = 1; ch.x = 12 * G.TILE;
    for (let i = 0; i < 120 * 10 && !s.lost; i++) G.step(s, {});
    assert.ok(!s.lost, who + ' stays safe');
  }
});

test('a ball rolling at them makes them flinch, but not with a crate in between to stop it', () => {
  // floor 7: Guy stands still with the balls coming from the pipe on the right, first in the open, then behind the crate
  for (const [crate, flinch] of [[false, true], [true, false]]) {
    const s = G.parseFloor(G.FLOORS[27]), ch = s.chars.guy, c = s.crates[0];
    s.active = 'guy'; ch.x = 10 * G.TILE; ch.startX = ch.x;
    c.x = crate ? 11 * G.TILE + 2 : 3 * G.TILE;
    let scared = false;
    for (let i = 0; i < 120 * 6; i++) { G.step(s, {}); if (ch.scaredT > 0) scared = true; if (s.lost) break; }
    assert.strictEqual(scared, flinch, crate ? 'behind the crate' : 'in the open');
  }
});

test('a fragile box breaks when it falls, but not onto the mattress', () => {
  // floor 20: the fragile box dropped from the shelf's height onto the floor, then onto the mattress
  for (const [x, breaks] of [[9, true], [5.1, false]]) {
    const s = G.parseFloor(G.FLOORS[43]), f = s.crates.find(c => c.fragile);
    f.x = x * G.TILE; f.y = 4 * G.TILE; f.ground = false;
    for (let i = 0; i < 120 * 1.5 && !s.lost; i++) G.step(s, {});
    assert.strictEqual(!!f.broken, breaks, x + '');
  }
});

test('the van takes nothing while the cat is in it, and boxes only in order', () => {
  const s = G.parseFloor(G.FLOORS[43]), f = s.crates.find(c => c.fragile), v = s.van;
  f.x = v.x + 10; f.y = v.floor - f.h - 1; f.ground = false;
  for (let i = 0; i < 60; i++) G.step(s, {});
  assert.strictEqual(v.loaded.length, 0);
  assert.strictEqual(s.say.what, 'cat');
  const o = G.parseFloor(G.FLOORS[42]), three = o.crates.find(c => c.num === 3);
  three.x = o.van.x + 10; three.y = o.van.floor - three.h - 1; three.ground = false;
  for (let i = 0; i < 60; i++) G.step(o, {});
  assert.strictEqual(o.van.loaded.length, 0);
  assert.deepStrictEqual([o.say.what, o.say.n], ['order', 1]);
});

test('a box set down short of the van doors still goes in', () => {
  // floor 19: box 1 put down most of a tile before the loading spot
  const s = G.parseFloor(G.FLOORS[42]), one = s.crates.find(c => c.num === 1);
  s.crates.find(c => c.num === 3).x -= 3 * G.TILE;
  one.x = s.van.x - 20 - one.w; one.y = s.van.floor - one.h - 1; one.ground = false;
  for (let i = 0; i < 60; i++) G.step(s, {});
  assert.strictEqual(JSON.stringify(s.van.loaded.map(l => l.num)), '[1]');
});

test('the seesaw hands control to whoever it throws', () => {
  const s = play(30, [['who', 'guy'], ['to', 3.6], ['who', 'oded'], ['face', 'left'], ['jump', 'left', 0.3]]);
  assert.strictEqual(s.active, 'guy');
});

test('the hand truck only moves by its handle, and its nose lifts on a stack its holder can manage', () => {
  // floor 17: the truck's handle on its right; the nook's crate brought out to column 5, with another on it
  const setup = who => {
    const s = G.parseFloor(G.FLOORS[40]), t = s.trucks[0], c = s.crates[0];
    c.x += 3 * G.TILE;
    s.crates.push({ ...c, y: c.y - c.h - 0.5, ground: false });
    for (let i = 0; i < 30; i++) G.step(s, {});
    s.active = who;
    const ch = s.chars[who]; ch.x = t.x + t.w + 4; ch.face = -1;
    return { s, t, ch };
  };
  const walkIn = setup('guy');
  for (let i = 0; i < 60; i++) G.step(walkIn.s, { left: true });
  assert.strictEqual(walkIn.t.x, 7 * G.TILE + 1, 'walking into it doesn’t shove it');
  const wheel = who => { const r = setup(who); G.act(r.s); for (let i = 0; i < 90; i++) G.step(r.s, { left: true }); return r; };
  const guy = wheel('guy'), oded = wheel('oded');
  assert.ok(guy.ch.dolly, 'Guy holds it');
  assert.ok(guy.s.crates.every(c => c.x === 5 * G.TILE + 3), 'Guy leaves the stack of two where it is');
  assert.ok(oded.s.crates.every(c => Math.abs(c.x - (oded.t.x + 2)) < 1), 'Oded’s truck takes both');
  for (let i = 0; i < 240; i++) G.step(oded.s, { right: true });
  assert.ok(oded.s.crates.every(c => Math.abs(c.x - (oded.t.x + 2)) < 1) && oded.t.x > 9 * G.TILE, 'and they go along with it');
  assert.ok(oded.t.face === 1 && oded.t.x > oded.ch.x + oded.ch.w && oded.ch.face === 1, 'turning round, Oded swings it round and pushes it ahead');
});
