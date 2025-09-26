import React, { useEffect, useRef } from 'react';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { Style, Stroke, Fill, Circle } from 'ol/style';

// GeoJSON overlay component for administrative boundaries and assets
const GeoJSONOverlay = ({ 
  map, 
  geoJsonData, 
  layerName = 'overlay',
  visible = true,
  style = null,
  onFeatureClick = null 
}) => {
  const layerRef = useRef(null);

  useEffect(() => {
    if (!map || !geoJsonData) return;

    // Create vector source from GeoJSON
    const vectorSource = new VectorSource({
      features: new GeoJSON().readFeatures(geoJsonData, {
        featureProjection: 'EPSG:3857' // Web Mercator
      })
    });

    // Default styles for different feature types
    const getDefaultStyle = (feature) => {
      const props = feature.getProperties();
      const type = props.type || props.layer || 'default';
      
      switch (type) {
        case 'state':
        case 'district':
          return new Style({
            stroke: new Stroke({
              color: '#374151',
              width: 2
            }),
            fill: new Fill({
              color: 'rgba(55, 65, 81, 0.1)'
            })
          });
        
        case 'village':
          return new Style({
            image: new Circle({
              radius: 6,
              fill: new Fill({
                color: '#10b981'
              }),
              stroke: new Stroke({
                color: '#ffffff',
                width: 2
              })
            })
          });
        
        case 'forest':
        case 'IFR':
          return new Style({
            stroke: new Stroke({
              color: '#059669',
              width: 2
            }),
            fill: new Fill({
              color: 'rgba(5, 150, 105, 0.2)'
            })
          });
        
        case 'claim':
        case 'CR':
          return new Style({
            stroke: new Stroke({
              color: '#dc2626',
              width: 2
            }),
            fill: new Fill({
              color: 'rgba(220, 38, 38, 0.2)'
            })
          });
        
        case 'asset':
        case 'water':
          return new Style({
            image: new Circle({
              radius: 8,
              fill: new Fill({
                color: '#3b82f6'
              }),
              stroke: new Stroke({
                color: '#ffffff',
                width: 2
              })
            })
          });
        
        default:
          return new Style({
            stroke: new Stroke({
              color: '#6b7280',
              width: 1
            }),
            fill: new Fill({
              color: 'rgba(107, 114, 128, 0.1)'
            }),
            image: new Circle({
              radius: 5,
              fill: new Fill({
                color: '#6b7280'
              })
            })
          });
      }
    };

    // Create vector layer
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: style || getDefaultStyle,
      visible: visible,
      properties: {
        name: layerName
      }
    });

    // Add click interaction if callback provided
    if (onFeatureClick) {
      map.on('click', (event) => {
        const features = map.getFeaturesAtPixel(event.pixel, {
          layerFilter: (layer) => layer === vectorLayer
        });
        if (features.length > 0) {
          onFeatureClick(features[0], event);
        }
      });
    }

    // Add layer to map
    map.addLayer(vectorLayer);
    layerRef.current = vectorLayer;

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, geoJsonData, layerName, style, onFeatureClick]);

  // Update visibility
  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.setVisible(visible);
    }
  }, [visible]);

  return null; // This component doesn't render anything directly
};

export default GeoJSONOverlay;
