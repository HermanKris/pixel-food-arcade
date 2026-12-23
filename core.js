'use strict';
const $=id=>document.getElementById(id), TAU=Math.PI*2;
const palette=['#ffabb3','#ffd36b','#a9c7e6','#b9d9aa','#d3b7df','#ffbb8e','#9fd7cf','#eedc9f'];
let count=4,names=Array.from({length:6},(_,i)=>`饭搭子 ${i+1}`),foods='ABCDEFGH'.split(''),phase='person',busy=false,angle=0,winner='',pending='';
try{const saved=JSON.parse(localStorage.getItem('pixel-food-menu'));if(Array.isArray(saved)&&saved.every(s=>typeof s==='string'&&s.length<=80))foods=saved;}catch{}
const canvas=$('wheel'),ctx=canvas.getContext('2d');
const cylinder=document.createElement('canvas');cylinder.width=160;cylinder.height=160;
const pixel=cylinder.getContext('2d');
let turn=0,chosenTurn=-1,started=false,passed=[],cylinderAngle=-TAU/6;
let winningChamber=-1,attempts=0,emptyChambers=[];
