import React from 'react';

export default function Campus() {
  return (
    <svg className="campus" viewBox="0 0 480 400" aria-hidden="true">
      <defs>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffedc2"/><stop offset="1" stopColor="#fb939d"/>
        </linearGradient>
        <pattern id="windows" width="29" height="47" patternUnits="userSpaceOnUse">
          <path d="M5 42V17a8 8 0 0 1 16 0v25Z" fill="#192566"/>
          <path d="M7 40V18a6 6 0 0 1 12 0v22Z" fill="#ffdda9"/>
          <path d="M13 10v32M5 23h16" stroke="#383a86" strokeWidth="2"/>
        </pattern>
        <g id="tree">
          <path d="M0 0Q-31 0 0-107Q31 0 0 0" fill="#182459"/>
          <path d="M0 14v-82" stroke="#0e1743" strokeWidth="4"/>
        </g>
      </defs>
      <circle cx="240" cy="235" r="156" fill="url(#sun)"/>
      <g fill="none" stroke="#fff" opacity=".32">
        <circle cx="240" cy="235" r="174"/>
        <circle cx="240" cy="235" r="200" strokeDasharray="2 7"/>
      </g>
      <g className="sky-orbit" fill="#fff"><circle cx="240" cy="61" r="5"/><circle cx="40" cy="235" r="3"/></g>
      <path className="birds" d="M92 121q9-6 16 1q5-11 16-10m7-16q7-5 13 1q4-9 12-8m170 47q8-6 15 1q5-11 15-10" stroke="#fff" strokeWidth="3" fill="none"/>
      <path fill="#7779dc" d="M0 271l64-67 78 66 171-32 94-59 73 65v156H0Z"/>
      <path fill="#4647a3" d="M0 244l150 58 77-57 144 41 109-62v176H0Z"/>
      <path fill="#1a205b" d="M25 265l26-39h378l26 39Z"/>
      <path fill="#8586ed" d="M33 265h414v103H33z"/>
      <path fill="url(#windows)" d="M33 277h414v91H33z"/>
      <path fill="#303879" d="M181 222v-53h118v53Z"/>
      <path fill="#353e98" d="M181 169a59 59 0 0 1 118 0Z"/>
      <path fill="#767aea" d="M181 169a59 59 0 0 1 59-59q-33 10-33 59Z"/>
      <path stroke="#fff2ce" strokeWidth="4" d="M240 110V77m-66 93h132"/>
      <path fill="#ff9d94" d="M242 77l32 10-32 9Z"/>
      <path fill="#202a72" d="M137 247h206v121H137z"/>
      <path fill="#fff1d1" d="M119 245l121-64 121 64v8H119Z"/>
      <path fill="#4854b5" d="M144 239l96-50 96 50Z"/>
      <circle fill="#fff0cd" cx="240" cy="218" r="14"/>
      <path stroke="#242969" strokeWidth="3" d="M240 208v10l7 4"/>
      <path fill="#ffcc99" d="M214 361v-60a26 26 0 0 1 52 0v60Z"/>
      <path stroke="#283074" strokeWidth="4" d="M240 274v87m-26-57h52"/>
      {[145,181,285,321].map(x => <g key={x} fill="#fff2dc">
        <rect x={x} y="255" width="14" height="103"/>
        <rect x={x-4} y="255" width="22" height="8"/>
        <rect x={x-4} y="351" width="22" height="8"/>
      </g>)}
      <path stroke="#b7bcfb" strokeWidth="6" d="M126 362h228m-235 9h242m-249 9h256"/>
      {[14,66,100,380,414,466].map((x,i) => <use key={x} href="#tree" x={x} y={i%2 ? 356 : 324}/>)}
      <path fill="#101941" d="M0 333q80 4 157 52h166q77-48 157-52v67H0Z"/>
    </svg>
  );
}
