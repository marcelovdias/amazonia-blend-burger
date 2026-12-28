import React, { useState } from 'react';
import { LOCAL_BLENDS } from './data/blends';

const blends = Object.values(LOCAL_BLENDS).flat();
export function BlendComparison() {
  const [indices, setIndices] = useState([0, 1]);
  return <details className="wb-section wb-planning"><summary>Comparar blends</summary>
    <p>Escolha duas receitas para comparar cortes e gordura adicionada.</p>
    <div className="wb-controls">{indices.map((index, slot) => <div className="wb-field" key={slot}>
      <label htmlFor={'compare-'+slot}>Blend {slot+1}</label>
      <select id={'compare-'+slot} value={index} onChange={event => setIndices(current => current.map((value,i) => i === slot ? Number(event.target.value) : value))}>
        {blends.map((blend,i) => <option key={i} value={i}>{blend.name}</option>)}
      </select>
      <strong>{Math.round(blends[index].fatRatio*100)}% de gordura adicionada</strong>
      <span>{blends[index].meats.map(meat => `${meat.name} ${Math.round(meat.ratio*100)}%`).join(' · ')}</span>
      <small>{blends[index].description}</small>
    </div>)}</div>
  </details>;
}
