// LeafletMap wrapper for backward compatibility
import React from 'react';
import LeafletMap from '../components/LeafletMap';

export default function SentinelMap({ height = '60vh', onStateClick }) {
  const handleStateClick = (stateProperties) => {
    console.log('State clicked:', stateProperties);
    if (onStateClick) {
      onStateClick(stateProperties);
    }
  };

  return (
    <LeafletMap 
      height={height}
      onStateClick={handleStateClick}
      showControls={true}
    />
  );
}
