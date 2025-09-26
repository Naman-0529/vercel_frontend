// Legacy SentinelMap component - now redirects to LeafletMap
import React from 'react';
import LeafletMap from './LeafletMap';

const SentinelMap = ({ height = '60vh', onFeatureClick, ...props }) => {
  const handleStateClick = (stateProperties) => {
    console.log('State clicked:', stateProperties);
    if (onFeatureClick) {
      onFeatureClick({
        type: 'state',
        properties: stateProperties
      });
    }
  };

  return (
    <LeafletMap 
      height={height}
      onStateClick={handleStateClick}
      showControls={true}
      {...props}
    />
  );
};

export default SentinelMap;
