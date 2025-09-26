import React, { useEffect, useRef } from 'react';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { Style, Stroke, Fill, Circle } from 'ol/style';

// Component to add GeoJSON overlays to OpenLayers map
const VectorOverlays = ({ map, geoJsonData, style, visible = true }) => {
  const layerRef = useRef(null);

  useEffect(() => {
    if (!map || !geoJsonData) return;

    // Create vector source from GeoJSON
    const vectorSource = new VectorSource({
      features: new GeoJSON().readFeatures(geoJsonData, {
        featureProjection: 'EPSG:3857' // Web Mercator
      })
    });

    // Default style for overlays
    const defaultStyle = new Style({
      stroke: new Stroke({
        color: '#3b82f6',
        width: 2
      }),
      fill: new Fill({
        color: 'rgba(59, 130, 246, 0.1)'
      }),
      image: new Circle({
        radius: 6,
        fill: new Fill({
          color: '#3b82f6'
        }),
        stroke: new Stroke({
          color: '#ffffff',
          width: 2
        })
      })
    });

    // Create vector layer
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: style || defaultStyle,
      visible: visible
    });

    // Add layer to map
    map.addLayer(vectorLayer);
    layerRef.current = vectorLayer;

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, geoJsonData, style]);

  // Update visibility
  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.setVisible(visible);
    }
  }, [visible]);

  return null; // This component doesn't render anything directly
};

export default VectorOverlays;
